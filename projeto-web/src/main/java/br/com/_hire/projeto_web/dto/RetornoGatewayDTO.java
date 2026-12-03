package br.com._hire.projeto_web.dto;

import br.com._hire.projeto_web.gateway.StatusRetornoGateway;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/** Corpo do webhook que o gateway envia quando o pagamento é aprovado ou recusado. */
public record RetornoGatewayDTO(
        @NotBlank String transacaoId,
        @NotNull StatusRetornoGateway status
) {
}
