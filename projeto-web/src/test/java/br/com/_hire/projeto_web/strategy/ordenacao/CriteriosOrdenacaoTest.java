package br.com._hire.projeto_web.strategy.ordenacao;

import br.com._hire.projeto_web.dto.PrestadorBuscaDTO;
import br.com._hire.projeto_web.exception.RegraNegocioException;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertThrows;

class CriteriosOrdenacaoTest {

    private final CriteriosOrdenacao criterios = new CriteriosOrdenacao(List.of(
            new OrdenacaoPorNome(), new OrdenacaoPorNota(), new OrdenacaoPorPreco()));

    private final PrestadorBuscaDTO joao = prestador("João", 4.5, 10, "150.00");
    private final PrestadorBuscaDTO ana = prestador("Ana", 4.8, 3, "120.00");
    private final PrestadorBuscaDTO bia = prestador("bia", 4.5, 20, null);       // sem preço
    private final PrestadorBuscaDTO caio = prestador("Caio", 0.0, 0, "120.00");  // sem avaliações
    private final List<PrestadorBuscaDTO> todos = List.of(joao, ana, bia, caio);

    private static PrestadorBuscaDTO prestador(String nome, double media, long total, String preco) {
        return new PrestadorBuscaDTO(UUID.randomUUID(), UUID.randomUUID(), nome, null, true,
                false, false, 10, media, total, preco == null ? null : new BigDecimal(preco), List.of());
    }

    private List<String> nomes(List<PrestadorBuscaDTO> lista) {
        return lista.stream().map(PrestadorBuscaDTO::usuarioNome).toList();
    }

    @Test
    void porNomeOrdenaAlfabeticamenteSemDiferenciarMaiusculas() {
        assertEquals(List.of("Ana", "bia", "Caio", "João"), nomes(criterios.ordenar(todos, "nome")));
    }

    @Test
    void porNomeRespeitaOsAcentosDoPortugues() {
        List<PrestadorBuscaDTO> lista = List.of(
                prestador("Zé", 0, 0, null), prestador("Ângela", 0, 0, null), prestador("Ana", 0, 0, null));
        // comparando pelo código do caractere, "Ângela" iria para depois de "Zé"
        assertEquals(List.of("Ana", "Ângela", "Zé"), nomes(criterios.ordenar(lista, "nome")));
    }

    @Test
    void estrategiaComChaveEmMaiusculaTambemEhEncontrada() {
        CriterioOrdenacaoPrestadores comMaiuscula = new CriterioOrdenacaoPrestadores() {
            @Override
            public String chave() {
                return "Recentes";
            }

            @Override
            public Comparator<PrestadorBuscaDTO> comparador() {
                return OrdenacaoPorNome.POR_NOME;
            }
        };
        CriteriosOrdenacao comNova = new CriteriosOrdenacao(List.of(new OrdenacaoPorNome(), comMaiuscula));
        assertEquals(comMaiuscula, comNova.obter("recentes"));
        assertEquals(comMaiuscula, comNova.obter("RECENTES"));
    }

    @Test
    void porNotaColocaAMaiorMediaPrimeiroEDesempataPeloTotalDeAvaliacoes() {
        // João e Bia têm 4,5; Bia vem antes por ter mais avaliações
        assertEquals(List.of("Ana", "bia", "João", "Caio"), nomes(criterios.ordenar(todos, "nota")));
    }

    @Test
    void porPrecoColocaOMenorPrimeiroEQuemNaoTemPrecoNoFim() {
        // Ana e Caio custam 120; desempata pelo nome
        assertEquals(List.of("Ana", "Caio", "João", "bia"), nomes(criterios.ordenar(todos, "preco")));
    }

    @Test
    void semCriterioUsaOPadraoPorNome() {
        assertInstanceOf(OrdenacaoPorNome.class, criterios.obter(null));
        assertInstanceOf(OrdenacaoPorNome.class, criterios.obter("  "));
    }

    @Test
    void aceitaAChaveComEspacosOuMaiusculas() {
        assertInstanceOf(OrdenacaoPorPreco.class, criterios.obter(" PRECO "));
    }

    @Test
    void chaveDesconhecidaGeraErroDeRegraDeNegocioListandoAsOpcoes() {
        RegraNegocioException erro = assertThrows(RegraNegocioException.class,
                () -> criterios.obter("distancia"));
        assertEquals("Valor inválido para 'ordenarPor': 'distancia'. Use um destes: nome, nota, preco",
                erro.getMessage());
    }

    @Test
    void novaEstrategiaEntraSemAlterarOContexto() {
        CriterioOrdenacaoPrestadores maisAvaliados = new CriterioOrdenacaoPrestadores() {
            @Override
            public String chave() {
                return "mais-avaliados";
            }

            @Override
            public Comparator<PrestadorBuscaDTO> comparador() {
                return Comparator.comparingLong(PrestadorBuscaDTO::totalAvaliacoes).reversed();
            }
        };
        CriteriosOrdenacao comNova = new CriteriosOrdenacao(List.of(new OrdenacaoPorNome(), maisAvaliados));

        assertEquals(List.of("bia", "João", "Ana", "Caio"), nomes(comNova.ordenar(todos, "mais-avaliados")));
    }

    @Test
    void rejeitaConfiguracaoInvalida() {
        assertThrows(IllegalStateException.class,
                () -> new CriteriosOrdenacao(List.of(new OrdenacaoPorNome(), new OrdenacaoPorNome())));
        assertThrows(IllegalStateException.class,
                () -> new CriteriosOrdenacao(List.of(new OrdenacaoPorNota())));
    }
}
