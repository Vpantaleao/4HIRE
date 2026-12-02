package br.com._hire.projeto_web.dto;

import br.com._hire.projeto_web.enums.Perfil;

public record LoginResponseDTO(
        String token,
        String nome,
        Perfil perfil
) {
}
