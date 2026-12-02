package br.com._hire.projeto_web.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;
import java.util.UUID;

public record PrestadorCategoriaCreateDTO(
        @NotNull(message = "Informe o prestador") UUID perfilPrestadorId,
        @NotNull(message = "Informe a categoria") Integer categoriaId,
        @NotNull(message = "Informe o preço base")
        @PositiveOrZero(message = "O preço base não pode ser negativo") BigDecimal precoBaseCategoria
) {
}
