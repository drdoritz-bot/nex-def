package com.nex.nex.room;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record RoomDto(
        UUID id,
        String code,
        String name,
        String ownerName,
        int participantCount,
        int maxParticipants,
        LocalDateTime createdAt,
        List<ParticipantDto> participants
) {}
