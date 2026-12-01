package br.com._hire.projeto_web.state;

import br.com._hire.projeto_web.enums.StatusOrcamento;

final class EstadoAceito implements EstadoOrcamento {

    @Override
    public StatusOrcamento status() {
        return StatusOrcamento.ACEITO;
    }

    @Override
    public StatusOrcamento agendar() {
        return StatusOrcamento.AGENDADO;
    }

    @Override
    public StatusOrcamento cancelar() {
        return StatusOrcamento.CANCELADO;
    }
}
