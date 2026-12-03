package br.com._hire.projeto_web.dto;

import br.com._hire.projeto_web.enums.TurnoPreferencia;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record OrcamentoAgendamentoDTO(
        @NotNull(message = "A data de agendamento é obrigatória")
        @Future(message = "A data de agendamento deve ser no futuro") LocalDateTime dataAgendamento,
        TurnoPreferencia turnoPreferencia
) {
}