package br.com._hire.projeto_web.service;

import br.com._hire.projeto_web.dto.PrestadorBuscaDTO;
import br.com._hire.projeto_web.entity.Categoria;
import br.com._hire.projeto_web.entity.PerfilPrestador;
import br.com._hire.projeto_web.entity.PrestadorCategoria;
import br.com._hire.projeto_web.entity.Usuario;
import br.com._hire.projeto_web.exception.RegraNegocioException;
import br.com._hire.projeto_web.repository.AvaliacaoRepository;
import br.com._hire.projeto_web.repository.AvaliacaoRepository.ResumoAvaliacao;
import br.com._hire.projeto_web.repository.PerfilPrestadorRepository;
import br.com._hire.projeto_web.repository.PrestadorCategoriaRepository;
import br.com._hire.projeto_web.strategy.ordenacao.CriteriosOrdenacao;
import br.com._hire.projeto_web.strategy.ordenacao.OrdenacaoPorNome;
import br.com._hire.projeto_web.strategy.ordenacao.OrdenacaoPorNota;
import br.com._hire.projeto_web.strategy.ordenacao.OrdenacaoPorPreco;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class BuscaPrestadorServiceTest {

    private final PerfilPrestadorRepository perfis = mock(PerfilPrestadorRepository.class);
    private final AvaliacaoRepository avaliacoes = mock(AvaliacaoRepository.class);
    private final PrestadorCategoriaRepository vinculos = mock(PrestadorCategoriaRepository.class);
    private final CategoriaService categorias = mock(CategoriaService.class);
    private final BuscaPrestadorService service = new BuscaPrestadorService(perfis, avaliacoes, vinculos, categorias,
            new CriteriosOrdenacao(List.of(new OrdenacaoPorNome(), new OrdenacaoPorNota(), new OrdenacaoPorPreco())));

    private final Categoria eletricista = new Categoria(2, null, "Eletricista", null);
    private final Categoria pintor = new Categoria(4, null, "Pintor", null);
    private final PerfilPrestador joao = perfil("João");
    private final PerfilPrestador ana = perfil("Ana");

    @BeforeEach
    void dados() {
        // João: eletricista a 150 e pintor a 90; Ana: eletricista a 120
        when(vinculos.buscarComCategoriaPorPrestadores(any())).thenReturn(List.of(
                vinculo(joao, eletricista, "150.00"), vinculo(joao, pintor, "90.00"), vinculo(ana, eletricista, "120.00")));
        when(avaliacoes.resumoPorPrestadores(any())).thenReturn(List.of(resumo(joao.getId(), 4.666, 3)));
    }

    @Test
    void buscaPorCategoriaUsaAsSubcategoriasDoComposite() {
        when(categorias.idsDaSubarvore(1)).thenReturn(Set.of(1, 2, 3, 4));
        when(perfis.buscarPorCategorias(true, "%", Set.of(1, 2, 3, 4))).thenReturn(List.of(joao, ana));

        List<PrestadorBuscaDTO> resultado = service.buscar(1, null, null, true);

        assertEquals(List.of("Ana", "João"), resultado.stream().map(PrestadorBuscaDTO::usuarioNome).toList());
        verify(perfis).buscarPorCategorias(true, "%", Set.of(1, 2, 3, 4));
    }

    @Test
    void precoBaseConsideraSoAsCategoriasBuscadas() {
        when(categorias.idsDaSubarvore(2)).thenReturn(Set.of(2));
        when(perfis.buscarPorCategorias(anyBoolean(), anyString(), any())).thenReturn(List.of(joao));

        // buscando Eletricista, o preço do João é 150 (o 90 é de pintura)
        assertEquals(new BigDecimal("150.00"), service.buscar(2, null, null, true).get(0).precoBase());
    }

    @Test
    void semFiltroDeCategoriaOPrecoBaseEhOMenorDeTodos() {
        when(perfis.buscar(true, "%")).thenReturn(List.of(joao));

        PrestadorBuscaDTO dto = service.buscar(null, null, null, true).get(0);
        assertEquals(new BigDecimal("90.00"), dto.precoBase());
        assertEquals(List.of("Eletricista", "Pintor"), dto.categorias().stream().map(c -> c.categoriaNome()).toList());
        verifyNoInteractions(categorias);
    }

    @Test
    void trazMediaArredondadaETotalDeAvaliacoes() {
        when(perfis.buscar(true, "%")).thenReturn(List.of(joao, ana));

        List<PrestadorBuscaDTO> resultado = service.buscar(null, null, "nota", true);

        assertEquals("João", resultado.get(0).usuarioNome());
        assertEquals(4.7, resultado.get(0).mediaAvaliacao());
        assertEquals(3, resultado.get(0).totalAvaliacoes());
        assertEquals(0.0, resultado.get(1).mediaAvaliacao());   // Ana ainda sem avaliações
        assertEquals(0, resultado.get(1).totalAvaliacoes());
    }

    @Test
    void ordenarPorPrecoUsaAEstrategiaDePreco() {
        when(perfis.buscar(true, "%")).thenReturn(List.of(ana, joao));

        // sem filtro: João 90 (pintura), Ana 120
        assertEquals(List.of("João", "Ana"),
                service.buscar(null, null, "preco", true).stream().map(PrestadorBuscaDTO::usuarioNome).toList());
    }

    @Test
    void ordenacaoInvalidaFalhaAntesDeConsultarOBanco() {
        assertThrows(RegraNegocioException.class, () -> service.buscar(null, null, "distancia", true));
        verifyNoInteractions(perfis, avaliacoes, vinculos, categorias);
    }

    @Test
    void semResultadoNaoFazAsConsultasDeDetalhe() {
        when(perfis.buscar(true, "%zé%")).thenReturn(List.of());

        assertTrue(service.buscar(null, "  Zé ", null, true).isEmpty());
        verifyNoInteractions(avaliacoes, vinculos);
    }

    @Test
    void prestadorSemCategoriaFicaSemPreco() {
        PerfilPrestador novo = perfil("Bia");
        when(perfis.buscar(true, "%")).thenReturn(List.of(novo));

        assertNull(service.buscar(null, null, null, true).get(0).precoBase());
    }

    @Test
    void nomeViraPadraoLikeEscapandoCuringas() {
        assertEquals("%", BuscaPrestadorService.paraLike(null));
        assertEquals("%", BuscaPrestadorService.paraLike("   "));
        assertEquals("%joão%", BuscaPrestadorService.paraLike(" João "));
        assertEquals("%50!%!_off!!%", BuscaPrestadorService.paraLike("50%_off!"));
    }

    private static PerfilPrestador perfil(String nome) {
        Usuario u = new Usuario();
        u.setId(UUID.randomUUID());
        u.setNome(nome);
        PerfilPrestador p = new PerfilPrestador();
        p.setId(UUID.randomUUID());
        p.setUsuario(u);
        p.setRaioAtendimentoKm(10);
        return p;
    }

    private static PrestadorCategoria vinculo(PerfilPrestador p, Categoria c, String preco) {
        PrestadorCategoria pc = new PrestadorCategoria();
        pc.setPerfilPrestador(p);
        pc.setCategoria(c);
        pc.setPrecoBaseCategoria(new BigDecimal(preco));
        return pc;
    }

    private static ResumoAvaliacao resumo(UUID perfilId, double media, long total) {
        return new ResumoAvaliacao() {
            public UUID getPerfilId() { return perfilId; }
            public Double getMedia() { return media; }
            public Long getTotal() { return total; }
        };
    }
}
