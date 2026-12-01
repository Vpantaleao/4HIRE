package br.com._hire.projeto_web.state;

import br.com._hire.projeto_web.enums.StatusOrcamento;

final class EstadoEmAndamento implements EstadoOrcamento {

    @Override
    public StatusOrcamento status() {
        return StatusOrcamento.EM_ANDAMENTO;
    }

    @Override
    public StatusOrcamento concluir() {
        return StatusOrcamento.CONCLUIDO;
    }

    @Override
    public StatusOrcamento cancelar() {
        return StatusOrcamento.CANCELADO;
    }
}
