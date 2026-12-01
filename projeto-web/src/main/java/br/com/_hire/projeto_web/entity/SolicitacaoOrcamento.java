package br.com._hire.projeto_web.entity;

import br.com._hire.projeto_web.enums.StatusOrcamento;
import br.com._hire.projeto_web.enums.TurnoPreferencia;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "solicitacao_orcamento")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class SolicitacaoOrcamento {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id_orcamento")
    private UUID id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "id_cliente", nullable = false)
    private Usuario cliente;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "id_perfil_prestador", nullable = false)
    private PerfilPrestador perfilPrestador;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "id_categoria", nullable = false)
    private Categoria categoria;

    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "id_conversa", nullable = false, unique = true)
    private ChatConversa conversa;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusOrcamento statusAtual = StatusOrcamento.SOLICITADO;

    @NotBlank
    @Column(nullable = false, columnDefinition = "TEXT")
    private String descricaoServico;

    @NotBlank
    @Column(nullable = false)
    private String enderecoTexto;

    @Column(precision = 9, scale = 6)
    private BigDecimal latitudeServico;

    @Column(precision = 9, scale = 6)
    private BigDecimal longitudeServico;

    private LocalDateTime dataAgendamento;

    @Enumerated(EnumType.STRING)
    private TurnoPreferencia turnoPreferencia;

    @PositiveOrZero
    @Column(precision = 10, scale = 2)
    private BigDecimal valorVisitaTecnica;

    @PositiveOrZero
    @Column(precision = 10, scale = 2)
    private BigDecimal valorMaoDeObra;

    @PositiveOrZero
    @Column(precision = 10, scale = 2)
    private BigDecimal taxaPlataforma;

    @Column(nullable = false, updatable = false)
    private LocalDateTime dataSolicitacao;

    @PrePersist
    void aoCriar() {
        this.dataSolicitacao = LocalDateTime.now();
    }


    public static Builder builder() {
        return new Builder();
    }

    /**
     * Padrão Builder: monta o orçamento campo a campo. Os campos obrigatórios (cliente, prestador,
     * categoria, conversa, descrição e endereço) são conferidos em {@link #build()}; os demais são opcionais.
     * Status inicial e data da solicitação continuam sendo definidos pela própria entidade.
     */
    public static class Builder {
        private Usuario cliente;
        private PerfilPrestador perfilPrestador;
        private Categoria categoria;
        private ChatConversa conversa;
        private String descricaoServico;
        private String enderecoTexto;
        private BigDecimal latitudeServico;
        private BigDecimal longitudeServico;
        private LocalDateTime dataAgendamento;
        private TurnoPreferencia turnoPreferencia;
        private BigDecimal valorVisitaTecnica;
        private BigDecimal valorMaoDeObra;
        private BigDecimal taxaPlataforma;

        private Builder() {
        }

        public Builder cliente(Usuario cliente) {
            this.cliente = cliente;
            return this;
        }

        public Builder perfilPrestador(PerfilPrestador perfilPrestador) {
            this.perfilPrestador = perfilPrestador;
            return this;
        }

        public Builder categoria(Categoria categoria) {
            this.categoria = categoria;
            return this;
        }

        public Builder conversa(ChatConversa conversa) {
            this.conversa = conversa;
            return this;
        }

        public Builder descricaoServico(String descricaoServico) {
            this.descricaoServico = descricaoServico;
            return this;
        }

        public Builder enderecoTexto(String enderecoTexto) {
            this.enderecoTexto = enderecoTexto;
            return this;
        }

        public Builder latitudeServico(BigDecimal latitudeServico) {
            this.latitudeServico = latitudeServico;
            return this;
        }

        public Builder longitudeServico(BigDecimal longitudeServico) {
            this.longitudeServico = longitudeServico;
            return this;
        }

        public Builder dataAgendamento(LocalDateTime dataAgendamento) {
            this.dataAgendamento = dataAgendamento;
            return this;
        }

        public Builder turnoPreferencia(TurnoPreferencia turnoPreferencia) {
            this.turnoPreferencia = turnoPreferencia;
            return this;
        }

        public Builder valorVisitaTecnica(BigDecimal valorVisitaTecnica) {
            this.valorVisitaTecnica = valorVisitaTecnica;
            return this;
        }

        public Builder valorMaoDeObra(BigDecimal valorMaoDeObra) {
            this.valorMaoDeObra = valorMaoDeObra;
            return this;
        }

        public Builder taxaPlataforma(BigDecimal taxaPlataforma) {
            this.taxaPlataforma = taxaPlataforma;
            return this;
        }

        public SolicitacaoOrcamento build() {
            List<String> faltando = new ArrayList<>();
            if (cliente == null) faltando.add("cliente");
            if (perfilPrestador == null) faltando.add("perfilPrestador");
            if (categoria == null) faltando.add("categoria");
            if (conversa == null) faltando.add("conversa");
            if (descricaoServico == null || descricaoServico.isBlank()) faltando.add("descricaoServico");
            if (enderecoTexto == null || enderecoTexto.isBlank()) faltando.add("enderecoTexto");
            if (!faltando.isEmpty()) {
                throw new IllegalStateException("Campos obrigatórios do orçamento não informados: " + faltando);
            }

            SolicitacaoOrcamento o = new SolicitacaoOrcamento();
            o.setCliente(cliente);
            o.setPerfilPrestador(perfilPrestador);
            o.setCategoria(categoria);
            o.setConversa(conversa);
            o.setDescricaoServico(descricaoServico);
            o.setEnderecoTexto(enderecoTexto);
            o.setLatitudeServico(latitudeServico);
            o.setLongitudeServico(longitudeServico);
            o.setDataAgendamento(dataAgendamento);
            o.setTurnoPreferencia(turnoPreferencia);
            o.setValorVisitaTecnica(valorVisitaTecnica);
            o.setValorMaoDeObra(valorMaoDeObra);
            o.setTaxaPlataforma(taxaPlataforma);
            return o;
        }
    }

    public BigDecimal getValorTotal() {
        return valorOuZero(valorVisitaTecnica)
                .add(valorOuZero(valorMaoDeObra))
                .add(valorOuZero(taxaPlataforma));
    }

    private BigDecimal valorOuZero(BigDecimal valor) {
        return valor == null ? BigDecimal.ZERO : valor;
    }
}