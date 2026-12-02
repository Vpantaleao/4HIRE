package br.com._hire.projeto_web.event;

import br.com._hire.projeto_web.enums.StatusOrcamento;

import java.util.UUID;

public record OrcamentoStatusAlterado(
    UUID orcamentoId,
    UUID conversaId,
    StatusOrcamento statusAnterior,
    StatusOrcamento statusNovo,
    UUID alteradoPorId
) {}