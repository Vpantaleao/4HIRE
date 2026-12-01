package br.com._hire.projeto_web.strategy;

import java.math.BigDecimal;

/** Cobra sempre o mesmo percentual sobre o valor do serviço. */
public class TaxaPercentualFixa implements CalculoTaxaPlataforma {

    private final BigDecimal percentual;

    /** @param percentual valor entre 0 e 100 (ex.: 10 = 10%) */
    public TaxaPercentualFixa(BigDecimal percentual) {
        this.percentual = TaxaPercentual.validar(percentual);
    }

    @Override
    public BigDecimal calcular(BigDecimal valorServico) {
        return TaxaPercentual.aplicar(valorServico, percentual);
    }
}
