package br.com._hire.projeto_web.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.util.UUID;

public record PerfilPrestadorCreateDTO(
        @NotNull(message = "Informe o usuário do prestador") UUID usuarioId,
        String biografia,
        @NotNull(message = "Informe o raio de atendimento")
        @Positive(message = "O raio de atendimento deve ser maior que zero") Integer raioAtendimentoKm,
        @DecimalMin(value = "-90.0", message = "A latitude deve estar entre -90 e 90")
        @DecimalMax(value = "90.0", message = "A latitude deve estar entre -90 e 90") BigDecimal latitudeBase,
        @DecimalMin(value = "-180.0", message = "A longitude deve estar entre -180 e 180")
        @DecimalMax(value = "180.0", message = "A longitude deve estar entre -180 e 180") BigDecimal longitudeBase
) {
    @AssertTrue(message = "latitudeBase e longitudeBase devem ser informadas juntas")
    public boolean isCoordenadasConsistentes() {
        return (latitudeBase == null) == (longitudeBase == null);
    }
}
