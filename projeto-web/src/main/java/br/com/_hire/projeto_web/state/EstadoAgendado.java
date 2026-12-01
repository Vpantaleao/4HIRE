package br.com._hire.projeto_web.state;

import br.com._hire.projeto_web.enums.StatusOrcamento;

final class EstadoAgendado implements EstadoOrcamento {

    @Override
    public StatusOrcamento status() {
        return StatusOrcamento.AGENDADO;
    }

    @Override
    public StatusOrcamento iniciar() {
        return StatusOrcamento.EM_ANDAMENTO;
    }

    @Override
    public StatusOrcamento cancelar() {
        return StatusOrcamento.CANCELADO;
    }
}
