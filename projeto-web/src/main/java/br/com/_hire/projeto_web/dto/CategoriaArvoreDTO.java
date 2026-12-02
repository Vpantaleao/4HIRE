package br.com._hire.projeto_web.dto;

import br.com._hire.projeto_web.composite.CategoriaComponente;

import java.util.List;

public record CategoriaArvoreDTO(
        Integer id,
        String nome,
        String descricao,
        boolean folha,
        List<CategoriaArvoreDTO> subcategorias
) {
    public static CategoriaArvoreDTO de(CategoriaComponente no) {
        return new CategoriaArvoreDTO(
                no.getId(),
                no.getNome(),
                no.getDescricao(),
                no.ehFolha(),
                no.getFilhos().stream().map(CategoriaArvoreDTO::de).toList());
    }
}
