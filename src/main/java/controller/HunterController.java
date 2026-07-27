package controller;

import dao.UsuarioDAO;
import io.javalin.http.Context;
import model.Usuario;

public class HunterController {
    private final UsuarioDAO usuarioDAO;

    public HunterController(UsuarioDAO usuarioDAO) {
        this.usuarioDAO = usuarioDAO;
    }

    public void getStatus(Context ctx) throws Exception {
        String userIdStr = ctx.pathParam("usuarioId");
        
        Usuario user = usuarioDAO.buscarPorId(Integer.parseInt(userIdStr));
        if (user == null) {
            ctx.status(404).json("{\"error\": \"Usuário não encontrado\"}");
            return;
        }

        ctx.json(user);
    }
}
