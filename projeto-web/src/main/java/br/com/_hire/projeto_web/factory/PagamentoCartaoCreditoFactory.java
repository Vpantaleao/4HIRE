package br.com._hire.projeto_web.factory;

import br.com._hire.projeto_web.enums.MetodoPagamento;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

/** Cartão de crédito: a autorização é imediata, não há vencimento. */
@Component
public class PagamentoCartaoCreditoFactory extends PagamentoFactoryBase {

    @Override
    public MetodoPagamento metodo() {
        return MetodoPagamento.CARTAO_CREDITO;
    }

    @Override
    protected LocalDateTime vencimento(LocalDateTime agora) {
        return null;
    }
}
