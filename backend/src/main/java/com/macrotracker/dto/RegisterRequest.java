package com.macrotracker.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;

public record RegisterRequest(
    @NotBlank String nome,
    @NotBlank @Email String email,
    @NotBlank String senha,
    @Positive double peso,
    @Positive double altura,
    @Min(1) @Max(7) int objetivo
) {}
