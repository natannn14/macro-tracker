package controller;

import dao.UsuarioDAO;
import io.javalin.http.Context;
import model.Usuario;
import model.dto.LoginRequestDTO;
import model.dto.UsuarioRegistroDTO;
import java.time.LocalDate;

public class AuthController {
    private final UsuarioDAO usuarioDAO;

    public AuthController(UsuarioDAO usuarioDAO) {
        this.usuarioDAO = usuarioDAO;
    }

    public void login(Context ctx) throws Exception {
        LoginRequestDTO req = ctx.bodyAsClass(LoginRequestDTO.class);
        Usuario user = usuarioDAO.buscarPorNome(req.getNome());

        if (user == null) {
            ctx.status(401).json("{\"error\": \"Usuário não encontrado.\"}");
            return;
        }

        user.atualizarStreak(LocalDate.now());
        usuarioDAO.atualizar(user);
        
        ctx.json(user);
    }

    public void register(Context ctx) throws Exception {
        UsuarioRegistroDTO req = ctx.bodyAsClass(UsuarioRegistroDTO.class);
        
        Usuario user = usuarioDAO.buscarPorNome(req.getNome());
        if (user != null) {
            ctx.status(400).json("{\"error\": \"Nome de usuário já existe.\"}");
            return;
        }

        Usuario novoUsuario = new Usuario(req.getNome(), req.getPeso(), req.getAltura());
        novoUsuario.setEquipamentos(req.getEquipamentos());
        novoUsuario.definirMetaObjetivo(req.getMetaObjetivo());
        novoUsuario.atualizarStreak(LocalDate.now());

        usuarioDAO.salvar(novoUsuario);
        Usuario salvo = usuarioDAO.buscarPorNome(req.getNome());

        ctx.status(201).json(salvo);
    }
}
