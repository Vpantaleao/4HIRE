package br.com._hire.projeto_web.composite;

import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/** Composto do Composite: categoria que agrupa subcategorias (folhas ou outros compostos). */
public final class CategoriaComposta implements CategoriaComponente {

    private final Integer id;
    private final String nome;
    private final String descricao;
    private final List<CategoriaComponente> filhos = new ArrayList<>();

    public CategoriaComposta(Integer id, String nome, String descricao) {
        this.id = id;
        this.nome = nome;
        this.descricao = descricao;
    }

    public void adicionar(CategoriaComponente filho) {
        filhos.add(filho);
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
        return Collections.unmodifiableList(filhos);
    }

    @Override
    public boolean ehFolha() {
        return false;
    }

    // delega para cada filho sem saber se ele é folha ou composto
    @Override
    public Set<Integer> idsDaSubarvore() {
        Set<Integer> ids = new LinkedHashSet<>();
        ids.add(id);
        for (CategoriaComponente filho : filhos) {
            ids.addAll(filho.idsDaSubarvore());
        }
        return ids;
    }
}
