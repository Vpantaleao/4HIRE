package br.com._hire.projeto_web.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

/**
 * Item do resultado da busca de prestadores.
 *
 * @param mediaAvaliacao média das notas com 1 casa decimal (0.0 quando não há avaliações)
 * @param precoBase      menor preço base entre as categorias consideradas na busca (null se não houver)
 */
public record PrestadorBuscaDTO(
        UUID id,
        UUID usuarioId,
        String usuarioNome,
        String biografia,
        Boolean ativo,
        Boolean verificadoAntecedentes,
        Boolean verificadoTecnico,
        Integer raioAtendimentoKm,
        double mediaAvaliacao,
        long totalAvaliacoes,
        BigDecimal precoBase,
        List<PrestadorCategoriaResponseDTO> categorias
) {
}
