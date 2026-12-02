package br.com._hire.projeto_web.config;

import br.com._hire.projeto_web.strategy.CalculoTaxaPlataforma;
import br.com._hire.projeto_web.strategy.TaxaPercentualFixa;
import br.com._hire.projeto_web.strategy.TaxaPorFaixaDeValor;
import br.com._hire.projeto_web.strategy.TaxaPorFaixaDeValor.Faixa;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.util.List;

/**
 * Escolhe a estratégia de cálculo da taxa da plataforma.
 * Para trocar a regra basta mudar {@code hire.taxa.estrategia} no application.properties
 * ({@code percentual} ou {@code faixa}); o service não precisa ser alterado.
 * Os percentuais e limites abaixo são valores de exemplo e devem ser ajustados à regra de negócio real.
 */
@Configuration
public class TaxaPlataformaConfig {

    @Bean
    public CalculoTaxaPlataforma calculoTaxaPlataforma(
            @Value("${hire.taxa.estrategia:percentual}") String estrategia,
            @Value("${hire.taxa.percentual:10}") BigDecimal percentual) {
        return switch (estrategia) {
            case "percentual" -> new TaxaPercentualFixa(percentual);
            case "faixa" -> new TaxaPorFaixaDeValor(List.of(
                    new Faixa(new BigDecimal("200"), new BigDecimal("15")),
                    new Faixa(new BigDecimal("1000"), new BigDecimal("10")),
                    new Faixa(null, new BigDecimal("7"))));
            default -> throw new IllegalArgumentException(
                    "hire.taxa.estrategia inválida: '" + estrategia + "' (use 'percentual' ou 'faixa')");
        };
    }
}
