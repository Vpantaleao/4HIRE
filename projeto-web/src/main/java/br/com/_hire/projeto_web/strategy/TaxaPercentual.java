package br.com._hire.projeto_web.strategy;

import java.math.BigDecimal;
import java.math.RoundingMode;

/** Operações de percentual compartilhadas pelas estratégias. */
final class TaxaPercentual {

    private static final BigDecimal CEM = BigDecimal.valueOf(100);

    private TaxaPercentual() {
    }

    static BigDecimal validar(BigDecimal percentual) {
        if (percentual == null || percentual.signum() < 0 || percentual.compareTo(CEM) > 0) {
            throw new IllegalArgumentException("O percentual deve estar entre 0 e 100: " + percentual);
        }
        return percentual;
    }

    static BigDecimal aplicar(BigDecimal valor, BigDecimal percentual) {
        if (valor == null || valor.signum() < 0) {
            throw new IllegalArgumentException("O valor do serviço não pode ser nulo nem negativo: " + valor);
        }
        return valor.multiply(percentual).divide(CEM, 2, RoundingMode.HALF_UP);
    }
}
