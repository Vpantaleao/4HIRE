package br.com._hire.projeto_web.factory;

import br.com._hire.projeto_web.entity.Pagamento;
import br.com._hire.projeto_web.entity.SolicitacaoOrcamento;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** Monta o que é comum a todos os pagamentos; cada método define só o que muda (o vencimento). */
abstract class PagamentoFactoryBase implements PagamentoFactory {

    @Override
    public final Pagamento criar(SolicitacaoOrcamento orcamento, BigDecimal valor) {
        Pagamento pagamento = new Pagamento();
        pagamento.setOrcamento(orcamento);
        pagamento.setMetodo(metodo());
        pagamento.setValor(valor);
        pagamento.setDataVencimento(vencimento(agora()));
        return pagamento;
    }

    /** Prazo para pagar a partir de {@code agora}; {@code null} quando o método não tem prazo. */
    protected abstract LocalDateTime vencimento(LocalDateTime agora);

    protected LocalDateTime agora() {
        return LocalDateTime.now();
    }
}
