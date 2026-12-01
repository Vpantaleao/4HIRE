package br.com._hire.projeto_web.factory;

import br.com._hire.projeto_web.entity.Pagamento;
import br.com._hire.projeto_web.entity.SolicitacaoOrcamento;
import br.com._hire.projeto_web.enums.MetodoPagamento;

import java.math.BigDecimal;

/**
 * Padrão Factory Method: cada método de pagamento tem sua própria fábrica,
 * responsável por montar o {@link Pagamento} com as regras daquele método.
 */
public interface PagamentoFactory {

    /** Método de pagamento que esta fábrica sabe criar. */
    MetodoPagamento metodo();

    Pagamento criar(SolicitacaoOrcamento orcamento, BigDecimal valor);
}
