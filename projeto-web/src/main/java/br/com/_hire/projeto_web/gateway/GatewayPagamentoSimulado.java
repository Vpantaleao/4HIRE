package br.com._hire.projeto_web.gateway;

import br.com._hire.projeto_web.entity.Pagamento;
import br.com._hire.projeto_web.enums.MetodoPagamento;
import br.com._hire.projeto_web.service.RetornoGatewayService;
import jakarta.annotation.PreDestroy;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.util.UUID;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

/**
 * Gateway de mentira para desenvolvimento e apresentação.
 * PIX e cartões são aprovados sozinhos alguns segundos depois de criados, como se o
 * gateway tivesse chamado o webhook. Boleto fica PENDENTE (no mundo real só compensa
 * depois de pago no banco); para ele, ou para simular uma recusa, chame o webhook
 * na mão (requests do Bruno).
 */
@Slf4j
@Component
public class GatewayPagamentoSimulado implements GatewayPagamento {

    private final RetornoGatewayService retornoGateway;
    private final boolean aprovarAutomaticamente;
    private final long atrasoSegundos;
    private final ScheduledExecutorService agendador = Executors.newSingleThreadScheduledExecutor(r -> {
        Thread t = new Thread(r, "gateway-simulado");
        t.setDaemon(true);
        return t;
    });

    public GatewayPagamentoSimulado(
            RetornoGatewayService retornoGateway,
            @Value("${hire.gateway.simulado.aprovar-automaticamente:true}") boolean aprovarAutomaticamente,
            @Value("${hire.gateway.simulado.atraso-segundos:5}") long atrasoSegundos) {
        this.retornoGateway = retornoGateway;
        this.aprovarAutomaticamente = aprovarAutomaticamente;
        this.atrasoSegundos = atrasoSegundos;
    }

    @Override
    public String registrar(Pagamento pagamento) {
        String transacaoId = "SIM-" + UUID.randomUUID();
        if (aprovarAutomaticamente && aprovaSozinho(pagamento.getMetodo())) {
            // só agenda depois do commit: o retorno não pode chegar antes do pagamento existir no banco
            depoisDoCommit(() -> agendador.schedule(
                    () -> aprovar(transacaoId), atrasoSegundos, TimeUnit.SECONDS));
        }
        return transacaoId;
    }

    @Override
    public void estornar(Pagamento pagamento) {
        log.info("[gateway simulado] estorno da transação {} solicitado", pagamento.getTransacaoGateway());
    }

    static boolean aprovaSozinho(MetodoPagamento metodo) {
        return metodo != MetodoPagamento.BOLETO;
    }

    private void aprovar(String transacaoId) {
        try {
            retornoGateway.processar(transacaoId, StatusRetornoGateway.APROVADO);
            log.info("[gateway simulado] transação {} aprovada", transacaoId);
        } catch (RuntimeException e) {
            log.warn("[gateway simulado] retorno da transação {} não aplicado: {}", transacaoId, e.getMessage());
        }
    }

    private static void depoisDoCommit(Runnable acao) {
        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            acao.run();
            return;
        }
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                acao.run();
            }
        });
    }

    @PreDestroy
    void encerrar() {
        agendador.shutdownNow();
    }
}
