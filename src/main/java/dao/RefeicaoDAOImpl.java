package dao;

import model.Refeicao;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

public class RefeicaoDAOImpl implements RefeicaoDAO {

    @Override
    public void salvar(Refeicao refeicao) throws SQLException {
        String sql = "INSERT INTO refeicoes (usuario_id, nome, gramaProt, gramaCarbo, gramaGordura, data_registro) VALUES (?, ?, ?, ?, ?, ?)";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql, PreparedStatement.RETURN_GENERATED_KEYS)) {

            pstmt.setInt(1, refeicao.getUsuarioId());
            pstmt.setString(2, refeicao.getNome());
            pstmt.setDouble(3, refeicao.getProt());
            pstmt.setDouble(4, refeicao.getCarbo());
            pstmt.setDouble(5, refeicao.getGordura());
            pstmt.setString(6, refeicao.getDataRegistro() != null ? refeicao.getDataRegistro().toString() : java.time.LocalDate.now().toString());

            int affectedRows = pstmt.executeUpdate();
            if (affectedRows == 0) {
                throw new SQLException("Falha ao salvar a refeição, nenhuma linha afetada.");
            }

            try (ResultSet generatedKeys = pstmt.getGeneratedKeys()) {
                if (generatedKeys.next()) {
                    refeicao.setId(generatedKeys.getInt(1));
                }
            }
        }
    }

    @Override
    public List<Refeicao> buscarPorUsuario(int usuarioId) throws SQLException {
        List<Refeicao> refeicoes = new ArrayList<>();
        String sql = "SELECT * FROM refeicoes WHERE usuario_id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setInt(1, usuarioId);
            try (ResultSet rs = pstmt.executeQuery()) {
                while (rs.next()) {
                    Refeicao ref = new Refeicao(
                            rs.getString("nome"),
                            rs.getDouble("gramaProt"),
                            rs.getDouble("gramaCarbo"),
                            rs.getDouble("gramaGordura")
                    );
                    ref.setId(rs.getInt("id"));
                    ref.setUsuarioId(rs.getInt("usuario_id"));
                    String dataStr = rs.getString("data_registro");
                    if (dataStr != null && !dataStr.isEmpty()) {
                        ref.setDataRegistro(java.time.LocalDate.parse(dataStr));
                    }
                    refeicoes.add(ref);
                }
            }
        }
        return refeicoes;
    }
}
