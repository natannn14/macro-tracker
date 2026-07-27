package com.macrotracker.controller;

import com.macrotracker.dto.HunterResponse;
import com.macrotracker.model.Usuario;
import com.macrotracker.repository.UsuarioRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/hunter")
public class HunterController {

    private final UsuarioRepository usuarioRepository;

    public HunterController(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    @GetMapping("/status")
    public ResponseEntity<HunterResponse> getStatus(@AuthenticationPrincipal Usuario authUsuario) {
        Usuario usuario = usuarioRepository.findById(authUsuario.getId()).orElseThrow();
        
        HunterResponse response = new HunterResponse(
            usuario.getNome(),
            usuario.getNivel(),
            usuario.getXp(),
            usuario.getXpTotal(),
            usuario.getStreakAtual(),
            usuario.getRank(),
            usuario.getForma(),
            usuario.getTitulo(),
            usuario.getMetaProteina(),
            usuario.getMetaCarbo(),
            usuario.getMetaGordura(),
            usuario.getProtConsumida(),
            usuario.getCarboConsumido(),
            usuario.getGorduraConsumida(),
            usuario.getMetaCaloriasTotais(),
            (usuario.getProtConsumida() * 4) + (usuario.getCarboConsumido() * 4) + (usuario.getGorduraConsumida() * 9)
        );
        return ResponseEntity.ok(response);
    }

    @PostMapping("/reset")
    public ResponseEntity<?> resetDiario(@AuthenticationPrincipal Usuario authUsuario) {
        Usuario usuario = usuarioRepository.findById(authUsuario.getId()).orElseThrow();
        
        LocalDate hoje = LocalDate.now();
        if (usuario.getUltimaAtividade() == null || !usuario.getUltimaAtividade().equals(hoje)) {
            usuario.resetDailyProgress();
            usuario.atualizarStreak(hoje);
            usuarioRepository.save(usuario);
            return ResponseEntity.ok("Reset diário efetuado");
        }
        return ResponseEntity.ok("Reset já foi efetuado hoje");
    }
}
