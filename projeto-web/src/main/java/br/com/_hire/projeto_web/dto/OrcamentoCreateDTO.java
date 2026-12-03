package br.com._hire.projeto_web.dto;

import br.com._hire.projeto_web.enums.TurnoPreferencia;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record OrcamentoCreateDTO(
        @NotNull(message = "O prestador é obrigatório") UUID perfilPrestadorId,
        @NotNull(message = "A categoria é obrigatória") Integer categoriaId,
        @NotNull(message = "A conversa é obrigatória") UUID conversaId,
        @NotBlank(message = "A descrição do serviço é obrigatória") String descricaoServico,
        @NotBlank(message = "O endereço do serviço é obrigatório") String enderecoTexto,
        BigDecimal latitudeServico,
        BigDecimal longitudeServico,
        LocalDateTime dataAgendamento,
        TurnoPreferencia turnoPreferencia
) {
}