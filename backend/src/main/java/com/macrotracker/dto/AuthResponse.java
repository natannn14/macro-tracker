package com.macrotracker.dto;

public record AuthResponse(
    String token,
    String nome,
    String email
) {}
