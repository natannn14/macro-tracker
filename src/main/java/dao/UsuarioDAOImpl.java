package dao;

import model.Usuario;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

public class UsuarioDAOImpl implements UsuarioDAO {

    @Override
    public void salvar(Usuario usuario) throws SQLException {
        String sql = "INSERT INTO usuarios (nome, peso, altura, metaProteina, metaCarbo, metaGordura, metaAgua, nivel, xp, xpTotal, streakAtual, ultimaAtividade, rank, forma, titulo, equipamentos) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql, PreparedStatement.RETURN_GENERATED_KEYS)) {

            pstmt.setString(1, usuario.getNome());
            pstmt.setDouble(2, usuario.getPeso());
            pstmt.setDouble(3, usuario.getAltura());
            pstmt.setDouble(4, usuario.getMetaProteina());
            pstmt.setDouble(5, usuario.getMetaCarbo());
            pstmt.setDouble(6, usuario.getMetaGordura());
            pstmt.setDouble(7, usuario.getMetaAgua());
            pstmt.setInt(8, usuario.getNivel());
            pstmt.setInt(9, usuario.getXp());
            pstmt.setInt(10, usuario.getXpTotal());
            pstmt.setInt(11, usuario.getStreakAtual());
            pstmt.setString(12, usuario.getUltimaAtividade() != null ? usuario.getUltimaAtividade().toString() : null);
            pstmt.setString(13, usuario.getRank());
            pstmt.setString(14, usuario.getForma());
            pstmt.setString(15, usuario.getTitulo());
            pstmt.setString(16, usuario.getEquipamentos());

            int affectedRows = pstmt.executeUpdate();
            if (affectedRows == 0) {
                throw new SQLException("Falha ao salvar o usuário, nenhuma linha afetada.");
            }

            try (ResultSet generatedKeys = pstmt.getGeneratedKeys()) {
                if (generatedKeys.next()) {
                    usuario.setId(generatedKeys.getInt(1));
                }
            }
        }
    }

    @Override
    public Usuario buscarPorNome(String nome) throws SQLException {
        String sql = "SELECT * FROM usuarios WHERE nome = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, nome);
            try (ResultSet rs = pstmt.executeQuery()) {
                if (rs.next()) {
                    Usuario user = new Usuario(rs.getString("nome"), rs.getDouble("peso"), rs.getDouble("altura"));
                    user.setId(rs.getInt("id"));
                    user.setMetaProteina(rs.getDouble("metaProteina"));
                    user.setMetaCarbo(rs.getDouble("metaCarbo"));
                    user.setMetaGordura(rs.getDouble("metaGordura"));
                    user.setMetaAgua(rs.getDouble("metaAgua"));
                    user.setNivel(rs.getInt("nivel"));
                    user.setXp(rs.getInt("xp"));
                    user.setXpTotal(rs.getInt("xpTotal"));
                    user.setStreakAtual(rs.getInt("streakAtual"));
                    String ultimaAtividade = rs.getString("ultimaAtividade");
                    if (ultimaAtividade != null) {
                        user.setUltimaAtividade(java.time.LocalDate.parse(ultimaAtividade));
                    }
                    user.setRank(rs.getString("rank"));
                    user.setForma(rs.getString("forma"));
                    user.setTitulo(rs.getString("titulo"));
                    user.setEquipamentos(rs.getString("equipamentos"));
                    return user;
                }
            }
        }
        return null;
    }

    public Usuario buscarPorId(int id) throws SQLException {
        String sql = "SELECT * FROM usuarios WHERE id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setInt(1, id);
            try (ResultSet rs = pstmt.executeQuery()) {
                if (rs.next()) {
                    Usuario user = new Usuario(rs.getString("nome"), rs.getDouble("peso"), rs.getDouble("altura"));
                    user.setId(rs.getInt("id"));
                    user.setMetaProteina(rs.getDouble("metaProteina"));
                    user.setMetaCarbo(rs.getDouble("metaCarbo"));
                    user.setMetaGordura(rs.getDouble("metaGordura"));
                    user.setMetaAgua(rs.getDouble("metaAgua"));
                    user.setNivel(rs.getInt("nivel"));
                    user.setXp(rs.getInt("xp"));
                    user.setXpTotal(rs.getInt("xpTotal"));
                    user.setStreakAtual(rs.getInt("streakAtual"));
                    String ultimaAtividade = rs.getString("ultimaAtividade");
                    if (ultimaAtividade != null) {
                        user.setUltimaAtividade(java.time.LocalDate.parse(ultimaAtividade));
                    }
                    user.setRank(rs.getString("rank"));
                    user.setForma(rs.getString("forma"));
                    user.setTitulo(rs.getString("titulo"));
                    user.setEquipamentos(rs.getString("equipamentos"));
                    return user;
                }
            }
        }
        return null;
    }

    @Override
    public void atualizar(Usuario usuario) throws SQLException {
        String sql = "UPDATE usuarios SET peso = ?, altura = ?, metaProteina = ?, metaCarbo = ?, metaGordura = ?, metaAgua = ?, nivel = ?, xp = ?, xpTotal = ?, streakAtual = ?, ultimaAtividade = ?, rank = ?, forma = ?, titulo = ?, equipamentos = ? WHERE id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setDouble(1, usuario.getPeso());
            pstmt.setDouble(2, usuario.getAltura());
            pstmt.setDouble(3, usuario.getMetaProteina());
            pstmt.setDouble(4, usuario.getMetaCarbo());
            pstmt.setDouble(5, usuario.getMetaGordura());
            pstmt.setDouble(6, usuario.getMetaAgua());
            pstmt.setInt(7, usuario.getNivel());
            pstmt.setInt(8, usuario.getXp());
            pstmt.setInt(9, usuario.getXpTotal());
            pstmt.setInt(10, usuario.getStreakAtual());
            pstmt.setString(11, usuario.getUltimaAtividade() != null ? usuario.getUltimaAtividade().toString() : null);
            pstmt.setString(12, usuario.getRank());
            pstmt.setString(13, usuario.getForma());
            pstmt.setString(14, usuario.getTitulo());
            pstmt.setString(15, usuario.getEquipamentos());
            pstmt.setInt(16, usuario.getId());

            int affectedRows = pstmt.executeUpdate();
            if (affectedRows == 0) {
                throw new SQLException("Falha ao atualizar o usuário, nenhuma linha afetada.");
            }
        }
    }
}
