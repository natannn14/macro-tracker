package com.macrotracker.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.macrotracker.dto.AuthResponse;
import com.macrotracker.dto.RefeicaoRequest;
import com.macrotracker.dto.RegisterRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class HunterControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String token;

    @BeforeEach
    public void setup() throws Exception {
        String email = "hunter" + System.currentTimeMillis() + "@test.com";
        RegisterRequest registerReq = new RegisterRequest("Hunter", email, "123456", 70.0, 1.75, 4);
        
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(registerReq)))
                .andReturn();
                
        AuthResponse response = objectMapper.readValue(result.getResponse().getContentAsString(), AuthResponse.class);
        this.token = response.token();
    }

    @Test
    public void testStatusAposRefeicaoEReset() throws Exception {
        // Registra uma refeição
        RefeicaoRequest refReq = new RefeicaoRequest("Ovo", 12.0, 1.0, 10.0);
        mockMvc.perform(post("/api/refeicoes")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(refReq)))
                .andExpect(status().isOk());

        // Verifica status do Hunter (deve ter 12g prot, 50xp)
        mockMvc.perform(get("/api/hunter/status")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Hunter"))
                .andExpect(jsonPath("$.protConsumida").value(12.0))
                .andExpect(jsonPath("$.xpTotal").value(50))
                .andExpect(jsonPath("$.rank").value("E-Rank"));

        // Testa reset diário
        mockMvc.perform(post("/api/hunter/reset")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        // Verifica status após reset (macros zerados, streak incrementado se fosse outro dia, mas aqui mantém 1)
        mockMvc.perform(get("/api/hunter/status")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.protConsumida").value(0.0))
                .andExpect(jsonPath("$.xpTotal").value(50)); // XP não reseta
    }
}
