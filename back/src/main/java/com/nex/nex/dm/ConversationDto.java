package com.nex.nex.dm;

import java.time.LocalDateTime;
import java.util.UUID;

public record ConversationDto(
        UUID id,
        UUID otherUserId,
        String otherUsername,
        String otherAvatarUrl,
        String lastMessage,
        long unreadCount,
        LocalDateTime lastMessageAt
) {}
