package model.dto;

public class RefeicaoRequestDTO {
    private int usuarioId;
    private String nomeRefeicao;
    private double proteina;
    private double carbo;
    private double gordura;
    private double aguaLitros;

    // Getters and Setters
    public int getUsuarioId() { return usuarioId; }
    public void setUsuarioId(int usuarioId) { this.usuarioId = usuarioId; }
    public String getNomeRefeicao() { return nomeRefeicao; }
    public void setNomeRefeicao(String nomeRefeicao) { this.nomeRefeicao = nomeRefeicao; }
    public double getProteina() { return proteina; }
    public void setProteina(double proteina) { this.proteina = proteina; }
    public double getCarbo() { return carbo; }
    public void setCarbo(double carbo) { this.carbo = carbo; }
    public double getGordura() { return gordura; }
    public void setGordura(double gordura) { this.gordura = gordura; }
    public double getAguaLitros() { return aguaLitros; }
    public void setAguaLitros(double aguaLitros) { this.aguaLitros = aguaLitros; }
}
