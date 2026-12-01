package com.nex.nex.room;

import java.util.UUID;

public record ParticipantDto(
        UUID id,
        String displayName,
        String avatarUrl,
        ParticipantRole role,
        boolean isGuest
) {}
