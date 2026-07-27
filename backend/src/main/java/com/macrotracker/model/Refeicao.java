package com.macrotracker.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "refeicoes")
public class Refeicao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nome;

    private double gramaProt;
    private double gramaCarbo;
    private double gramaGordura;

    @Column(nullable = false)
    private LocalDate dataRegistro = LocalDate.now();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    // JPA exige construtor sem argumentos
    protected Refeicao() {}

    public Refeicao(String nome, double gramaProt, double gramaCarbo, double gramaGordura, Usuario usuario) {
        if (nome == null || nome.isBlank()) {
            throw new IllegalArgumentException("Nome de refeição invalido");
        }
        this.nome         = nome;
        this.gramaProt    = validarMacro(gramaProt);
        this.gramaCarbo   = validarMacro(gramaCarbo);
        this.gramaGordura = validarMacro(gramaGordura);
        this.usuario      = usuario;
    }

    private double validarMacro(double quantMacro) {
        if (quantMacro >= 0) return quantMacro;
        throw new IllegalArgumentException("Aviso: MacroNutriente negativo");
    }

    public double getCaloriasTotais() {
        return (gramaProt * 4) + (gramaCarbo * 4) + (gramaGordura * 9);
    }

    @Override
    public String toString() {
        return "A sua refeição " + nome + "\n"
                + "\ntem " + gramaProt    + "g de Proteína\n"
                + gramaCarbo   + "g de Carboidrato\n"
                + gramaGordura + "g de Gordura\n";
    }

    // ── Getters / Setters ───────────────────────────────────────────────────

    public Long      getId()           { return id; }
    public String    getNome()         { return nome; }
    public double    getGramaProt()    { return gramaProt; }
    public double    getGramaCarbo()   { return gramaCarbo; }
    public double    getGramaGordura() { return gramaGordura; }
    public LocalDate getDataRegistro() { return dataRegistro; }
    public Usuario   getUsuario()      { return usuario; }

    public void setDataRegistro(LocalDate dataRegistro) { this.dataRegistro = dataRegistro; }
    public void setUsuario(Usuario usuario)             { this.usuario = usuario; }
}
