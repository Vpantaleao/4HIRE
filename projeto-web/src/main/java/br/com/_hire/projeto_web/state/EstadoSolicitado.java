package br.com._hire.projeto_web.state;

import br.com._hire.projeto_web.enums.StatusOrcamento;

final class EstadoSolicitado implements EstadoOrcamento {

    @Override
    public StatusOrcamento status() {
        return StatusOrcamento.SOLICITADO;
    }

    @Override
    public StatusOrcamento orcar() {
        return StatusOrcamento.ORCADO;
    }

    @Override
    public StatusOrcamento cancelar() {
        return StatusOrcamento.CANCELADO;
    }
}
