package br.com._hire.projeto_web.composite;

import java.util.List;
import java.util.Set;

/** Folha do Composite: categoria sem subcategorias. */
public final class CategoriaFolha implements CategoriaComponente {

    private final Integer id;
    private final String nome;
    private final String descricao;

    public CategoriaFolha(Integer id, String nome, String descricao) {
        this.id = id;
        this.nome = nome;
        this.descricao = descricao;
    }

    @Override
    public Integer getId() {
        return id;
    }

    @Override
    public String getNome() {
        return nome;
    }

    @Override
    public String getDescricao() {
        return descricao;
    }

    @Override
    public List<CategoriaComponente> getFilhos() {
        return List.of();
    }

    @Override
    public boolean ehFolha() {
        return true;
    }

    @Override
    public Set<Integer> idsDaSubarvore() {
        return Set.of(id);
    }
}
