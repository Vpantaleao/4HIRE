package br.com._hire.projeto_web.dto;

import jakarta.validation.constraints.NotBlank;

public record MensagemCreateDTO(
        @NotBlank String conteudoTexto
) {
}