package com.nex.nex.dm;

import com.nex.nex.common.ConectaException;
import com.nex.nex.notification.NotificationService;
import com.nex.nex.notification.NotificationType;
import com.nex.nex.user.User;
import com.nex.nex.user.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class DirectMessageService {

    private final DirectConversationRepository conversationRepository;
    private final DirectMessageRepository messageRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final NotificationService notificationService;

    public DirectMessageService(DirectConversationRepository conversationRepository,
                                DirectMessageRepository messageRepository,
                                UserRepository userRepository,
                                SimpMessagingTemplate messagingTemplate,
                                NotificationService notificationService) {
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.messagingTemplate = messagingTemplate;
        this.notificationService = notificationService;
    }

    @Transactional
    public DirectMessageDto sendMessage(UUID senderId, UUID receiverId, String content) {
        User sender = userRepository.findById(senderId).orElseThrow(() -> ConectaException.notFound("Usuário não encontrado"));
        User receiver = userRepository.findById(receiverId).orElseThrow(() -> ConectaException.notFound("Usuário não encontrado"));

        DirectConversation conv = conversationRepository.findBetween(senderId, receiverId)
                .orElseGet(() -> {
                    DirectConversation c = new DirectConversation();
                    c.setUserA(sender);
                    c.setUserB(receiver);
                    return conversationRepository.save(c);
                });

        DirectMessage msg = new DirectMessage();
        msg.setConversation(conv);
        msg.setSender(sender);
        msg.setContent(content.trim());
        messageRepository.save(msg);

        conv.setLastMessageAt(LocalDateTime.now());
        conversationRepository.save(conv);

        DirectMessageDto dto = toDto(msg);

        // Push to receiver via WebSocket
        messagingTemplate.convertAndSendToUser(receiverId.toString(), "/queue/dm", dto);

        // Notify receiver
        notificationService.create(receiverId, NotificationType.PRIVATE_MESSAGE,
                sender.getUsername() + ": " + truncate(content, 60), conv.getId().toString());

        return dto;
    }

    @Transactional(readOnly = true)
    public List<DirectMessageDto> getHistory(UUID conversationId, UUID userId, int page) {
        DirectConversation conv = conversationRepository.findById(conversationId)
                .orElseThrow(() -> ConectaException.notFound("Conversa não encontrada"));
        if (!conv.getUserA().getId().equals(userId) && !conv.getUserB().getId().equals(userId)) {
            throw ConectaException.forbidden("Acesso negado");
        }
        return messageRepository.findByConversationIdAndDeletedFalseOrderByCreatedAtAsc(
                conversationId, PageRequest.of(page, 50)).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<ConversationDto> getConversations(UUID userId) {
        return conversationRepository.findByUserId(userId).stream()
                .map(c -> {
                    User other = c.getOtherUser(userId);
                    long unread = messageRepository.countByConversationIdAndReadByReceiverFalseAndSenderIdNot(c.getId(), userId);
                    List<DirectMessage> msgs = messageRepository
                            .findByConversationIdAndDeletedFalseOrderByCreatedAtAsc(c.getId(), PageRequest.of(0, 1));
                    String last = msgs.isEmpty() ? null : msgs.get(0).getContent();
                    return new ConversationDto(c.getId(), other.getId(), other.getUsername(),
                            other.getAvatarUrl(), last, unread, c.getLastMessageAt());
                }).toList();
    }

    @Transactional
    public void deleteMessage(UUID messageId, UUID userId) {
        DirectMessage msg = messageRepository.findById(messageId)
                .orElseThrow(() -> ConectaException.notFound("Mensagem não encontrada"));
        if (!msg.getSender().getId().equals(userId)) throw ConectaException.forbidden("Acesso negado");
        msg.setDeleted(true);
        messageRepository.save(msg);
    }

    @Transactional
    public void markRead(UUID conversationId, UUID userId) {
        messageRepository.findByConversationIdAndDeletedFalseOrderByCreatedAtAsc(
                conversationId, PageRequest.of(0, 500))
                .stream()
                .filter(m -> !m.getSender().getId().equals(userId) && !m.isReadByReceiver())
                .forEach(m -> {
                    m.setReadByReceiver(true);
                    messageRepository.save(m);
                });
    }

    private DirectMessageDto toDto(DirectMessage m) {
        return new DirectMessageDto(m.getId(), m.getConversation().getId(),
                m.getSender().getId(), m.getSender().getUsername(),
                m.getSender().getAvatarUrl(),
                m.isDeleted() ? "[mensagem excluída]" : m.getContent(),
                m.isReadByReceiver(), m.getCreatedAt());
    }

    private String truncate(String s, int max) {
        return s.length() <= max ? s : s.substring(0, max) + "...";
    }
}
