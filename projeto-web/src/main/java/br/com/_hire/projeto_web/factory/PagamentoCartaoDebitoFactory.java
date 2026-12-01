package br.com._hire.projeto_web.factory;

import br.com._hire.projeto_web.enums.MetodoPagamento;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

/** Cartão de débito: a autorização é imediata, não há vencimento. */
@Component
public class PagamentoCartaoDebitoFactory extends PagamentoFactoryBase {

    @Override
    public MetodoPagamento metodo() {
        return MetodoPagamento.CARTAO_DEBITO;
    }

    @Override
    protected LocalDateTime vencimento(LocalDateTime agora) {
        return null;
    }
}
