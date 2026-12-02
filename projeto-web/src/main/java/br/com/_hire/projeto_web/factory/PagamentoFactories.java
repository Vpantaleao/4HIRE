package br.com._hire.projeto_web.factory;

import br.com._hire.projeto_web.enums.MetodoPagamento;
import org.springframework.stereotype.Component;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

/**
 * Escolhe a fábrica certa para cada {@link MetodoPagamento}.
 * Falha na inicialização se algum método do enum ficar sem fábrica (ou tiver duas),
 * então um novo método de pagamento não passa despercebido.
 */
@Component
public class PagamentoFactories {

    private final Map<MetodoPagamento, PagamentoFactory> porMetodo = new EnumMap<>(MetodoPagamento.class);

    public PagamentoFactories(List<PagamentoFactory> fabricas) {
        for (PagamentoFactory fabrica : fabricas) {
            if (porMetodo.put(fabrica.metodo(), fabrica) != null) {
                throw new IllegalStateException("Mais de uma fábrica para o método " + fabrica.metodo());
            }
        }
        for (MetodoPagamento metodo : MetodoPagamento.values()) {
            if (!porMetodo.containsKey(metodo)) {
                throw new IllegalStateException("Nenhuma fábrica de pagamento para o método " + metodo);
            }
        }
    }

    public PagamentoFactory para(MetodoPagamento metodo) {
        return porMetodo.get(metodo);
    }
}
