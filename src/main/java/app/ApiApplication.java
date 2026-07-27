package app;

import controller.AuthController;
import controller.HunterController;
import controller.MacroController;
import dao.DatabaseConnection;
import dao.RefeicaoDAOImpl;
import dao.UsuarioDAOImpl;
import io.javalin.Javalin;

public class ApiApplication {
    public static void main(String[] args) {
        DatabaseConnection.inicializarBanco();

        UsuarioDAOImpl usuarioDAO = new UsuarioDAOImpl();
        RefeicaoDAOImpl refeicaoDAO = new RefeicaoDAOImpl();

        AuthController authController = new AuthController(usuarioDAO);
        MacroController macroController = new MacroController(usuarioDAO, refeicaoDAO);
        HunterController hunterController = new HunterController(usuarioDAO);

        Javalin app = Javalin.create(config -> {
            config.plugins.enableCors(cors -> {
                cors.add(it -> {
                    it.anyHost();
                });
            });
        }).start(8080);

        System.out.println("Servidor iniciado na porta 8080!");

        app.post("/api/auth/login", authController::login);
        app.post("/api/auth/register", authController::register);
        
        app.get("/api/macros", macroController::getMacros);
        app.post("/api/macros", macroController::addRefeicao);
        
        app.get("/api/hunter/status/{usuarioId}", hunterController::getStatus);
    }
}
