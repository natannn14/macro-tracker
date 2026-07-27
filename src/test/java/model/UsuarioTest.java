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

    @Test
    public void testDefinirMetaObjetivoMultiplosObjetivos() {
        // Teste Objetivo 1: Cutting Agressivo (2.5P, 1.5C, 0.7G)
        user.definirMetaObjetivo(1);
        assertEquals(175.0, user.getMetaProteina(), 0.01);
        assertEquals(105.0, user.getMetaCarbo(), 0.01);
        assertEquals(49.0, user.getMetaGordura(), 0.01);

        // Teste Objetivo 4: Manutenção (1.8P, 3.5C, 0.9G)
        user.definirMetaObjetivo(4);
        assertEquals(126.0, user.getMetaProteina(), 0.01);
        assertEquals(245.0, user.getMetaCarbo(), 0.01);
        assertEquals(63.0, user.getMetaGordura(), 0.01);

        // Teste Objetivo 7: Bulking Agressivo (2.0P, 6.5C, 1.1G)
        user.definirMetaObjetivo(7);
        assertEquals(140.0, user.getMetaProteina(), 0.01);
        assertEquals(455.0, user.getMetaCarbo(), 0.01);
        assertEquals(77.0, user.getMetaGordura(), 0.01);
    }

    @Test
    public void testTransicaoRankFormaETitulo() {
        // Inicial: E-Rank, Iniciante, Neófito
        assertEquals(Usuario.RANK_E, user.getRank());
        assertEquals(Usuario.FORMA_INICIANTE, user.getForma());
        assertEquals(Usuario.TITULO_NEOFITO, user.getTitulo());

        // Transição de Rank (E-Rank -> D-Rank -> S-Rank)
        user.adicionarXp(250);
        assertEquals(Usuario.RANK_D, user.getRank());

        user.adicionarXp(2600); // xpTotal = 2850 (S-Rank)
        assertEquals(Usuario.RANK_S, user.getRank());
        assertEquals(Usuario.TITULO_SENHOR_ROTINA, user.getTitulo());

        // Com S-Rank ativo, a prioridade do título é TITULO_SENHOR_ROTINA até a forma Deus
        LocalDate inicio = LocalDate.of(2026, 7, 1);
        for (int i = 0; i < 4; i++) {
            user.atualizarStreak(inicio.plusDays(i));
        }
        assertEquals(4, user.getStreakAtual());
        assertEquals(Usuario.FORMA_AVANCADO, user.getForma());

        for (int i = 4; i < 7; i++) {
            user.atualizarStreak(inicio.plusDays(i));
        }
        assertEquals(7, user.getStreakAtual());
        assertEquals(Usuario.FORMA_ELITE, user.getForma());
        assertEquals(Usuario.TITULO_SENHOR_ROTINA, user.getTitulo());

        for (int i = 7; i < 14; i++) {
            user.atualizarStreak(inicio.plusDays(i));
        }
        assertEquals(14, user.getStreakAtual());
        assertEquals(Usuario.FORMA_LENDARIO, user.getForma());
        assertEquals(Usuario.TITULO_SENHOR_ROTINA, user.getTitulo());

        for (int i = 14; i < 21; i++) {
            user.atualizarStreak(inicio.plusDays(i));
        }
        assertEquals(21, user.getStreakAtual());
        assertEquals(Usuario.FORMA_DEUS, user.getForma());
        assertEquals(Usuario.TITULO_MESTRE_SHAPE, user.getTitulo());
    }

    @Test
    public void testTransicaoTituloPorStreakSemSRank() {
        Usuario novato = new Usuario("Novato", 60.0, 1.70);
        assertEquals(Usuario.RANK_E, novato.getRank());
        assertEquals(Usuario.TITULO_NEOFITO, novato.getTitulo());

        LocalDate inicio = LocalDate.of(2026, 7, 1);

        // Streak 7 -> Elite -> Herói do Hábito
        for (int i = 0; i < 7; i++) {
            novato.atualizarStreak(inicio.plusDays(i));
        }
        assertEquals(Usuario.FORMA_ELITE, novato.getForma());
        assertEquals(Usuario.TITULO_HEROI_HABITO, novato.getTitulo());

        // Streak 14 -> Lendário -> Guardião da Consistência
        for (int i = 7; i < 14; i++) {
            novato.atualizarStreak(inicio.plusDays(i));
        }
        assertEquals(Usuario.FORMA_LENDARIO, novato.getForma());
        assertEquals(Usuario.TITULO_GUARDIAO_CONSISTENCIA, novato.getTitulo());
    }
}
