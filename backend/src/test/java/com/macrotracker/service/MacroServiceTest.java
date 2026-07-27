package com.macrotracker.service;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

public class MacroServiceTest {

    @Test
    public void testGerarMensagemFaltandoMacro() {
        String msg = MacroService.gerarMensagem("Proteína", 25.5);
        assertTrue(msg.contains("Proteína: Faltam 25.50g para atingir a meta"));
    }

    @Test
    public void testGerarMensagemMetaAtingida() {
        String msg = MacroService.gerarMensagem("Carboidratos", 0.0);
        assertTrue(msg.contains("Carboidratos: Meta atingida!"));
    }

    @Test
    public void testGerarMensagemMetaExcedida() {
        String msg = MacroService.gerarMensagem("Gordura", -10.2);
        assertTrue(msg.contains("Gordura: Meta superada em 10.20g"));
    }
}
