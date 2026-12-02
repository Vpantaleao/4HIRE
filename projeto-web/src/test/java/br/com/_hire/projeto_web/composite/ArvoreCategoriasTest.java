package br.com._hire.projeto_web.composite;

import br.com._hire.projeto_web.entity.Categoria;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ArvoreCategoriasTest {

    // mesma hierarquia dos DadosIniciais, mais um segundo nível para testar a recursão
    private final Categoria casa = categoria(1, "Reparos domésticos", null);
    private final Categoria eletricista = categoria(2, "Eletricista", casa);
    private final Categoria encanador = categoria(3, "Encanador", casa);
    private final Categoria pintor = categoria(4, "Pintor", casa);
    private final Categoria tomadas = categoria(5, "Instalação de tomadas", eletricista);
    private final Categoria aulas = categoria(6, "Aulas", null);

    // lista fora de ordem, como pode vir do banco
    private final ArvoreCategorias arvore =
            ArvoreCategorias.montar(List.of(tomadas, pintor, aulas, encanador, casa, eletricista));

    private static Categoria categoria(int id, String nome, Categoria pai) {
        return new Categoria(id, pai, nome, null);
    }

    @Test
    void montaAsRaizesEmOrdemAlfabetica() {
        List<CategoriaComponente> raizes = arvore.raizes();
        assertEquals(List.of("Aulas", "Reparos domésticos"),
                raizes.stream().map(CategoriaComponente::getNome).toList());
    }

    @Test
    void categoriaComSubcategoriasViraCompostaESemViraFolha() {
        assertInstanceOf(CategoriaComposta.class, no(1));
        assertInstanceOf(CategoriaComposta.class, no(2)); // Eletricista tem "Instalação de tomadas"
        assertInstanceOf(CategoriaFolha.class, no(3));
        assertInstanceOf(CategoriaFolha.class, no(6));    // raiz sem filhos também é folha
        assertFalse(no(1).ehFolha());
        assertTrue(no(5).ehFolha());
    }

    @Test
    void compostaGuardaOsFilhosDiretosEmOrdem() {
        assertEquals(List.of("Eletricista", "Encanador", "Pintor"),
                no(1).getFilhos().stream().map(CategoriaComponente::getNome).toList());
        assertEquals(List.of(), no(3).getFilhos());
    }

    @Test
    void idsDaSubarvoreDesceRecursivamenteEmTodosOsNiveis() {
        assertEquals(Set.of(1, 2, 3, 4, 5), no(1).idsDaSubarvore());
        assertEquals(Set.of(2, 5), no(2).idsDaSubarvore());
    }

    @Test
    void folhaEComposicaoSaoTratadasPeloMesmoContrato() {
        // o cliente do Composite não precisa saber o tipo do nó
        int total = 0;
        for (CategoriaComponente raiz : arvore.raizes()) {
            total += raiz.idsDaSubarvore().size();
        }
        assertEquals(6, total);
        assertEquals(Set.of(3), no(3).idsDaSubarvore());
    }

    @Test
    void ordemAlfabeticaRespeitaOsAcentos() {
        ArvoreCategorias comAcento = ArvoreCategorias.montar(List.of(
                categoria(10, "Zeladoria", null), categoria(11, "Água e esgoto", null), categoria(12, "Aulas", null)));
        assertEquals(List.of("Água e esgoto", "Aulas", "Zeladoria"),
                comAcento.raizes().stream().map(CategoriaComponente::getNome).toList());
    }

    @Test
    void listaVaziaGeraArvoreVazia() {
        assertTrue(ArvoreCategorias.montar(List.of()).raizes().isEmpty());
        assertTrue(arvore.localizar(99).isEmpty());
    }

    private CategoriaComponente no(int id) {
        return arvore.localizar(id).orElseThrow();
    }
}
