package com.nex.nex.user;

import java.time.LocalDateTime;
import java.util.UUID;

public record UserProfileDto(
        UUID id,
        String username,
        String email,
        String bio,
        String avatarUrl,
        UserStatus status,
        LocalDateTime createdAt
) {}
