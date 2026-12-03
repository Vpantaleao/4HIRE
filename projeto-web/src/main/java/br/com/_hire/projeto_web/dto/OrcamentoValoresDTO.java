package br.com._hire.projeto_web.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public record OrcamentoValoresDTO(
        @NotNull(message = "O valor da visita técnica é obrigatório")
        @PositiveOrZero(message = "O valor da visita técnica não pode ser negativo") BigDecimal valorVisitaTecnica,
        @NotNull(message = "O valor da mão de obra é obrigatório")
        @PositiveOrZero(message = "O valor da mão de obra não pode ser negativo") BigDecimal valorMaoDeObra
) {
}