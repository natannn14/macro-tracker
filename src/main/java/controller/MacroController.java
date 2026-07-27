package controller;

import dao.RefeicaoDAO;
import dao.UsuarioDAO;
import io.javalin.http.Context;
import model.Refeicao;
import model.Usuario;
import model.dto.RefeicaoRequestDTO;

import java.time.LocalDate;
import java.util.List;

public class MacroController {
    private final UsuarioDAO usuarioDAO;
    private final RefeicaoDAO refeicaoDAO;

    public MacroController(UsuarioDAO usuarioDAO, RefeicaoDAO refeicaoDAO) {
        this.usuarioDAO = usuarioDAO;
        this.refeicaoDAO = refeicaoDAO;
    }

    public void getMacros(Context ctx) throws Exception {
        String userIdStr = ctx.queryParam("usuarioId");
        if (userIdStr == null) {
            ctx.status(400).json("{\"error\": \"usuarioId é obrigatório\"}");
            return;
        }

        Usuario user = usuarioDAO.buscarPorId(Integer.parseInt(userIdStr));
        if (user == null) {
            ctx.status(404).json("{\"error\": \"Usuário não encontrado\"}");
            return;
        }

        LocalDate hoje = LocalDate.now();
        if (user.getUltimaAtividade() != null && !user.getUltimaAtividade().equals(hoje)) {
            user.resetDailyProgress();
            user.atualizarStreak(hoje);
            usuarioDAO.atualizar(user);
        }

        List<Refeicao> historico = refeicaoDAO.buscarPorUsuario(user.getId());
        for (Refeicao r : historico) {
            if (r.getDataRegistro() == null || r.getDataRegistro().equals(hoje)) {
                user.adicionarRefeicao(r);
            }
        }
        
        ctx.json(user);
    }

    public void addRefeicao(Context ctx) throws Exception {
        RefeicaoRequestDTO req = ctx.bodyAsClass(RefeicaoRequestDTO.class);
        Usuario user = usuarioDAO.buscarPorId(req.getUsuarioId());
        
        if (user == null) {
            ctx.status(404).json("{\"error\": \"Usuário não encontrado\"}");
            return;
        }

        LocalDate hoje = LocalDate.now();
        if (user.getUltimaAtividade() != null && !user.getUltimaAtividade().equals(hoje)) {
            user.resetDailyProgress();
            user.atualizarStreak(hoje);
        }

        List<Refeicao> historico = refeicaoDAO.buscarPorUsuario(user.getId());
        for (Refeicao r : historico) {
            if (r.getDataRegistro() == null || r.getDataRegistro().equals(hoje)) {
                user.adicionarRefeicao(r);
            }
        }

        Refeicao novaRefeicao = new Refeicao(req.getNomeRefeicao(), req.getProteina(), req.getCarbo(), req.getGordura());
        novaRefeicao.setUsuarioId(user.getId());
        
        user.adicionarRefeicao(novaRefeicao);
        if (req.getAguaLitros() > 0) {
            user.adicionarAgua(req.getAguaLitros());
        }

        user.adicionarXp(10);
        
        if (user.getProtConsumida() >= user.getMetaProteina() && user.getAguaConsumida() >= user.getMetaAgua()) {
            user.atualizarStreak(LocalDate.now());
        }

        refeicaoDAO.salvar(novaRefeicao);
        usuarioDAO.atualizar(user);

        ctx.status(201).json(novaRefeicao);
    }
}
