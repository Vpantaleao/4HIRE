package br.com._hire.projeto_web.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public record OrcamentoValoresDTO(
        @NotNull @PositiveOrZero BigDecimal valorVisitaTecnica,
        @NotNull @PositiveOrZero BigDecimal valorMaoDeObra
) {
}