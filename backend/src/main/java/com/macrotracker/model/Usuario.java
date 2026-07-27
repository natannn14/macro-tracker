package com.macrotracker.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "usuarios")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nome;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String senhaHash;

    private double peso;
    private double altura;
    private double metaProteina;
    private double metaCarbo;
    private double metaGordura;
    private double metaAgua;

    private double protConsumida = 0;
    private double carboConsumido = 0;
    private double gorduraConsumida = 0;
    private double aguaConsumida = 0;

    @OneToMany(mappedBy = "usuario", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Refeicao> historicoRefeicoes = new ArrayList<>();

    private int nivel = 1;
    private int xp = 0;
    private int xpTotal = 0;
    private int streakAtual = 0;
    private LocalDate ultimaAtividade;

    private String rank = RANK_E;
    private String forma = FORMA_INICIANTE;
    private String titulo = TITULO_NEOFITO;
    private String equipamentos = "";

    // JPA exige construtor sem argumentos
    protected Usuario() {}

    public Usuario(String nome, String email, String senhaHash, double peso, double altura) {
        if (nome == null || nome.isBlank()) {
            throw new IllegalArgumentException("Nome Invalido");
        }
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email Invalido");
        }
        this.nome = nome;
        this.email = email;
        this.senhaHash = senhaHash;
        this.peso = validarMedidas(peso);
        this.altura = validarMedidas(altura);
        definirMetaHidratacao();
    }

    // ── Constantes de Rank ──────────────────────────────────────────────────
    // espelha getRank() em app.js — manter sincronizado até a unificação de backend
    public static final int XP_RANK_SS = 4200;
    public static final int XP_RANK_S  = 2800;
    public static final int XP_RANK_A  = 1800;
    public static final int XP_RANK_B  = 1000;
    public static final int XP_RANK_C  = 500;
    public static final int XP_RANK_D  = 200;

    public static final String RANK_SS = "SS-Rank";
    public static final String RANK_S  = "S-Rank";
    public static final String RANK_A  = "A-Rank";
    public static final String RANK_B  = "B-Rank";
    public static final String RANK_C  = "C-Rank";
    public static final String RANK_D  = "D-Rank";
    public static final String RANK_E  = "E-Rank";

    // ── Constantes de Forma ─────────────────────────────────────────────────
    // espelha getForma() em app.js — manter sincronizado até a unificação de backend
    public static final int STREAK_FORMA_DEUS     = 21;
    public static final int STREAK_FORMA_LENDARIO = 14;
    public static final int STREAK_FORMA_ELITE    = 7;
    public static final int STREAK_FORMA_AVANCADO = 4;

    public static final String FORMA_DEUS      = "Deus";
    public static final String FORMA_LENDARIO  = "Lendário";
    public static final String FORMA_ELITE     = "Elite";
    public static final String FORMA_AVANCADO  = "Avançado";
    public static final String FORMA_INICIANTE = "Iniciante";

    // ── Constantes de Título ────────────────────────────────────────────────
    // espelha getTitulo() em app.js — manter sincronizado até a unificação de backend
    public static final String TITULO_MESTRE_SHAPE          = "Mestre do Shape";
    public static final String TITULO_SENHOR_ROTINA         = "Senhor da Rotina";
    public static final String TITULO_GUARDIAO_CONSISTENCIA = "Guardião da Consistência";
    public static final String TITULO_HEROI_HABITO          = "Herói do Hábito";
    public static final String TITULO_NEOFITO               = "Neófito";

    // ── Enum de Objetivo Nutricional ────────────────────────────────────────
    // espelha calcularMetas() em app.js — manter sincronizado até a unificação de backend
    public enum ObjetivoNutricional {
        CUTTING_AGRESSIVO(1, 2.5, 1.5, 0.7),
        CUTTING_MODERADO (2, 2.2, 2.5, 0.8),
        CUTTING_LEVE     (3, 2.0, 3.0, 0.9),
        MANUTENCAO       (4, 1.8, 3.5, 0.9),
        BULKING_LEVE     (5, 1.8, 4.5, 0.9),
        BULKING_MODERADO (6, 1.9, 5.5, 1.0),
        BULKING_AGRESSIVO(7, 2.0, 6.5, 1.1);

        private final int    codigo;
        private final double multProteina;
        private final double multCarbo;
        private final double multGordura;

        ObjetivoNutricional(int codigo, double multProteina, double multCarbo, double multGordura) {
            this.codigo      = codigo;
            this.multProteina = multProteina;
            this.multCarbo    = multCarbo;
            this.multGordura  = multGordura;
        }

        public int    getCodigo()      { return codigo; }
        public double getMultProteina(){ return multProteina; }
        public double getMultCarbo()   { return multCarbo; }
        public double getMultGordura() { return multGordura; }

        public static ObjetivoNutricional porCodigo(int codigo) {
            for (ObjetivoNutricional obj : values()) {
                if (obj.codigo == codigo) return obj;
            }
            throw new IllegalArgumentException("Aviso: Objetivo Inválido");
        }
    }

    // ── Lógica de negócio (idêntica ao legado) ──────────────────────────────

    public void definirMetaObjetivo(int opcao) {
        ObjetivoNutricional obj = ObjetivoNutricional.porCodigo(opcao);
        setMetaProteina(this.peso * obj.getMultProteina());
        setMetaCarbo(this.peso * obj.getMultCarbo());
        setMetaGordura(this.peso * obj.getMultGordura());
    }

    public void adicionarRefeicao(Refeicao refeicao) {
        this.protConsumida    += refeicao.getGramaProt();
        this.carboConsumido   += refeicao.getGramaCarbo();
        this.gorduraConsumida += refeicao.getGramaGordura();
        this.historicoRefeicoes.add(refeicao);
    }

    public void adicionarAgua(double litros) {
        this.aguaConsumida += validarMacro(litros);
    }

    public void resetDailyProgress() {
        this.protConsumida    = 0;
        this.carboConsumido   = 0;
        this.gorduraConsumida = 0;
        this.aguaConsumida    = 0;
        this.historicoRefeicoes.clear();
    }

    public void adicionarXp(int quantidade) {
        this.xpTotal += quantidade;
        this.xp      += quantidade;
        if (this.xp >= 100) {
            this.nivel += this.xp / 100;
            this.xp     = this.xp % 100;
        }
        atualizarRank();
        atualizarTitulo();
    }

    public void atualizarStreak(LocalDate dataAtual) {
        if (dataAtual == null) return;
        if (ultimaAtividade == null) {
            streakAtual = 1;
        } else if (ultimaAtividade.equals(dataAtual)) {
            // mesmo dia — não altera
        } else if (ultimaAtividade.plusDays(1).equals(dataAtual)) {
            streakAtual++;
        } else {
            streakAtual = 1;
        }
        ultimaAtividade = dataAtual;
        atualizarForma();
        atualizarTitulo();
    }

    // ── Métodos de atualização (privados) ───────────────────────────────────

    // espelha getRank() em app.js — manter sincronizado até a unificação de backend
    private void atualizarRank() {
        if      (xpTotal >= XP_RANK_SS) rank = RANK_SS;
        else if (xpTotal >= XP_RANK_S)  rank = RANK_S;
        else if (xpTotal >= XP_RANK_A)  rank = RANK_A;
        else if (xpTotal >= XP_RANK_B)  rank = RANK_B;
        else if (xpTotal >= XP_RANK_C)  rank = RANK_C;
        else if (xpTotal >= XP_RANK_D)  rank = RANK_D;
        else                            rank = RANK_E;
    }

    // espelha getForma() em app.js — manter sincronizado até a unificação de backend
    private void atualizarForma() {
        if      (streakAtual >= STREAK_FORMA_DEUS)     forma = FORMA_DEUS;
        else if (streakAtual >= STREAK_FORMA_LENDARIO) forma = FORMA_LENDARIO;
        else if (streakAtual >= STREAK_FORMA_ELITE)    forma = FORMA_ELITE;
        else if (streakAtual >= STREAK_FORMA_AVANCADO) forma = FORMA_AVANCADO;
        else                                           forma = FORMA_INICIANTE;
    }

    // espelha getTitulo() em app.js — manter sincronizado até a unificação de backend
    private void atualizarTitulo() {
        if (rank.equals(RANK_SS) || forma.equals(FORMA_DEUS)) {
            titulo = TITULO_MESTRE_SHAPE;
        } else if (rank.equals(RANK_S)) {
            titulo = TITULO_SENHOR_ROTINA;
        } else if (forma.equals(FORMA_LENDARIO)) {
            titulo = TITULO_GUARDIAO_CONSISTENCIA;
        } else if (forma.equals(FORMA_ELITE)) {
            titulo = TITULO_HEROI_HABITO;
        } else {
            titulo = TITULO_NEOFITO;
        }
    }

    // ── Validações ──────────────────────────────────────────────────────────

    private double validarMacro(double quantMacro) {
        if (quantMacro >= 0) return quantMacro;
        throw new IllegalArgumentException("Macro nutriente negativo");
    }

    private double validarMedidas(double medidas) {
        if (medidas > 0) return medidas;
        throw new IllegalArgumentException("Aviso: Medida Inválida");
    }

    private double validarMeta(double valor, double min, double max) {
        double epsilon = 0.5;
        if (valor >= (min - epsilon) && valor <= (max + epsilon)) return valor;
        throw new IllegalArgumentException("Meta não recomendada");
    }

    private double validarMetaAgua(double valor) {
        if (valor > 0) return valor;
        throw new IllegalArgumentException("Meta de água inválida");
    }

    private void definirMetaHidratacao() {
        this.metaAgua = Math.round((peso * 0.04) * 100.0) / 100.0;
    }

    // ── Getters / Setters ───────────────────────────────────────────────────

    public Long   getId()          { return id; }
    public String getNome()        { return nome; }
    public String getEmail()       { return email; }
    public String getSenhaHash()   { return senhaHash; }
    public void   setSenhaHash(String h) { this.senhaHash = h; }
    public double getPeso()        { return peso; }
    public double getAltura()      { return altura; }
    public double getMetaProteina(){ return metaProteina; }
    public double getMetaCarbo()   { return metaCarbo; }
    public double getMetaGordura() { return metaGordura; }
    public double getMetaAgua()    { return metaAgua; }
    public double getProtConsumida()    { return protConsumida; }
    public double getCarboConsumido()   { return carboConsumido; }
    public double getGorduraConsumida() { return gorduraConsumida; }
    public double getAguaConsumida()    { return aguaConsumida; }
    public int    getNivel()       { return nivel; }
    public int    getXp()          { return xp; }
    public int    getXpTotal()     { return xpTotal; }
    public int    getStreakAtual()  { return streakAtual; }
    public LocalDate getUltimaAtividade() { return ultimaAtividade; }
    public String getRank()        { return rank; }
    public String getForma()       { return forma; }
    public String getTitulo()      { return titulo; }
    public String getEquipamentos(){ return equipamentos; }
    public List<Refeicao> getHistoricoRefeicoes() { return historicoRefeicoes; }

    public void setPeso(double novoPeso) {
        this.peso = validarMedidas(novoPeso);
        definirMetaHidratacao();
    }
    public void setAltura(double novaAltura)         { this.altura = validarMedidas(novaAltura); }
    public void setMetaProteina(double v) { this.metaProteina = validarMeta(v, 1.8*peso, 2.5*peso); }
    public void setMetaCarbo(double v)    { this.metaCarbo    = validarMeta(v, 1.5*peso, 6.5*peso); }
    public void setMetaGordura(double v)  { this.metaGordura  = validarMeta(v, 0.7*peso, 1.1*peso); }
    public void setMetaAgua(double v)     { this.metaAgua     = validarMetaAgua(v); }
    public void setNivel(int nivel)       { this.nivel = nivel; }
    public void setXp(int xp)            { this.xp = xp; }
    public void setXpTotal(int xpTotal)  { this.xpTotal = xpTotal; atualizarRank(); atualizarTitulo(); }
    public void setStreakAtual(int s)     { this.streakAtual = s; atualizarForma(); atualizarTitulo(); }
    public void setUltimaAtividade(LocalDate d) { this.ultimaAtividade = d; }
    public void setRank(String rank)      { this.rank = rank; }
    public void setForma(String forma)    { this.forma = forma; }
    public void setTitulo(String titulo)  { this.titulo = titulo; }
    public void setEquipamentos(String e) { this.equipamentos = e; }

    public double getRestanteProteina() { return metaProteina - protConsumida; }
    public double getRestanteCarbo()    { return metaCarbo    - carboConsumido; }
    public double getRestanteGordura()  { return metaGordura  - gorduraConsumida; }
    public double getRestanteAgua()     { return metaAgua     - aguaConsumida; }
    public double getMetaCaloriasTotais() { return (metaProteina*4) + (metaCarbo*4) + (metaGordura*9); }

    public double getMultiplicadorDisciplina() {
        if (streakAtual >= 14) return 1.5;
        if (streakAtual >= 7)  return 1.25;
        if (streakAtual >= 3)  return 1.1;
        return 1.0;
    }
}
