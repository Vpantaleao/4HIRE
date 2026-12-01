package br.com._hire.projeto_web.state;

import br.com._hire.projeto_web.enums.StatusOrcamento;

final class EstadoCancelado implements EstadoOrcamento {

    @Override
    public StatusOrcamento status() {
        return StatusOrcamento.CANCELADO;
    }
}
