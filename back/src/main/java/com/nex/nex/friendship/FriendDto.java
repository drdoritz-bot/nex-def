package com.nex.nex.friendship;

import com.nex.nex.user.UserStatus;

import java.util.UUID;

public record FriendDto(
        UUID friendshipId,
        UUID userId,
        String username,
        String avatarUrl,
        UserStatus status,
        FriendshipStatus friendshipStatus,
        boolean isSender
) {}
