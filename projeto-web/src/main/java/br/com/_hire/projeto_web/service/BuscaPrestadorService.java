package br.com._hire.projeto_web.service;

import br.com._hire.projeto_web.dto.PrestadorBuscaDTO;
import br.com._hire.projeto_web.dto.PrestadorCategoriaResponseDTO;
import br.com._hire.projeto_web.entity.PerfilPrestador;
import br.com._hire.projeto_web.entity.PrestadorCategoria;
import br.com._hire.projeto_web.repository.AvaliacaoRepository;
import br.com._hire.projeto_web.repository.AvaliacaoRepository.ResumoAvaliacao;
import br.com._hire.projeto_web.repository.PerfilPrestadorRepository;
import br.com._hire.projeto_web.repository.PrestadorCategoriaRepository;
import br.com._hire.projeto_web.strategy.ordenacao.CriterioOrdenacaoPrestadores;
import br.com._hire.projeto_web.strategy.ordenacao.CriteriosOrdenacao;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.text.Collator;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Busca de prestadores por categoria e nome.
 * Usa os dois padrões da entrega: o Composite (via {@link CategoriaService#idsDaSubarvore})
 * faz a busca por uma categoria incluir todas as subcategorias, e o Strategy
 * ({@link CriteriosOrdenacao}) define a ordem do resultado.
 */
@Service
@RequiredArgsConstructor
public class BuscaPrestadorService {

    private static final Collator PT_BR = Collator.getInstance(Locale.of("pt", "BR"));

    private final PerfilPrestadorRepository perfilRepository;
    private final AvaliacaoRepository avaliacaoRepository;
    private final PrestadorCategoriaRepository prestadorCategoriaRepository;
    private final CategoriaService categoriaService;
    private final CriteriosOrdenacao criteriosOrdenacao;

    @Transactional(readOnly = true)
    public List<PrestadorBuscaDTO> buscar(Integer categoriaId, String nome, String ordenarPor, boolean apenasAtivos) {
        // valida a ordenação antes de ir ao banco: chave inválida já devolve 400
        CriterioOrdenacaoPrestadores criterio = criteriosOrdenacao.obter(ordenarPor);

        String nomeLike = paraLike(nome);
        Set<Integer> categoriaIds = categoriaId == null ? null : categoriaService.idsDaSubarvore(categoriaId);

        List<PerfilPrestador> perfis = categoriaIds == null
                ? perfilRepository.buscar(apenasAtivos, nomeLike)
                : perfilRepository.buscarPorCategorias(apenasAtivos, nomeLike, categoriaIds);
        if (perfis.isEmpty()) {
            return List.of();
        }

        List<UUID> ids = perfis.stream().map(PerfilPrestador::getId).toList();
        Map<UUID, ResumoAvaliacao> resumos = avaliacaoRepository.resumoPorPrestadores(ids).stream()
                .collect(Collectors.toMap(ResumoAvaliacao::getPerfilId, Function.identity()));
        Map<UUID, List<PrestadorCategoria>> vinculos = prestadorCategoriaRepository
                .buscarComCategoriaPorPrestadores(ids).stream()
                .collect(Collectors.groupingBy(pc -> pc.getPerfilPrestador().getId()));

        return perfis.stream()
                .map(p -> paraDTO(p, resumos.get(p.getId()), vinculos.getOrDefault(p.getId(), List.of()), categoriaIds))
                .sorted(criterio.comparador())
                .toList();
    }

    private PrestadorBuscaDTO paraDTO(PerfilPrestador p, ResumoAvaliacao resumo,
                                      List<PrestadorCategoria> vinculos, Set<Integer> categoriaIds) {
        // com filtro, o preço que interessa é o das categorias buscadas; sem filtro, o menor de todos
        BigDecimal precoBase = vinculos.stream()
                .filter(pc -> categoriaIds == null || categoriaIds.contains(pc.getCategoria().getId()))
                .map(PrestadorCategoria::getPrecoBaseCategoria)
                .filter(Objects::nonNull)
                .min(Comparator.naturalOrder())
                .orElse(null);

        List<PrestadorCategoriaResponseDTO> categorias = vinculos.stream()
                .map(PrestadorCategoriaResponseDTO::de)
                .sorted(Comparator.comparing(PrestadorCategoriaResponseDTO::categoriaNome, PT_BR))
                .toList();

        return new PrestadorBuscaDTO(
                p.getId(),
                p.getUsuario().getId(),
                p.getUsuario().getNome(),
                p.getBiografia(),
                p.getAtivo(),
                p.getVerificadoAntecedentes(),
                p.getVerificadoTecnico(),
                p.getRaioAtendimentoKm(),
                resumo == null ? 0.0 : AvaliacaoService.arredondarMedia(resumo.getMedia()),
                resumo == null ? 0L : resumo.getTotal(),
                precoBase,
                categorias);
    }

    /** "joão" -> "%joão%", escapando % e _ digitados pelo usuário (escape '!' na query). */
    static String paraLike(String nome) {
        if (nome == null || nome.isBlank()) {
            return "%";
        }
        String escapado = nome.trim().toLowerCase(Locale.ROOT)
                .replace("!", "!!")
                .replace("%", "!%")
                .replace("_", "!_");
        return "%" + escapado + "%";
    }
}
