package com.macrotracker.service;

import com.macrotracker.model.Usuario;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class PaymentService {

    /**
     * Simula a geração de um link de checkout (ex: Stripe Checkout Session)
     */
    public String gerarLinkCheckout(Usuario usuario) {
        // TODO: substituir por integração Stripe real (não usar esse mock em produção)
        // Dummy implementation para o fluxo do MVP
        String sessaoId = UUID.randomUUID().toString();
        return "https://checkout.stripe.com/pay/" + sessaoId + "?email=" + usuario.getEmail();
    }
}
