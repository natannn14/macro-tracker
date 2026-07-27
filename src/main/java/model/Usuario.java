package model;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class Usuario {
    private String nome;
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
    private List<Refeicao> historicoRefeicoes;
    private int id;
    private int nivel = 1;
    private int xp = 0;
    private int xpTotal = 0;
    private int streakAtual = 0;
    private LocalDate ultimaAtividade;
    private String rank = "E-Rank";
    private String forma = "Iniciante";
    private String titulo = "Neófito";
    private String equipamentos = "";

    public Usuario(String nome, double peso, double altura) {
        if (nome == null || nome.equals("")) {
            throw new IllegalArgumentException("Nome Invalido");
        }
        this.nome = nome;
        this.peso = validarMedidas(peso);
        this.altura = validarMedidas(altura);
        this.historicoRefeicoes = new ArrayList<>();
        definirMetaHidratacao();
    }

    public String getNome() {
        return this.nome;
    }

    public double getPeso() {
        return this.peso;
    }

    public double getAltura() {
        return this.altura;
    }

    public double getMetaProteina() {
        return this.metaProteina;
    }

    public double getMetaCarbo() {
        return this.metaCarbo;
    }

    public double getMetaGordura() {
        return this.metaGordura;
    }

    public double getMetaAgua() {
        return this.metaAgua;
    }

    public double getMetaCaloriasTotais() {
        return (metaProteina * 4) + (metaCarbo * 4) + (metaGordura * 9);
    }

    public double getAguaConsumida() {
        return this.aguaConsumida;
    }

    public double getProtConsumida() {
        return this.protConsumida;
    }

    public List<Refeicao> getHistoricoRefeicoes() {
        return this.historicoRefeicoes;
    }

    public void setPeso(double novoPeso) {
        this.peso = validarMedidas(novoPeso);
        definirMetaHidratacao();
    }

    public void setAltura(double novaAltura) {
        this.altura = validarMedidas(novaAltura);
    }

    public void setMetaProteina(double novaMetaProteina) {
        this.metaProteina = validarMeta(novaMetaProteina, 1.8 * peso, 2.5 * peso);
    }

    public void setMetaCarbo(double novaMetaCarbo) {
        this.metaCarbo = validarMeta(novaMetaCarbo, 1.5 * peso, 6.5 * peso);
    }

    public void setMetaGordura(double novaMetaGordura) {
        this.metaGordura = validarMeta(novaMetaGordura, 0.7 * peso, 1.1 * peso);
    }

    public void setMetaAgua(double metaAgua) {
        this.metaAgua = validarMetaAgua(metaAgua);
    }

    public void definirMetaObjetivo(int opcao) {
        switch (opcao) {
            case 1: //cut agressivo
                this.metaProteina = this.peso * 2.5;
                this.metaCarbo = this.peso * 1.5;
                this.metaGordura = this.peso * 0.7;
                break;
            case 2: //cut moderado
                this.metaProteina = this.peso * 2.2;
                this.metaCarbo = this.peso * 2.5;
                this.metaGordura = this.peso * 0.8;
                break;
            case 3: //cut leve
                this.metaProteina = this.peso * 2.0;
                this.metaCarbo = this.peso * 3.0;
                this.metaGordura = this.peso * 0.9;
                break;
            case 4: //manutenção
                this.metaProteina = this.peso * 1.8;
                this.metaCarbo = this.peso * 3.5;
                this.metaGordura = this.peso * 0.9;
                break;
            case 5: //bulk leve
                this.metaProteina = this.peso * 1.8;
                this.metaCarbo = this.peso * 4.5;
                this.metaGordura = this.peso * 0.9;
                break;
            case 6: //bulk moderado
                this.metaProteina = this.peso * 1.9;
                this.metaCarbo = this.peso * 5.5;
                this.metaGordura = this.peso * 1.0;
                break;
            case 7: //bulk agressivo
                this.metaProteina = this.peso * 2.0;
                this.metaCarbo = this.peso * 6.5;
                this.metaGordura = this.peso * 1.1;
                break;
            default:
                throw new IllegalArgumentException("Aviso: Objetivo Inválida");
        }
    }

    public void adicionarRefeicao(Refeicao refeicao) {
        this.protConsumida += refeicao.getProt();
        this.carboConsumido += refeicao.getCarbo();
        this.gorduraConsumida += refeicao.getGordura();
        this.historicoRefeicoes.add(refeicao);
    }

    public void adicionarAgua(double litros) {
        this.aguaConsumida += validarMacro(litros);
    }

    public void resetDailyProgress() {
        this.protConsumida = 0;
        this.carboConsumido = 0;
        this.gorduraConsumida = 0;
        this.aguaConsumida = 0;
        this.historicoRefeicoes.clear();
    }

    private void definirMetaHidratacao() {
        // Meta de água simples baseada em peso.
        this.metaAgua = Math.round((peso * 0.04) * 100.0) / 100.0; // 40 ml por kg
    }

    private double validarMacro(double quantMacro) {
        if (quantMacro >= 0) {
            return quantMacro;
        } else {
            throw new IllegalArgumentException("Macro nutriente negativo");
        }
    }

    private double validarMedidas(double medidas) {
        if (medidas > 0) {
            return medidas;
        } else throw new IllegalArgumentException("Aviso: Medida Inválida");
    }

    private double validarMeta(double valor, double min, double max) {
        if (valor >= min && valor <= max) {
            return valor;
        } else throw new IllegalArgumentException("Meta não recomendada");
    }

    private double validarMetaAgua(double valor) {
        if (valor > 0) {
            return valor;
        } else throw new IllegalArgumentException("Meta de água inválida");
    }

    public double getRestanteProteina() {
        return this.metaProteina - this.protConsumida;
    }

    public double getRestanteCarbo() {
        return this.metaCarbo - this.carboConsumido;
    }

    public double getRestanteGordura() {
        return this.metaGordura - this.gorduraConsumida;
    }

    public double getRestanteAgua() {
        return this.metaAgua - this.aguaConsumida;
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public int getNivel() {
        return nivel;
    }

    public void setNivel(int nivel) {
        this.nivel = nivel;
    }

    public int getXp() {
        return xp;
    }

    public int getXpTotal() {
        return xpTotal;
    }

    public void adicionarXp(int quantidade) {
        this.xpTotal += quantidade;
        this.xp += quantidade;
        if (this.xp >= 100) {
            this.nivel += this.xp / 100;
            this.xp = this.xp % 100;
        }
        atualizarRank();
        atualizarTitulo();
    }

    public void setXp(int xp) {
        this.xp = xp;
    }

    public void setXpTotal(int xpTotal) {
        this.xpTotal = xpTotal;
    }

    public int getStreakAtual() {
        return streakAtual;
    }

    public void setStreakAtual(int streakAtual) {
        this.streakAtual = streakAtual;
    }

    public LocalDate getUltimaAtividade() {
        return ultimaAtividade;
    }

    public void setUltimaAtividade(LocalDate ultimaAtividade) {
        this.ultimaAtividade = ultimaAtividade;
    }

    public String getRank() {
        return rank;
    }

    public void setRank(String rank) {
        this.rank = rank;
    }

    public String getForma() {
        return forma;
    }

    public void setForma(String forma) {
        this.forma = forma;
    }

    public String getTitulo() {
        return titulo;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public String getEquipamentos() {
        return equipamentos;
    }

    public void setEquipamentos(String equipamentos) {
        this.equipamentos = equipamentos;
    }

    public void atualizarStreak(LocalDate dataAtual) {
        if (dataAtual == null) {
            return;
        }
        if (ultimaAtividade == null) {
            streakAtual = 1;
        } else if (ultimaAtividade.equals(dataAtual)) {
            // não altera o streak no mesmo dia
        } else if (ultimaAtividade.plusDays(1).equals(dataAtual)) {
            streakAtual++;
        } else {
            streakAtual = 1;
        }
        ultimaAtividade = dataAtual;
        atualizarForma();
        atualizarTitulo();
    }

    private void atualizarRank() {
        if (xpTotal >= 4200) {
            rank = "SS-Rank";
        } else if (xpTotal >= 2800) {
            rank = "S-Rank";
        } else if (xpTotal >= 1800) {
            rank = "A-Rank";
        } else if (xpTotal >= 1000) {
            rank = "B-Rank";
        } else if (xpTotal >= 500) {
            rank = "C-Rank";
        } else if (xpTotal >= 200) {
            rank = "D-Rank";
        } else {
            rank = "E-Rank";
        }
    }

    private void atualizarForma() {
        if (streakAtual >= 21) {
            forma = "Deus";
        } else if (streakAtual >= 14) {
            forma = "Lendário";
        } else if (streakAtual >= 7) {
            forma = "Elite";
        } else if (streakAtual >= 4) {
            forma = "Avançado";
        } else {
            forma = "Iniciante";
        }
    }

    private void atualizarTitulo() {
        if (rank.equals("SS-Rank") || forma.equals("Deus")) {
            titulo = "Mestre do Shape";
        } else if (rank.equals("S-Rank")) {
            titulo = "Senhor da Rotina";
        } else if (forma.equals("Lendário")) {
            titulo = "Guardião da Consistência";
        } else if (forma.equals("Elite")) {
            titulo = "Herói do Hábito";
        } else {
            titulo = "Neófito";
        }
    }

    public double getMultiplicadorDisciplina() {
        if (streakAtual >= 14) {
            return 1.5;
        } else if (streakAtual >= 7) {
            return 1.25;
        } else if (streakAtual >= 3) {
            return 1.1;
        } else {
            return 1.0;
        }
    }
}
