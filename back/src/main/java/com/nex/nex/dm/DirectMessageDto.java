package com.nex.nex.dm;

import java.time.LocalDateTime;
import java.util.UUID;

public record DirectMessageDto(
        UUID id,
        UUID conversationId,
        UUID senderId,
        String senderName,
        String senderAvatarUrl,
        String content,
        boolean readByReceiver,
        LocalDateTime createdAt
) {}
