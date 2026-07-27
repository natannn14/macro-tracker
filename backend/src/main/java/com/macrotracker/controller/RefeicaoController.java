package com.macrotracker.controller;

import com.macrotracker.dto.RefeicaoRequest;
import com.macrotracker.model.Refeicao;
import com.macrotracker.model.Usuario;
import com.macrotracker.repository.RefeicaoRepository;
import com.macrotracker.repository.UsuarioRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/refeicoes")
public class RefeicaoController {

    private final RefeicaoRepository refeicaoRepository;
    private final UsuarioRepository usuarioRepository;

    public RefeicaoController(RefeicaoRepository refeicaoRepository, UsuarioRepository usuarioRepository) {
        this.refeicaoRepository = refeicaoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @PostMapping
    public ResponseEntity<?> registrarRefeicao(@Valid @RequestBody RefeicaoRequest req,
                                               @AuthenticationPrincipal Usuario authUsuario) {
        // Refetch do usuário para pegar estado atualizado e na mesma sessão do Hibernate
        Usuario usuario = usuarioRepository.findById(authUsuario.getId()).orElseThrow();

        // Paywall: Limite de 3 refeições para Rank-E (Iniciantes/Grátis)
        if (Usuario.RANK_E.equals(usuario.getRank())) {
            long refeicoesHoje = refeicaoRepository.findByUsuarioIdAndDataRegistro(usuario.getId(), LocalDate.now()).size();
            if (refeicoesHoje >= 3) {
                return ResponseEntity.status(403).body("Paywall: Caçadores Rank-E só podem registrar 3 refeições por dia. Faça o upgrade para Rank-D para desbloquear.");
            }
        }

        // 1. Cria a refeição
        Refeicao refeicao = new Refeicao(req.nome(), req.proteina(), req.carboidrato(), req.gordura(), usuario);
        refeicaoRepository.save(refeicao);

        // 2. Atualiza estado do usuário (macros e XP)
        usuario.adicionarRefeicao(refeicao);
        
        // XP fixo por refeição (herdado do Desktop: 50 XP base * disciplina)
        int xpGanho = (int) (50 * usuario.getMultiplicadorDisciplina());
        usuario.adicionarXp(xpGanho);
        
        usuario.atualizarStreak(LocalDate.now());

        usuarioRepository.save(usuario);

        return ResponseEntity.ok("Refeição registrada com sucesso");
    }

    @GetMapping("/hoje")
    public ResponseEntity<List<Refeicao>> getRefeicoesHoje(@AuthenticationPrincipal Usuario authUsuario) {
        return ResponseEntity.ok(
            refeicaoRepository.findByUsuarioIdAndDataRegistro(authUsuario.getId(), LocalDate.now())
        );
    }
}
