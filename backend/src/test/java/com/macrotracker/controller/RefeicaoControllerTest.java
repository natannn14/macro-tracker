package com.macrotracker.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.macrotracker.dto.AuthResponse;
import com.macrotracker.dto.RegisterRequest;
import com.macrotracker.dto.RefeicaoRequest;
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
public class RefeicaoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String token;

    @BeforeEach
    public void setup() throws Exception {
        // Criar usuário e pegar token antes dos testes
        String email = "refeicao" + System.currentTimeMillis() + "@test.com";
        RegisterRequest registerReq = new RegisterRequest("Refeicao User", email, "123456", 70.0, 1.75, 4);
        
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(registerReq)))
                .andReturn();
                
        AuthResponse response = objectMapper.readValue(result.getResponse().getContentAsString(), AuthResponse.class);
        this.token = response.token();
    }

    @Test
    public void testRegistrarERecuperarRefeicao() throws Exception {
        RefeicaoRequest refReq = new RefeicaoRequest("Frango", 30.0, 0.0, 2.0);

        // Sem token deve dar 403
        mockMvc.perform(post("/api/refeicoes")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(refReq)))
                .andExpect(status().isForbidden());

        // Com token deve dar 200
        mockMvc.perform(post("/api/refeicoes")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(refReq)))
                .andExpect(status().isOk());

        // Get refeições de hoje
        mockMvc.perform(get("/api/refeicoes/hoje")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nome").value("Frango"))
                .andExpect(jsonPath("$[0].gramaProt").value(30.0));
    }
}
