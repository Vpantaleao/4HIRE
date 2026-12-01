package br.com._hire.projeto_web.strategy;

import java.math.BigDecimal;

/**
 * Padrão Strategy: define como a taxa da plataforma é calculada a partir do valor do serviço
 * (visita técnica + mão de obra). Cada implementação é uma regra de cobrança intercambiável.
 */
public interface CalculoTaxaPlataforma {

    /** Devolve a taxa em reais, com 2 casas decimais. */
    BigDecimal calcular(BigDecimal valorServico);
}
