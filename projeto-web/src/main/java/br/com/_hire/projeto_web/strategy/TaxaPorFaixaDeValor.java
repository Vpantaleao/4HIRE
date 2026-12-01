package br.com._hire.projeto_web.strategy;

import java.math.BigDecimal;
import java.util.List;

/**
 * Cobra um percentual que depende da faixa em que o valor do serviço se encaixa.
 * As faixas devem estar em ordem crescente e a última não tem limite superior.
 */
public class TaxaPorFaixaDeValor implements CalculoTaxaPlataforma {

    /** @param ate limite superior inclusivo da faixa; {@code null} na última (sem limite) */
    public record Faixa(BigDecimal ate, BigDecimal percentual) {
    }

    private final List<Faixa> faixas;

    public TaxaPorFaixaDeValor(List<Faixa> faixas) {
        if (faixas == null || faixas.isEmpty()) {
            throw new IllegalArgumentException("Informe ao menos uma faixa");
        }
        BigDecimal limiteAnterior = null;
        for (int i = 0; i < faixas.size(); i++) {
            Faixa faixa = faixas.get(i);
            TaxaPercentual.validar(faixa.percentual());
            boolean ultima = i == faixas.size() - 1;
            if (ultima != (faixa.ate() == null)) {
                throw new IllegalArgumentException("Somente a última faixa pode (e deve) ficar sem limite superior");
            }
            if (faixa.ate() != null && limiteAnterior != null && faixa.ate().compareTo(limiteAnterior) <= 0) {
                throw new IllegalArgumentException("As faixas devem estar em ordem crescente");
            }
            limiteAnterior = faixa.ate();
        }
        this.faixas = List.copyOf(faixas);
    }

    @Override
    public BigDecimal calcular(BigDecimal valorServico) {
        for (Faixa faixa : faixas) {
            if (faixa.ate() == null || valorServico.compareTo(faixa.ate()) <= 0) {
                return TaxaPercentual.aplicar(valorServico, faixa.percentual());
            }
        }
        throw new IllegalStateException("Nenhuma faixa aplicável"); // inalcançável: a última não tem limite
    }
}
