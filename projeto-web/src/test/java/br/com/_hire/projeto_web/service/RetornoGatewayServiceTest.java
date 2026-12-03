package br.com._hire.projeto_web.service;

import br.com._hire.projeto_web.dto.PagamentoResponseDTO;
import br.com._hire.projeto_web.entity.Pagamento;
import br.com._hire.projeto_web.entity.SolicitacaoOrcamento;
import br.com._hire.projeto_web.enums.StatusOrcamento;
import br.com._hire.projeto_web.enums.StatusPagamento;
import br.com._hire.projeto_web.exception.ConflitoException;
import br.com._hire.projeto_web.exception.RecursoNaoEncontradoException;
import br.com._hire.projeto_web.gateway.StatusRetornoGateway;
import br.com._hire.projeto_web.repository.PagamentoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class RetornoGatewayServiceTest {

    private static final String TRANSACAO = "SIM-123";

    private final PagamentoRepository repository = mock(PagamentoRepository.class);
    private final RetornoGatewayService service = new RetornoGatewayService(repository);
    private Pagamento pagamento;

    @BeforeEach
    void setUp() {
        SolicitacaoOrcamento orcamento = mock(SolicitacaoOrcamento.class);
        when(orcamento.getId()).thenReturn(UUID.randomUUID());
        when(orcamento.getStatusAtual()).thenReturn(StatusOrcamento.ACEITO);

        pagamento = new Pagamento();
        pagamento.setOrcamento(orcamento);
        pagamento.setValor(new BigDecimal("187.00"));
        pagamento.setTransacaoGateway(TRANSACAO);
        pagamento.setStatus(StatusPagamento.PENDENTE);

        when(repository.findByTransacaoGateway(TRANSACAO)).thenReturn(Optional.of(pagamento));
        when(repository.save(any())).thenAnswer(i -> i.getArgument(0));
    }

    @Test
    void aprovadoViraPagoComData() {
        PagamentoResponseDTO dto = service.processar(TRANSACAO, StatusRetornoGateway.APROVADO);
        assertEquals(StatusPagamento.PAGO, dto.status());
        assertNotNull(dto.dataPagamento());
    }

    @Test
    void recusadoViraFalhou() {
        assertEquals(StatusPagamento.FALHOU, service.processar(TRANSACAO, StatusRetornoGateway.RECUSADO).status());
    }

    @Test
    void avisoRepetidoNaoEErro() {
        service.processar(TRANSACAO, StatusRetornoGateway.APROVADO);
        assertEquals(StatusPagamento.PAGO, service.processar(TRANSACAO, StatusRetornoGateway.APROVADO).status());
        verify(repository, times(1)).save(any());
    }

    @Test
    void pagoNaoVoltaParaFalhou() {
        pagamento.setStatus(StatusPagamento.PAGO);
        assertThrows(ConflitoException.class, () -> service.processar(TRANSACAO, StatusRetornoGateway.RECUSADO));
    }

    @Test
    void naoAprovaSeOrcamentoFoiCancelado() {
        when(pagamento.getOrcamento().getStatusAtual()).thenReturn(StatusOrcamento.CANCELADO);
        assertThrows(ConflitoException.class, () -> service.processar(TRANSACAO, StatusRetornoGateway.APROVADO));
        assertEquals(StatusPagamento.PENDENTE, pagamento.getStatus());
    }

    @Test
    void transacaoDesconhecida() {
        assertThrows(RecursoNaoEncontradoException.class,
                () -> service.processar("SIM-outra", StatusRetornoGateway.APROVADO));
    }
}
