package dao;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;

public class DatabaseConnection {
    private static final String URL = "jdbc:sqlite:macrotracker.db";

    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(URL);
    }

    public static void inicializarBanco() {
        String sqlUsuario = "CREATE TABLE IF NOT EXISTS usuarios (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT," +
                "nome TEXT NOT NULL UNIQUE," +
                "peso REAL," +
                "altura REAL," +
                "metaProteina REAL," +
                "metaCarbo REAL," +
                "metaGordura REAL," +
                "metaAgua REAL," +
                "nivel INTEGER DEFAULT 1," +
                "xp INTEGER DEFAULT 0," +
                "xpTotal INTEGER DEFAULT 0," +
                "streakAtual INTEGER DEFAULT 0," +
                "ultimaAtividade TEXT," +
                "rank TEXT DEFAULT 'E-Rank'," +
                "forma TEXT DEFAULT 'Iniciante'," +
                "titulo TEXT DEFAULT 'Neófito'," +
                "equipamentos TEXT" +
                ");";

        String sqlRefeicao = "CREATE TABLE IF NOT EXISTS refeicoes (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT," +
                "usuario_id INTEGER," +
                "nome TEXT," +
                "gramaProt REAL," +
                "gramaCarbo REAL," +
                "gramaGordura REAL," +
                "data_registro TEXT," +
                "FOREIGN KEY(usuario_id) REFERENCES usuarios(id)" +
                ");";

        try (Connection conn = getConnection();
             Statement stmt = conn.createStatement()) {
            stmt.execute(sqlUsuario);
            stmt.execute(sqlRefeicao);
            try {
                stmt.execute("ALTER TABLE refeicoes ADD COLUMN data_registro TEXT;");
            } catch (SQLException ignored) {
                // Coluna já existe
            }
        } catch (SQLException e) {
            System.out.println("Erro ao inicializar o banco de dados: " + e.getMessage());
        }
    }
}
