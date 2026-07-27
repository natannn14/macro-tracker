package dao;

import model.Usuario;
import java.sql.SQLException;

public interface UsuarioDAO {
    void salvar(Usuario usuario) throws SQLException;
    Usuario buscarPorNome(String nome) throws SQLException;
    Usuario buscarPorId(int id) throws SQLException;
    void atualizar(Usuario usuario) throws SQLException;
}
