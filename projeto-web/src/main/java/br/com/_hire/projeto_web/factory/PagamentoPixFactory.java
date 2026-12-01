package br.com._hire.projeto_web.factory;

import br.com._hire.projeto_web.enums.MetodoPagamento;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

/** PIX: o código expira em 30 minutos (valor de exemplo, ajuste à regra real). */
@Component
public class PagamentoPixFactory extends PagamentoFactoryBase {

    @Override
    public MetodoPagamento metodo() {
        return MetodoPagamento.PIX;
    }

    @Override
    protected LocalDateTime vencimento(LocalDateTime agora) {
        return agora.plusMinutes(30);
    }
}
