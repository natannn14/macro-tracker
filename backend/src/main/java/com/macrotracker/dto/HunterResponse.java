package com.macrotracker.dto;

public record HunterResponse(
    String nome,
    int nivel,
    int xp,
    int xpTotal,
    int streakAtual,
    String rank,
    String forma,
    String titulo,
    double metaProteina,
    double metaCarbo,
    double metaGordura,
    double protConsumida,
    double carboConsumido,
    double gorduraConsumida,
    double caloriasTotaisMeta,
    double caloriasTotaisConsumidas
) {}
