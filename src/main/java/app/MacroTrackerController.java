package app;

import dao.DatabaseConnection;
import dao.RefeicaoDAO;
import dao.UsuarioDAO;
import model.Refeicao;
import model.Usuario;
import service.MacroService;

import javax.swing.JOptionPane;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;

public class MacroTrackerController {
    private final UsuarioDAO usuarioDAO;
    private final RefeicaoDAO refeicaoDAO;

    public MacroTrackerController(UsuarioDAO usuarioDAO, RefeicaoDAO refeicaoDAO) {
        this.usuarioDAO = usuarioDAO;
        this.refeicaoDAO = refeicaoDAO;
    }

    public void run() {
        try {
            Usuario user = realizarLoginOuCriarUsuario();
            if (user == null) {
                return;
            }

            exibirMeta(user);
            registrarRefeicoes(user);
        } catch (NumberFormatException e) {
            JOptionPane.showMessageDialog(null, "Erro: Insira apenas números válidos!");
        } catch (NullPointerException e) {
            JOptionPane.showMessageDialog(null, "Operação Cancelada pelo utilizador.");
        } catch (SQLException e) {
            JOptionPane.showMessageDialog(null, "Erro de banco de dados: " + e.getMessage());
        }
    }

    private Usuario realizarLoginOuCriarUsuario() throws SQLException {
        String entradaNome = JOptionPane.showInputDialog(null, "Bem-vindo ao Evolua seu Shape!\nQual seu nome de usuário (Login)?");
        if (entradaNome == null || entradaNome.trim().isEmpty()) {
            return null;
        }

        Usuario user = usuarioDAO.buscarPorNome(entradaNome);
        if (user == null) {
            return criarNovoUsuario(entradaNome);
        }

        JOptionPane.showMessageDialog(null, String.format("Bem-vindo de volta, %s!\nRank: %s | Forma: %s | Título: %s\nXP atual: %d | Streak: %d dias",
                user.getNome(), user.getRank(), user.getForma(), user.getTitulo(), user.getXp(), user.getStreakAtual()));

        carregarHistorico(user);
        user.atualizarStreak(LocalDate.now());
        usuarioDAO.atualizar(user);
        return user;
    }

    private Usuario criarNovoUsuario(String entradaNome) throws SQLException {
        JOptionPane.showMessageDialog(null, "Usuário não encontrado. Vamos criar o seu perfil!");

        String entradaPeso = JOptionPane.showInputDialog(null, "Qual seu peso (kg)?");
        String entradaAltura = JOptionPane.showInputDialog(null, "Qual sua altura (m)?");
        String entradaEquip = JOptionPane.showInputDialog(null, "Quais equipamentos você tem disponível? (Ex: Halteres, Barra, Nenhum)");

        double seuPeso = Double.parseDouble(entradaPeso);
        double suaAltura = Double.parseDouble(entradaAltura);

        Usuario user = new Usuario(entradaNome, seuPeso, suaAltura);
        user.setEquipamentos(entradaEquip);

        String menu = "Escolha seu objetivo\n" +
                "1 - Cutting Agressivo\n" +
                "2 - Cutting Moderado\n" +
                "3 - Cutting Leve\n" +
                "4 - Manutenção\n" +
                "5 - Bulking Leve\n" +
                "6 - Bulking Moderado\n" +
                "7 - Bulking Agressivo";
        String entradaOpcao = JOptionPane.showInputDialog(null, menu);
        int opcao = Integer.parseInt(entradaOpcao);

        user.definirMetaObjetivo(opcao);
        usuarioDAO.salvar(user);

        user.atualizarStreak(LocalDate.now());
        usuarioDAO.atualizar(user);

        return usuarioDAO.buscarPorNome(entradaNome);
    }

    private void carregarHistorico(Usuario user) throws SQLException {
        LocalDate hoje = LocalDate.now();
        if (user.getUltimaAtividade() != null && !user.getUltimaAtividade().equals(hoje)) {
            user.resetDailyProgress();
        }
        List<Refeicao> historico = refeicaoDAO.buscarPorUsuario(user.getId());
        for (Refeicao r : historico) {
            if (r.getDataRegistro() == null || r.getDataRegistro().equals(hoje)) {
                user.adicionarRefeicao(r);
            }
        }
    }

    private void exibirMeta(Usuario user) {
        String mensagemMeta = String.format(
                "Olá %s!\nSua meta diária é:\n\n" +
                        " Força (Proteína): %.1fg\n" +
                        " Vitalidade (Carboidratos): %.1fg\n" +
                        " Defesa (Gordura): %.1fg\n" +
                        " Mana (Água): %.1fL\n" +
                        " Calorias: %.0f kcal\n" +
                        "\nRank: %s | Forma: %s | Título: %s",
                user.getNome(),
                user.getMetaProteina(),
                user.getMetaCarbo(),
                user.getMetaGordura(),
                user.getMetaAgua(),
                user.getMetaCaloriasTotais(),
                user.getRank(),
                user.getForma(),
                user.getTitulo());

        JOptionPane.showMessageDialog(null, mensagemMeta);
    }

    private void registrarRefeicoes(Usuario user) throws SQLException {
        int resposta;
        do {
            exibirResumoMacros(user);

            resposta = JOptionPane.showConfirmDialog(null, "Deseja registrar uma nova refeição?",
                    "Registro de Refeições", JOptionPane.YES_NO_OPTION);

            if (resposta == JOptionPane.YES_OPTION) {
                Refeicao refeicaoAtual = lerRefeicao();
                refeicaoAtual.setUsuarioId(user.getId());
                refeicaoAtual.setDataRegistro(LocalDate.now());
                user.adicionarRefeicao(refeicaoAtual);

                registrarHidratacao(user);

                int nivelAntigo = user.getNivel();
                user.adicionarXp(10);
                int nivelNovo = user.getNivel();

                refeicaoDAO.salvar(refeicaoAtual);
                usuarioDAO.atualizar(user);

                if (nivelNovo > nivelAntigo) {
                    JOptionPane.showMessageDialog(null, "🎉 PARABÉNS! Você subiu para o Nível " + nivelNovo + "! 🎉");
                } else {
                    JOptionPane.showMessageDialog(null, "+10 XP! Continue focado.");
                }
            }
        } while (resposta == JOptionPane.YES_OPTION);

        if (user.getProtConsumida() >= user.getMetaProteina() && user.getAguaConsumida() >= user.getMetaAgua()) {
            user.atualizarStreak(LocalDate.now());
            usuarioDAO.atualizar(user);
            JOptionPane.showMessageDialog(null, "Missão diária concluída! Streak atual: " + user.getStreakAtual() + " dias.");
        } else {
            JOptionPane.showMessageDialog(null, "Dia encerrado. Complete proteínas e água amanhã para manter o streak.");
        }
    }

    private void exibirResumoMacros(Usuario user) {
        String mensagemResumo = "RESUMO DOS MACROS ATUAL\n\n" +
                MacroService.gerarMensagem("Força (Proteína)", user.getRestanteProteina()) +
                MacroService.gerarMensagem("Vitalidade (Carbos)", user.getRestanteCarbo()) +
                MacroService.gerarMensagem("Defesa (Gordura)", user.getRestanteGordura()) +
                MacroService.gerarMensagem("Mana (Água)", user.getRestanteAgua());
        JOptionPane.showMessageDialog(null, mensagemResumo);
    }

    private Refeicao lerRefeicao() {
        String nomeRefeicao = JOptionPane.showInputDialog(null, "Qual o nome da refeição? (ex: Almoço)");
        String novaRefeicaoP = JOptionPane.showInputDialog(null, "Diga a proteina (g) ingerida na refeição:");
        double maisProteina = Double.parseDouble(novaRefeicaoP);
        String novaRefeicaoC = JOptionPane.showInputDialog(null, "Diga o carboidrato (g) ingerido na refeição:");
        double maisCarbo = Double.parseDouble(novaRefeicaoC);
        String novaRefeicaoG = JOptionPane.showInputDialog(null, "Diga a gordura (g) ingerida na refeição:");
        double maisGordura = Double.parseDouble(novaRefeicaoG);

        Refeicao r = new Refeicao(nomeRefeicao, maisProteina, maisCarbo, maisGordura);
        r.setDataRegistro(LocalDate.now());
        return r;
    }

    private void registrarHidratacao(Usuario user) {
        String entradaAgua = JOptionPane.showInputDialog(null, "Quantos litros de água você bebeu nesta refeição? (ex: 0.5)");
        if (entradaAgua != null && !entradaAgua.trim().isEmpty()) {
            double litros = Double.parseDouble(entradaAgua);
            user.adicionarAgua(litros);
        }
    }
}
