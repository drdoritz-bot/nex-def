package com.nex.nex.user;

import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @Size(min = 3, max = 50, message = "Nome deve ter entre 3 e 50 caracteres") String username,
        @Size(max = 500, message = "Bio deve ter no máximo 500 caracteres") String bio,
        String avatarUrl
) {}
