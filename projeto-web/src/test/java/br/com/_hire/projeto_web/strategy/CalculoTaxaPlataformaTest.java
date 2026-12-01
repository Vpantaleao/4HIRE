package br.com._hire.projeto_web.strategy;

import br.com._hire.projeto_web.strategy.TaxaPorFaixaDeValor.Faixa;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class CalculoTaxaPlataformaTest {

    private static BigDecimal bd(String v) {
        return new BigDecimal(v);
    }

    private final CalculoTaxaPlataforma faixas = new TaxaPorFaixaDeValor(List.of(
            new Faixa(bd("200"), bd("15")),
            new Faixa(bd("1000"), bd("10")),
            new Faixa(null, bd("7"))));

    @Test
    void percentualFixoAplicaOMesmoPercentualEmQualquerValor() {
        CalculoTaxaPlataforma taxa = new TaxaPercentualFixa(bd("10"));
        assertEquals(bd("25.00"), taxa.calcular(bd("250")));
        assertEquals(bd("0.33"), taxa.calcular(bd("3.33")));   // 0,333 arredonda para 0,33
        assertEquals(bd("0.00"), taxa.calcular(BigDecimal.ZERO));
    }

    @Test
    void percentualFixoArredondaMeioParaCima() {
        assertEquals(bd("0.01"), new TaxaPercentualFixa(bd("10")).calcular(bd("0.05"))); // 0,005 -> 0,01
    }

    @Test
    void faixaUsaOPercentualDaFaixaDoValor() {
        assertEquals(bd("15.00"), faixas.calcular(bd("100")));    // até 200 -> 15%
        assertEquals(bd("30.00"), faixas.calcular(bd("200")));    // limite é inclusivo
        assertEquals(bd("20.10"), faixas.calcular(bd("200.99")));  // logo acima de 200 -> 10%
        assertEquals(bd("100.00"), faixas.calcular(bd("1000")));  // até 1000 -> 10%
        assertEquals(bd("140.00"), faixas.calcular(bd("2000")));  // acima -> 7%
    }

    @Test
    void estrategiasSaoSubstituiveisPeloMesmoContrato() {
        BigDecimal valor = bd("500");
        assertEquals(bd("50.00"), new TaxaPercentualFixa(bd("10")).calcular(valor));
        assertEquals(bd("50.00"), faixas.calcular(valor));
        assertEquals(bd("35.00"), new TaxaPercentualFixa(bd("7")).calcular(valor));
    }

    @Test
    void rejeitaConfiguracaoInvalida() {
        assertThrows(IllegalArgumentException.class, () -> new TaxaPercentualFixa(bd("-1")));
        assertThrows(IllegalArgumentException.class, () -> new TaxaPercentualFixa(bd("100.01")));
        assertThrows(IllegalArgumentException.class, () -> new TaxaPorFaixaDeValor(List.of()));
        // última faixa com limite
        assertThrows(IllegalArgumentException.class,
                () -> new TaxaPorFaixaDeValor(List.of(new Faixa(bd("200"), bd("10")))));
        // faixa sem limite no meio
        assertThrows(IllegalArgumentException.class, () -> new TaxaPorFaixaDeValor(List.of(
                new Faixa(null, bd("10")), new Faixa(null, bd("5")))));
        // fora de ordem
        assertThrows(IllegalArgumentException.class, () -> new TaxaPorFaixaDeValor(List.of(
                new Faixa(bd("500"), bd("10")), new Faixa(bd("200"), bd("8")), new Faixa(null, bd("5")))));
    }

    @Test
    void rejeitaValorNegativoOuNulo() {
        CalculoTaxaPlataforma taxa = new TaxaPercentualFixa(bd("10"));
        assertThrows(IllegalArgumentException.class, () -> taxa.calcular(bd("-1")));
        assertThrows(IllegalArgumentException.class, () -> taxa.calcular(null));
    }
}
