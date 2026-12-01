package com.nex.nex.moderation;

import com.nex.nex.common.ConectaException;
import com.nex.nex.room.ParticipantRole;
import com.nex.nex.room.Room;
import com.nex.nex.room.RoomParticipant;
import com.nex.nex.room.RoomParticipantRepository;
import com.nex.nex.room.RoomRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class ModerationService {

    private final RoomRepository roomRepository;
    private final RoomParticipantRepository participantRepository;

    public ModerationService(RoomRepository roomRepository,
                             RoomParticipantRepository participantRepository) {
        this.roomRepository = roomRepository;
        this.participantRepository = participantRepository;
    }

    @Transactional
    public void kickParticipant(String roomCode, UUID targetParticipantId, UUID requesterId) {
        Room room = getActiveRoom(roomCode);
        RoomParticipant requester = getActiveParticipantByUser(room.getId(), requesterId);
        RoomParticipant target = participantRepository.findById(targetParticipantId)
                .orElseThrow(() -> ConectaException.notFound("Participante não encontrado"));

        if (!canModerate(requester.getRole())) throw ConectaException.forbidden("Sem permissão para expulsar");
        if (target.getRole() == ParticipantRole.OWNER) throw ConectaException.forbidden("Não é possível expulsar o dono da sala");
        if (requester.getRole() == ParticipantRole.MODERATOR && target.getRole() == ParticipantRole.MODERATOR) {
            throw ConectaException.forbidden("Moderadores não podem expulsar outros moderadores");
        }

        target.setActive(false);
        target.setLeftAt(LocalDateTime.now());
        participantRepository.save(target);
    }

    @Transactional
    public void promoteToModerator(String roomCode, UUID targetParticipantId, UUID requesterId) {
        Room room = getActiveRoom(roomCode);
        RoomParticipant requester = getActiveParticipantByUser(room.getId(), requesterId);
        if (requester.getRole() != ParticipantRole.OWNER) throw ConectaException.forbidden("Apenas o dono pode promover moderadores");

        RoomParticipant target = participantRepository.findById(targetParticipantId)
                .orElseThrow(() -> ConectaException.notFound("Participante não encontrado"));
        target.setRole(ParticipantRole.MODERATOR);
        participantRepository.save(target);
    }

    @Transactional
    public void demoteModerator(String roomCode, UUID targetParticipantId, UUID requesterId) {
        Room room = getActiveRoom(roomCode);
        RoomParticipant requester = getActiveParticipantByUser(room.getId(), requesterId);
        if (requester.getRole() != ParticipantRole.OWNER) throw ConectaException.forbidden("Apenas o dono pode remover moderadores");

        RoomParticipant target = participantRepository.findById(targetParticipantId)
                .orElseThrow(() -> ConectaException.notFound("Participante não encontrado"));
        target.setRole(ParticipantRole.PARTICIPANT);
        participantRepository.save(target);
    }

    private Room getActiveRoom(String code) {
        return roomRepository.findByCodeAndActiveTrue(code)
                .orElseThrow(() -> ConectaException.notFound("Sala não encontrada"));
    }

    private RoomParticipant getActiveParticipantByUser(UUID roomId, UUID userId) {
        return participantRepository.findByRoomIdAndUserIdAndActiveTrue(roomId, userId)
                .orElseThrow(() -> ConectaException.forbidden("Você não está nesta sala"));
    }

    private boolean canModerate(ParticipantRole role) {
        return role == ParticipantRole.OWNER || role == ParticipantRole.MODERATOR;
    }
}
