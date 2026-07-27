package com.macrotracker.repository;

import com.macrotracker.model.Refeicao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface RefeicaoRepository extends JpaRepository<Refeicao, Long> {
    List<Refeicao> findByUsuarioIdAndDataRegistro(Long usuarioId, LocalDate dataRegistro);
    long countByUsuarioIdAndDataRegistro(Long usuarioId, LocalDate dataRegistro);
}
