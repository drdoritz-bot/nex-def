package com.nex.nex.notification;

import com.nex.nex.common.ConectaException;
import com.nex.nex.user.User;
import com.nex.nex.user.UserRepository;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public NotificationService(NotificationRepository notificationRepository,
                               UserRepository userRepository,
                               SimpMessagingTemplate messagingTemplate) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.messagingTemplate = messagingTemplate;
    }

    @Transactional
    public void create(UUID userId, NotificationType type, String content, String referenceId) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) return;

        Notification n = new Notification();
        n.setUser(user);
        n.setType(type);
        n.setContent(content);
        n.setReferenceId(referenceId);
        notificationRepository.save(n);

        // Push via WebSocket to the specific user
        messagingTemplate.convertAndSendToUser(userId.toString(), "/queue/notifications", toDto(n));
    }

    @Transactional(readOnly = true)
    public List<NotificationDto> getAll(UUID userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream().map(this::toDto).toList();
    }

    public long countUnread(UUID userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    @Transactional
    public void markAllRead(UUID userId) {
        notificationRepository.findByUserIdAndReadFalse(userId).forEach(n -> {
            n.setRead(true);
            notificationRepository.save(n);
        });
    }

    @Transactional
    public void markRead(UUID notificationId, UUID userId) {
        Notification n = notificationRepository.findById(notificationId)
                .orElseThrow(() -> ConectaException.notFound("Notificação não encontrada"));
        if (!n.getUser().getId().equals(userId)) throw ConectaException.forbidden("Acesso negado");
        n.setRead(true);
        notificationRepository.save(n);
    }

    private NotificationDto toDto(Notification n) {
        return new NotificationDto(n.getId(), n.getType(), n.getContent(),
                n.getReferenceId(), n.isRead(), n.getCreatedAt());
    }
}
