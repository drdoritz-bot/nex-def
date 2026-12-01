package com.nex.nex.chat;

import com.nex.nex.common.ConectaException;
import com.nex.nex.room.Room;
import com.nex.nex.room.RoomRepository;
import com.nex.nex.user.User;
import com.nex.nex.user.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class ChatService {

    private final MessageRepository messageRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public ChatService(MessageRepository messageRepository,
                       RoomRepository roomRepository,
                       UserRepository userRepository,
                       SimpMessagingTemplate messagingTemplate) {
        this.messageRepository = messageRepository;
        this.roomRepository = roomRepository;
        this.userRepository = userRepository;
        this.messagingTemplate = messagingTemplate;
    }

    @Transactional
    public ChatMessage sendMessage(SendMessageRequest req, String userId) {
        Room room = roomRepository.findByCodeAndActiveTrue(req.roomCode())
                .orElseThrow(() -> ConectaException.notFound("Sala não encontrada"));

        Message message = new Message();
        message.setRoom(room);
        message.setContent(req.content().trim());
        message.setType(MessageType.TEXT);

        if (userId != null) {
            User sender = userRepository.findById(UUID.fromString(userId))
                    .orElseThrow(() -> ConectaException.notFound("Usuário não encontrado"));
            message.setSender(sender);
        } else {
            if (req.guestName() == null || req.guestName().isBlank()) {
                throw ConectaException.badRequest("Nome é obrigatório para visitantes");
            }
            message.setGuestName(req.guestName().trim());
        }

        messageRepository.save(message);
        ChatMessage chatMessage = toDto(message);
        messagingTemplate.convertAndSend("/topic/room/" + req.roomCode(), chatMessage);
        return chatMessage;
    }

    @Transactional
    public void sendSystemMessage(String roomCode, String content) {
        Room room = roomRepository.findByCodeAndActiveTrue(roomCode).orElse(null);
        if (room == null) return;

        Message message = new Message();
        message.setRoom(room);
        message.setContent(content);
        message.setType(MessageType.SYSTEM);
        messageRepository.save(message);

        messagingTemplate.convertAndSend("/topic/room/" + roomCode, toDto(message));
    }

    @Transactional(readOnly = true)
    public List<ChatMessage> getHistory(String roomCode, int page) {
        Room room = roomRepository.findByCodeAndActiveTrue(roomCode)
                .orElseThrow(() -> ConectaException.notFound("Sala não encontrada"));
        return messageRepository
                .findByRoomIdAndDeletedFalseOrderByCreatedAtAsc(room.getId(), PageRequest.of(page, 50))
                .stream().map(this::toDto).toList();
    }

    @Transactional
    public void deleteMessage(UUID messageId, String userId) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> ConectaException.notFound("Mensagem não encontrada"));
        if (message.getSender() == null || !message.getSender().getId().toString().equals(userId)) {
            throw ConectaException.forbidden("Você não pode excluir esta mensagem");
        }
        message.setDeleted(true);
        messageRepository.save(message);
    }

    private ChatMessage toDto(Message m) {
        return new ChatMessage(
                m.getId(),
                m.getRoom().getCode(),
                m.getSenderName(),
                m.getSender() != null ? m.getSender().getAvatarUrl() : null,
                m.getSender() != null ? m.getSender().getId() : null,
                m.isDeleted() ? "[mensagem excluída]" : m.getContent(),
                m.getType(),
                m.getCreatedAt()
        );
    }
}
