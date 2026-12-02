package br.com._hire.projeto_web.entity;

import br.com._hire.projeto_web.enums.StatusOrcamento;
import br.com._hire.projeto_web.enums.TurnoPreferencia;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

class SolicitacaoOrcamentoBuilderTest {

    private final Usuario cliente = new Usuario();
    private final PerfilPrestador prestador = new PerfilPrestador();
    private final Categoria categoria = new Categoria();
    private final ChatConversa conversa = new ChatConversa();

    private SolicitacaoOrcamento.Builder obrigatorios() {
        return SolicitacaoOrcamento.builder()
                .cliente(cliente)
                .perfilPrestador(prestador)
                .categoria(categoria)
                .conversa(conversa)
                .descricaoServico("Trocar o chuveiro")
                .enderecoTexto("Rua das Flores, 10");
    }

    @Test
    void montaComSomenteOsCamposObrigatorios() {
        SolicitacaoOrcamento o = obrigatorios().build();

        assertSame(cliente, o.getCliente());
        assertSame(prestador, o.getPerfilPrestador());
        assertSame(categoria, o.getCategoria());
        assertSame(conversa, o.getConversa());
        assertEquals("Trocar o chuveiro", o.getDescricaoServico());
        assertEquals("Rua das Flores, 10", o.getEnderecoTexto());
        assertEquals(StatusOrcamento.SOLICITADO, o.getStatusAtual());
        assertNull(o.getLatitudeServico());
        assertNull(o.getLongitudeServico());
        assertNull(o.getDataAgendamento());
        assertNull(o.getTurnoPreferencia());
        assertNull(o.getValorVisitaTecnica());
        assertNull(o.getValorMaoDeObra());
        assertNull(o.getTaxaPlataforma());
    }

    @Test
    void aplicaOsCamposOpcionaisInformados() {
        LocalDateTime data = LocalDateTime.of(2026, 12, 10, 14, 0);
        SolicitacaoOrcamento o = obrigatorios()
                .latitudeServico(new BigDecimal("-8.890000"))
                .longitudeServico(new BigDecimal("-36.490000"))
                .dataAgendamento(data)
                .turnoPreferencia(TurnoPreferencia.values()[0])
                .valorVisitaTecnica(new BigDecimal("50.00"))
                .valorMaoDeObra(new BigDecimal("120.00"))
                .taxaPlataforma(new BigDecimal("17.00"))
                .build();

        assertEquals(new BigDecimal("-8.890000"), o.getLatitudeServico());
        assertEquals(new BigDecimal("-36.490000"), o.getLongitudeServico());
        assertEquals(data, o.getDataAgendamento());
        assertEquals(TurnoPreferencia.values()[0], o.getTurnoPreferencia());
        assertEquals(new BigDecimal("187.00"), o.getValorTotal());
    }

    @Test
    void rejeitaObrigatorioAusenteEListaOsFaltantes() {
        IllegalStateException e = assertThrows(IllegalStateException.class,
                () -> SolicitacaoOrcamento.builder().cliente(cliente).descricaoServico("  ").build());
        String msg = e.getMessage();
        assertTrue(msg.contains("perfilPrestador"), msg);
        assertTrue(msg.contains("categoria"), msg);
        assertTrue(msg.contains("conversa"), msg);
        assertTrue(msg.contains("descricaoServico"), msg);
        assertTrue(msg.contains("enderecoTexto"), msg);
        assertFalse(msg.contains("cliente"), msg);
    }
}
