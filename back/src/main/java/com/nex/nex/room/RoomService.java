package com.nex.nex.room;

import com.nex.nex.common.ConectaException;
import com.nex.nex.user.User;
import com.nex.nex.user.UserRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Random;
import java.util.UUID;

@Service
public class RoomService {

    private final RoomRepository roomRepository;
    private final RoomParticipantRepository participantRepository;
    private final UserRepository userRepository;

    public RoomService(RoomRepository roomRepository,
                       RoomParticipantRepository participantRepository,
                       UserRepository userRepository) {
        this.roomRepository = roomRepository;
        this.participantRepository = participantRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public RoomDto createRoom(String userId, CreateRoomRequest req) {
        User owner = userRepository.findById(UUID.fromString(userId))
                .orElseThrow(() -> ConectaException.notFound("Usuário não encontrado"));
        Room room = new Room();
        room.setCode(generateUniqueCode());
        room.setName(req.name());
        room.setOwner(owner);
        roomRepository.save(room);

        RoomParticipant ownerParticipant = new RoomParticipant();
        ownerParticipant.setRoom(room);
        ownerParticipant.setUser(owner);
        ownerParticipant.setRole(ParticipantRole.OWNER);
        participantRepository.save(ownerParticipant);

        return toDto(room);
    }

    @Transactional(readOnly = true)
    public RoomDto getRoomInfo(String code) {
        Room room = roomRepository.findByCodeAndActiveTrue(code)
                .orElseThrow(() -> ConectaException.notFound("Sala não encontrada"));
        return toDto(room);
    }

    @Transactional
    public RoomDto joinRoom(String code, String userId, String guestName) {
        Room room = roomRepository.findByCodeAndActiveTrue(code)
                .orElseThrow(() -> ConectaException.notFound("Sala não encontrada ou encerrada"));

        int count = participantRepository.countByRoomIdAndActiveTrue(room.getId());
        if (count >= room.getMaxParticipants()) {
            throw ConectaException.badRequest("Sala está cheia (máximo " + room.getMaxParticipants() + " participantes)");
        }

        RoomParticipant participant = new RoomParticipant();
        participant.setRoom(room);

        if (userId != null) {
            User user = userRepository.findById(UUID.fromString(userId))
                    .orElseThrow(() -> ConectaException.notFound("Usuário não encontrado"));
            // If already in room, just return the room (idempotent)
            Optional<RoomParticipant> existing = participantRepository.findByRoomIdAndUserIdAndActiveTrue(room.getId(), user.getId());
            if (existing.isPresent()) {
                return toDto(room);
            }
            participant.setUser(user);
            participant.setRole(ParticipantRole.PARTICIPANT);
        } else {
            if (guestName == null || guestName.isBlank()) {
                throw ConectaException.badRequest("Nome é obrigatório para visitantes");
            }
            participant.setGuestName(guestName.trim());
            participant.setRole(ParticipantRole.GUEST);
        }

        participantRepository.save(participant);
        return toDto(room);
    }

    @Transactional
    public void leaveRoom(String code, String userId) {
        Room room = roomRepository.findByCodeAndActiveTrue(code)
                .orElseThrow(() -> ConectaException.notFound("Sala não encontrada"));

        participantRepository.findByRoomIdAndUserIdAndActiveTrue(room.getId(), UUID.fromString(userId))
                .ifPresent(p -> {
                    p.setActive(false);
                    p.setLeftAt(LocalDateTime.now());
                    participantRepository.save(p);
                });

        // Auto-close room if empty
        int remaining = participantRepository.countByRoomIdAndActiveTrue(room.getId());
        if (remaining == 0) {
            closeRoom(room);
        }
    }

    @Transactional
    public void closeRoom(String code, String requesterId) {
        Room room = roomRepository.findByCodeAndActiveTrue(code)
                .orElseThrow(() -> ConectaException.notFound("Sala não encontrada"));
        if (room.getOwner() == null || !room.getOwner().getId().toString().equals(requesterId)) {
            throw ConectaException.forbidden("Apenas o criador pode encerrar a sala");
        }
        closeRoom(room);
    }

    private void closeRoom(Room room) {
        room.setActive(false);
        room.setClosedAt(LocalDateTime.now());
        roomRepository.save(room);
        // Mark all participants as left
        participantRepository.findByRoomIdAndActiveTrue(room.getId()).forEach(p -> {
            p.setActive(false);
            p.setLeftAt(LocalDateTime.now());
            participantRepository.save(p);
        });
    }

    // Auto-close abandoned rooms every 5 minutes
    @Scheduled(fixedDelay = 300000)
    @Transactional
    public void cleanupAbandonedRooms() {
        roomRepository.findAll().stream()
                .filter(Room::isActive)
                .filter(r -> participantRepository.countByRoomIdAndActiveTrue(r.getId()) == 0)
                .forEach(this::closeRoom);
    }

    private RoomDto toDto(Room room) {
        List<RoomParticipant> participants = participantRepository.findByRoomIdAndActiveTrue(room.getId());
        List<ParticipantDto> participantDtos = participants.stream()
                .map(p -> new ParticipantDto(
                        p.getId(),
                        p.getDisplayName(),
                        p.getUser() != null ? p.getUser().getAvatarUrl() : null,
                        p.getRole(),
                        p.getUser() == null
                ))
                .toList();
        return new RoomDto(
                room.getId(), room.getCode(), room.getName(),
                room.getOwner() != null ? room.getOwner().getUsername() : null,
                participantDtos.size(), room.getMaxParticipants(),
                room.getCreatedAt(), participantDtos
        );
    }

    private String generateUniqueCode() {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        Random random = new Random();
        String code;
        do {
            StringBuilder sb = new StringBuilder(8);
            for (int i = 0; i < 8; i++) sb.append(chars.charAt(random.nextInt(chars.length())));
            code = sb.toString();
        } while (roomRepository.findByCodeAndActiveTrue(code).isPresent());
        return code;
    }
}
