package br.com._hire.projeto_web.state;

import br.com._hire.projeto_web.enums.StatusOrcamento;

/**
 * Resolve o {@link EstadoOrcamento} correspondente a um {@link StatusOrcamento}.
 * Os estados não guardam dados, então uma única instância de cada serve para todos os orçamentos.
 * O switch sem default faz o compilador exigir um estado para cada novo status criado no enum.
 */
public final class EstadosOrcamento {

    private static final EstadoOrcamento SOLICITADO = new EstadoSolicitado();
    private static final EstadoOrcamento ORCADO = new EstadoOrcado();
    private static final EstadoOrcamento ACEITO = new EstadoAceito();
    private static final EstadoOrcamento AGENDADO = new EstadoAgendado();
    private static final EstadoOrcamento EM_ANDAMENTO = new EstadoEmAndamento();
    private static final EstadoOrcamento CONCLUIDO = new EstadoConcluido();
    private static final EstadoOrcamento CANCELADO = new EstadoCancelado();

    private EstadosOrcamento() {
    }

    public static EstadoOrcamento de(StatusOrcamento status) {
        return switch (status) {
            case SOLICITADO -> SOLICITADO;
            case ORCADO -> ORCADO;
            case ACEITO -> ACEITO;
            case AGENDADO -> AGENDADO;
            case EM_ANDAMENTO -> EM_ANDAMENTO;
            case CONCLUIDO -> CONCLUIDO;
            case CANCELADO -> CANCELADO;
        };
    }
}
