package br.com._hire.projeto_web.dto;

import br.com._hire.projeto_web.enums.Perfil;

import java.util.UUID;

public record LoginResponseDTO(
        String token,
        UUID usuarioId,
        String nome,
        Perfil perfil
) {
}
