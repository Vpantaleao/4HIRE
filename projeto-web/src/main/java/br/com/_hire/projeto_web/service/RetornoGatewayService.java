package br.com._hire.projeto_web.service;

import br.com._hire.projeto_web.dto.PagamentoResponseDTO;
import br.com._hire.projeto_web.entity.Pagamento;
import br.com._hire.projeto_web.enums.StatusPagamento;
import br.com._hire.projeto_web.exception.ConflitoException;
import br.com._hire.projeto_web.exception.RecursoNaoEncontradoException;
import br.com._hire.projeto_web.gateway.StatusRetornoGateway;
import br.com._hire.projeto_web.repository.PagamentoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/**
 * Aplica o que o gateway informou: APROVADO (PENDENTE -> PAGO) ou RECUSADO (PENDENTE -> FALHOU).
 * É idempotente: gateways reenviam o mesmo aviso, então repetir um retorno já aplicado não é erro.
 */
@Service
@RequiredArgsConstructor
public class RetornoGatewayService {

    private final PagamentoRepository pagamentoRepository;

    @Transactional
    public PagamentoResponseDTO processar(String transacaoId, StatusRetornoGateway retorno) {
        Pagamento pagamento = pagamentoRepository.findByTransacaoGateway(transacaoId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Transação não encontrada: " + transacaoId));

        StatusPagamento destino = retorno == StatusRetornoGateway.APROVADO
                ? StatusPagamento.PAGO : StatusPagamento.FALHOU;
        if (pagamento.getStatus() == destino) {
            return PagamentoResponseDTO.de(pagamento);
        }
        if (pagamento.getStatus() != StatusPagamento.PENDENTE) {
            throw new ConflitoException("Pagamento com status " + pagamento.getStatus()
                    + " não pode virar " + destino);
        }

        if (destino == StatusPagamento.PAGO) {
            if (!PagamentoService.STATUS_QUE_PERMITEM_PAGAMENTO.contains(pagamento.getOrcamento().getStatusAtual())) {
                throw new ConflitoException("O orçamento não está mais em um status que permita pagamento");
            }
            pagamento.setDataPagamento(LocalDateTime.now());
        }
        pagamento.setStatus(destino);
        return PagamentoResponseDTO.de(pagamentoRepository.save(pagamento));
    }
}
