package br.com._hire.projeto_web.state;

import br.com._hire.projeto_web.enums.StatusOrcamento;
import br.com._hire.projeto_web.exception.ConflitoException;

/**
 * Padrão State: cada status do orçamento é um estado que sabe quais ações aceita.
 * Por padrão toda ação é inválida; cada estado concreto sobrescreve apenas as que permite
 * e devolve o status de destino.
 */
public interface EstadoOrcamento {

    StatusOrcamento status();

    default StatusOrcamento orcar() {
        throw transicaoInvalida(StatusOrcamento.ORCADO);
    }

    default StatusOrcamento aceitar() {
        throw transicaoInvalida(StatusOrcamento.ACEITO);
    }

    default StatusOrcamento agendar() {
        throw transicaoInvalida(StatusOrcamento.AGENDADO);
    }

    default StatusOrcamento iniciar() {
        throw transicaoInvalida(StatusOrcamento.EM_ANDAMENTO);
    }

    default StatusOrcamento concluir() {
        throw transicaoInvalida(StatusOrcamento.CONCLUIDO);
    }

    default StatusOrcamento cancelar() {
        throw transicaoInvalida(StatusOrcamento.CANCELADO);
    }

    private ConflitoException transicaoInvalida(StatusOrcamento destino) {
        return new ConflitoException("Transição inválida: " + status() + " -> " + destino);
    }
}
