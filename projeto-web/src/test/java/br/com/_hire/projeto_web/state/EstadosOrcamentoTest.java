package br.com._hire.projeto_web.state;

import br.com._hire.projeto_web.enums.StatusOrcamento;
import br.com._hire.projeto_web.exception.ConflitoException;
import org.junit.jupiter.api.Test;

import java.util.EnumMap;
import java.util.EnumSet;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;

import static br.com._hire.projeto_web.enums.StatusOrcamento.*;
import static org.junit.jupiter.api.Assertions.*;

class EstadosOrcamentoTest {

    /** Mesma tabela que existia em SolicitacaoOrcamentoService.TRANSICOES. */
    private static final Map<StatusOrcamento, Set<StatusOrcamento>> PERMITIDAS = Map.of(
            SOLICITADO, EnumSet.of(ORCADO, CANCELADO),
            ORCADO, EnumSet.of(ACEITO, CANCELADO),
            ACEITO, EnumSet.of(AGENDADO, CANCELADO),
            AGENDADO, EnumSet.of(EM_ANDAMENTO, CANCELADO),
            EM_ANDAMENTO, EnumSet.of(CONCLUIDO, CANCELADO),
            CONCLUIDO, EnumSet.noneOf(StatusOrcamento.class),
            CANCELADO, EnumSet.noneOf(StatusOrcamento.class)
    );

    private static final Map<StatusOrcamento, Function<EstadoOrcamento, StatusOrcamento>> ACOES = acoes();

    private static Map<StatusOrcamento, Function<EstadoOrcamento, StatusOrcamento>> acoes() {
        Map<StatusOrcamento, Function<EstadoOrcamento, StatusOrcamento>> m = new EnumMap<>(StatusOrcamento.class);
        m.put(ORCADO, EstadoOrcamento::orcar);
        m.put(ACEITO, EstadoOrcamento::aceitar);
        m.put(AGENDADO, EstadoOrcamento::agendar);
        m.put(EM_ANDAMENTO, EstadoOrcamento::iniciar);
        m.put(CONCLUIDO, EstadoOrcamento::concluir);
        m.put(CANCELADO, EstadoOrcamento::cancelar);
        return m;
    }

    @Test
    void cadaStatusTemSeuEstado() {
        for (StatusOrcamento status : StatusOrcamento.values()) {
            assertEquals(status, EstadosOrcamento.de(status).status());
        }
    }

    @Test
    void transicoesPermitidasDevolvemODestino() {
        PERMITIDAS.forEach((origem, destinos) -> {
            EstadoOrcamento estado = EstadosOrcamento.de(origem);
            for (StatusOrcamento destino : destinos) {
                assertEquals(destino, ACOES.get(destino).apply(estado),
                        origem + " -> " + destino + " deveria ser permitida");
            }
        });
    }

    @Test
    void transicoesNaoPermitidasLancamConflito() {
        PERMITIDAS.forEach((origem, destinos) -> {
            EstadoOrcamento estado = EstadosOrcamento.de(origem);
            ACOES.forEach((destino, acao) -> {
                if (!destinos.contains(destino)) {
                    ConflitoException e = assertThrows(ConflitoException.class, () -> acao.apply(estado),
                            origem + " -> " + destino + " deveria ser inválida");
                    assertEquals("Transição inválida: " + origem + " -> " + destino, e.getMessage());
                }
            });
        });
    }
}
