package br.com._hire.projeto_web.gateway;

import br.com._hire.projeto_web.entity.Pagamento;

/**
 * Porta para o provedor de pagamento (Mercado Pago, Stripe, PagSeguro...).
 * O sistema só registra a cobrança e pede estorno; quem diz se o pagamento foi
 * aprovado ou recusado é o próprio gateway, pelo webhook ({@code POST /webhooks/pagamentos}).
 * Trocar de provedor = criar outra implementação desta interface.
 */
public interface GatewayPagamento {

    /** Registra a cobrança no gateway e devolve o identificador da transação lá. */
    String registrar(Pagamento pagamento);

    /** Pede ao gateway a devolução do valor de um pagamento já pago. */
    void estornar(Pagamento pagamento);
}
