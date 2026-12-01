package com.nex.nex.notification;

import java.time.LocalDateTime;
import java.util.UUID;

public record NotificationDto(
        UUID id,
        NotificationType type,
        String content,
        String referenceId,
        boolean read,
        LocalDateTime createdAt
) {}
