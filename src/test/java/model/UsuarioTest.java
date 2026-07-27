package model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

public class UsuarioTest {

    private Usuario user;

    @BeforeEach
    public void setUp() {
        user = new Usuario("HunterTest", 70.0, 1.75);
        user.definirMetaObjetivo(4); // Manutenção
    }

    @Test
    public void testResetDailyProgressNaViradaDeDia() {
        LocalDate dia1 = LocalDate.of(2026, 7, 26);
        LocalDate dia2 = LocalDate.of(2026, 7, 27);

        // Dia 1: Usuário registra refeições e água
        user.atualizarStreak(dia1);
        Refeicao almoço = new Refeicao("Almoço", 40.0, 50.0, 15.0);
        user.adicionarRefeicao(almoço);
        user.adicionarAgua(2.0);

        assertEquals(40.0, user.getProtConsumida(), 0.01);
        assertEquals(2.0, user.getAguaConsumida(), 0.01);
        assertEquals(1, user.getHistoricoRefeicoes().size());

        // Dia 2: Simula novo dia / login
        user.resetDailyProgress();
        user.atualizarStreak(dia2);

        assertEquals(0.0, user.getProtConsumida(), 0.01);
        assertEquals(0.0, user.getAguaConsumida(), 0.01);
        assertEquals(0, user.getHistoricoRefeicoes().size());
        assertEquals(2, user.getStreakAtual());
    }
}
