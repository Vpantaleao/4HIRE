package br.com._hire.projeto_web.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record AvaliacaoCreateDTO(
        @NotNull(message = "Informe o orçamento avaliado") UUID orcamentoId,
        @NotNull(message = "Informe a nota")
        @Min(value = 1, message = "A nota deve ser de 1 a 5")
        @Max(value = 5, message = "A nota deve ser de 1 a 5") Integer nota,
        @Size(max = 2000, message = "O comentário pode ter no máximo 2000 caracteres") String comentario
) {
}
