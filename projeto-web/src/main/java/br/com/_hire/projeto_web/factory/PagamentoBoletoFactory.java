package br.com._hire.projeto_web.factory;

import br.com._hire.projeto_web.enums.MetodoPagamento;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

/** Boleto: vence em 3 dias (valor de exemplo, ajuste à regra real). */
@Component
public class PagamentoBoletoFactory extends PagamentoFactoryBase {

    @Override
    public MetodoPagamento metodo() {
        return MetodoPagamento.BOLETO;
    }

    @Override
    protected LocalDateTime vencimento(LocalDateTime agora) {
        return agora.plusDays(3);
    }
}
