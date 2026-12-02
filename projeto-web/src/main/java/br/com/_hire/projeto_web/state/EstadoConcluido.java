package br.com._hire.projeto_web.state;

import br.com._hire.projeto_web.enums.StatusOrcamento;

final class EstadoConcluido implements EstadoOrcamento {

    @Override
    public StatusOrcamento status() {
        return StatusOrcamento.CONCLUIDO;
    }
}
