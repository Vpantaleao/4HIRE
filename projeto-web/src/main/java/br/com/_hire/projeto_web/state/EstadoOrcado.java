package br.com._hire.projeto_web.state;

import br.com._hire.projeto_web.enums.StatusOrcamento;

final class EstadoOrcado implements EstadoOrcamento {

    @Override
    public StatusOrcamento status() {
        return StatusOrcamento.ORCADO;
    }

    @Override
    public StatusOrcamento aceitar() {
        return StatusOrcamento.ACEITO;
    }

    @Override
    public StatusOrcamento cancelar() {
        return StatusOrcamento.CANCELADO;
    }
}
