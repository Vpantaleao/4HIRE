package br.com._hire.projeto_web.composite;

import br.com._hire.projeto_web.entity.Categoria;

import java.text.Collator;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Monta a árvore do Composite a partir da lista plana de categorias do banco
 * (cada uma aponta para a sua {@code categoriaPai}). Quem tem subcategorias vira
 * {@link CategoriaComposta}; quem não tem vira {@link CategoriaFolha}.
 */
public final class ArvoreCategorias {

    // Collator pt-BR: "Água" fica junto do "A", e não depois do "Z"
    private static final Comparator<Categoria> POR_NOME =
            Comparator.comparing(Categoria::getNome, Collator.getInstance(Locale.of("pt", "BR")));

    private final List<CategoriaComponente> raizes;
    private final Map<Integer, CategoriaComponente> porId;

    private ArvoreCategorias(List<CategoriaComponente> raizes, Map<Integer, CategoriaComponente> porId) {
        this.raizes = List.copyOf(raizes);
        this.porId = Map.copyOf(porId);
    }

    public static ArvoreCategorias montar(List<Categoria> categorias) {
        Set<Integer> ids = categorias.stream().map(Categoria::getId).collect(Collectors.toSet());

        // agrupa os filhos pelo id do pai; quem não tem pai (ou cujo pai não veio na lista) é raiz
        Map<Integer, List<Categoria>> filhosPorPai = new HashMap<>();
        List<Categoria> raizes = new ArrayList<>();
        for (Categoria c : categorias) {
            Integer paiId = c.getCategoriaPai() == null ? null : c.getCategoriaPai().getId();
            if (paiId == null || !ids.contains(paiId)) {
                raizes.add(c);
            } else {
                filhosPorPai.computeIfAbsent(paiId, k -> new ArrayList<>()).add(c);
            }
        }

        Map<Integer, CategoriaComponente> porId = new HashMap<>();
        List<CategoriaComponente> nosRaiz = raizes.stream()
                .sorted(POR_NOME)
                .map(c -> criarNo(c, filhosPorPai, porId))
                .toList();
        return new ArvoreCategorias(nosRaiz, porId);
    }

    private static CategoriaComponente criarNo(Categoria categoria,
                                               Map<Integer, List<Categoria>> filhosPorPai,
                                               Map<Integer, CategoriaComponente> porId) {
        List<Categoria> filhos = filhosPorPai.getOrDefault(categoria.getId(), List.of());

        CategoriaComponente no;
        if (filhos.isEmpty()) {
            no = new CategoriaFolha(categoria.getId(), categoria.getNome(), categoria.getDescricao());
        } else {
            CategoriaComposta composta =
                    new CategoriaComposta(categoria.getId(), categoria.getNome(), categoria.getDescricao());
            filhos.stream()
                    .sorted(POR_NOME)
                    .forEach(filho -> composta.adicionar(criarNo(filho, filhosPorPai, porId)));
            no = composta;
        }
        porId.put(no.getId(), no);
        return no;
    }

    public List<CategoriaComponente> raizes() {
        return raizes;
    }

    public Optional<CategoriaComponente> localizar(Integer id) {
        return Optional.ofNullable(porId.get(id));
    }
}
