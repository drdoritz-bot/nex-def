package com.nex.nex.chat;

import java.time.LocalDateTime;
import java.util.UUID;

public record ChatMessage(
        UUID id,
        String roomCode,
        String senderName,
        String senderAvatarUrl,
        UUID senderId,
        String content,
        MessageType type,
        LocalDateTime createdAt
) {}
