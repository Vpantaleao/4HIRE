package br.com._hire.projeto_web.dto;

import jakarta.validation.constraints.NotNull;

public record PerfilPrestadorVerificacaoDTO(
        @NotNull(message = "Informe se os antecedentes foram verificados") Boolean verificadoAntecedentes,
        @NotNull(message = "Informe se a parte técnica foi verificada") Boolean verificadoTecnico
) {
}
