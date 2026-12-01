package com.nex.nex.upload;

import java.time.LocalDateTime;
import java.util.UUID;

public record FileDto(
        UUID id,
        String originalName,
        String contentType,
        long sizeBytes,
        String uploaderName,
        String downloadUrl,
        LocalDateTime createdAt
) {}
