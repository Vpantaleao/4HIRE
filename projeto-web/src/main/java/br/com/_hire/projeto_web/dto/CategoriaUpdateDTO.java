package br.com._hire.projeto_web.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CategoriaUpdateDTO(
        @NotBlank(message = "Informe o nome da categoria")
        @Size(max = 255, message = "O nome pode ter no máximo 255 caracteres") String nome,
        String descricao,
        Integer categoriaPaiId
) {
}
