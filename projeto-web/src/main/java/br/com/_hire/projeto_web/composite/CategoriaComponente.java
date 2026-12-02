package br.com._hire.projeto_web.composite;

import java.util.List;
import java.util.Set;

/**
 * Padrão Composite: representa um nó da árvore de categorias.
 * Uma categoria pode ser uma folha (sem subcategorias, ex.: "Eletricista") ou um composto
 * (com subcategorias, ex.: "Reparos domésticos"). Quem usa a árvore trata os dois do mesmo jeito,
 * sem precisar perguntar qual é o tipo de cada nó.
 */
public interface CategoriaComponente {

    Integer getId();

    String getNome();

    String getDescricao();

    /** Subcategorias diretas. Uma folha devolve lista vazia. */
    List<CategoriaComponente> getFilhos();

    boolean ehFolha();

    /**
     * Operação uniforme do Composite: o id deste nó e de todos os nós abaixo dele.
     * Na folha é só o próprio id; no composto, a união recursiva com os filhos.
     */
    Set<Integer> idsDaSubarvore();
}
