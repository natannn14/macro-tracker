package com.macrotracker.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;

public record RefeicaoRequest(
    @NotBlank String nome,
    @PositiveOrZero double proteina,
    @PositiveOrZero double carboidrato,
    @PositiveOrZero double gordura
) {}
