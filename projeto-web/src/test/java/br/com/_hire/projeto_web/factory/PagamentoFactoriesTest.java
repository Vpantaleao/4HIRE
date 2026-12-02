package br.com._hire.projeto_web.factory;

import br.com._hire.projeto_web.entity.Pagamento;
import br.com._hire.projeto_web.entity.SolicitacaoOrcamento;
import br.com._hire.projeto_web.enums.MetodoPagamento;
import br.com._hire.projeto_web.enums.StatusPagamento;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class PagamentoFactoriesTest {

    private static final LocalDateTime AGORA = LocalDateTime.of(2026, 12, 1, 10, 0);

    private final SolicitacaoOrcamento orcamento = new SolicitacaoOrcamento();
    private final BigDecimal valor = new BigDecimal("350.00");

    private PagamentoFactories fabricas() {
        return new PagamentoFactories(List.of(
                new PagamentoPixFactory() {
                    @Override protected LocalDateTime agora() { return AGORA; }
                },
                new PagamentoBoletoFactory() {
                    @Override protected LocalDateTime agora() { return AGORA; }
                },
                new PagamentoCartaoCreditoFactory(),
                new PagamentoCartaoDebitoFactory()));
    }

    @Test
    void cadaMetodoRecebeSuaFabrica() {
        PagamentoFactories fabricas = fabricas();
        for (MetodoPagamento metodo : MetodoPagamento.values()) {
            assertEquals(metodo, fabricas.para(metodo).metodo());
        }
    }

    @Test
    void pagamentoNasceComDadosComunsEPendente() {
        for (MetodoPagamento metodo : MetodoPagamento.values()) {
            Pagamento p = fabricas().para(metodo).criar(orcamento, valor);
            assertSame(orcamento, p.getOrcamento());
            assertEquals(metodo, p.getMetodo());
            assertEquals(valor, p.getValor());
            assertEquals(StatusPagamento.PENDENTE, p.getStatus());
        }
    }

    @Test
    void vencimentoDependeDoMetodo() {
        PagamentoFactories fabricas = fabricas();
        assertEquals(AGORA.plusMinutes(30), fabricas.para(MetodoPagamento.PIX).criar(orcamento, valor).getDataVencimento());
        assertEquals(AGORA.plusDays(3), fabricas.para(MetodoPagamento.BOLETO).criar(orcamento, valor).getDataVencimento());
        assertNull(fabricas.para(MetodoPagamento.CARTAO_CREDITO).criar(orcamento, valor).getDataVencimento());
        assertNull(fabricas.para(MetodoPagamento.CARTAO_DEBITO).criar(orcamento, valor).getDataVencimento());
    }

    @Test
    void falhaSeFaltarFabricaParaUmMetodo() {
        assertThrows(IllegalStateException.class, () -> new PagamentoFactories(List.of(
                new PagamentoPixFactory(), new PagamentoBoletoFactory(), new PagamentoCartaoCreditoFactory())));
    }

    @Test
    void falhaSeHouverDuasFabricasParaOMesmoMetodo() {
        assertThrows(IllegalStateException.class, () -> new PagamentoFactories(List.of(
                new PagamentoPixFactory(), new PagamentoPixFactory(), new PagamentoBoletoFactory(),
                new PagamentoCartaoCreditoFactory(), new PagamentoCartaoDebitoFactory())));
    }
}
