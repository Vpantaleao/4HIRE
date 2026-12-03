package br.com._hire.projeto_web.gateway;

import br.com._hire.projeto_web.entity.Pagamento;
import br.com._hire.projeto_web.enums.MetodoPagamento;
import br.com._hire.projeto_web.service.RetornoGatewayService;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

class GatewayPagamentoSimuladoTest {

    @Test
    void boletoFicaPendenteEOsDemaisAprovamSozinhos() {
        assertFalse(GatewayPagamentoSimulado.aprovaSozinho(MetodoPagamento.BOLETO));
        assertTrue(GatewayPagamentoSimulado.aprovaSozinho(MetodoPagamento.PIX));
        assertTrue(GatewayPagamentoSimulado.aprovaSozinho(MetodoPagamento.CARTAO_CREDITO));
        assertTrue(GatewayPagamentoSimulado.aprovaSozinho(MetodoPagamento.CARTAO_DEBITO));
    }

    @Test
    void pixEAprovadoDepoisDoAtraso() {
        RetornoGatewayService retorno = mock(RetornoGatewayService.class);
        GatewayPagamentoSimulado gateway = new GatewayPagamentoSimulado(retorno, true, 0);
        Pagamento pix = new Pagamento();
        pix.setMetodo(MetodoPagamento.PIX);

        String transacao = gateway.registrar(pix);

        assertTrue(transacao.startsWith("SIM-"));
        verify(retorno, timeout(2000)).processar(transacao, StatusRetornoGateway.APROVADO);
        gateway.encerrar();
    }

    @Test
    void boletoNaoEAprovadoSozinho() throws InterruptedException {
        RetornoGatewayService retorno = mock(RetornoGatewayService.class);
        GatewayPagamentoSimulado gateway = new GatewayPagamentoSimulado(retorno, true, 0);
        Pagamento boleto = new Pagamento();
        boleto.setMetodo(MetodoPagamento.BOLETO);

        gateway.registrar(boleto);

        Thread.sleep(300);
        verify(retorno, never()).processar(anyString(), any());
        gateway.encerrar();
    }
}
