package dao;

import model.Refeicao;
import java.sql.SQLException;
import java.util.List;

public interface RefeicaoDAO {
    void salvar(Refeicao refeicao) throws SQLException;
    List<Refeicao> buscarPorUsuario(int usuarioId) throws SQLException;
}
