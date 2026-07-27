package app;

import dao.DatabaseConnection;
import dao.RefeicaoDAOImpl;
import dao.UsuarioDAOImpl;

public class ContadorProteina {
    public static void main(String[] args) {
        DatabaseConnection.inicializarBanco();

        MacroTrackerController controller = new MacroTrackerController(
                new UsuarioDAOImpl(),
                new RefeicaoDAOImpl()
        );

        controller.run();
    }
}
