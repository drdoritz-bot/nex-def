package com.nex.nex.dm;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SendDmRequest(
        @NotBlank(message = "Conteúdo não pode ser vazio")
        @Size(max = 2000)
        String content
) {}
