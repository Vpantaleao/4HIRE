package br.com._hire.projeto_web.controller;

import br.com._hire.projeto_web.dto.PagamentoResponseDTO;
import br.com._hire.projeto_web.dto.RetornoGatewayDTO;
import br.com._hire.projeto_web.service.RetornoGatewayService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

/**
 * Endpoint chamado pelo gateway, não pelo usuário: por isso não usa o token JWT.
 * Em vez dele, o gateway prova quem é pelo segredo compartilhado no cabeçalho
 * {@code X-Gateway-Assinatura}.
 */
@RestController
@RequestMapping("/webhooks/pagamentos")
public class WebhookPagamentoController {

    private final RetornoGatewayService retornoGateway;
    private final byte[] segredo;

    public WebhookPagamentoController(RetornoGatewayService retornoGateway,
                                      @Value("${hire.gateway.webhook-segredo}") String segredo) {
        if (segredo == null || segredo.isBlank()) {
            throw new IllegalStateException("hire.gateway.webhook-segredo não configurado");
        }
        this.retornoGateway = retornoGateway;
        this.segredo = segredo.getBytes(StandardCharsets.UTF_8);
    }

    @PostMapping
    public ResponseEntity<PagamentoResponseDTO> receber(
            @RequestHeader(value = "X-Gateway-Assinatura", required = false) String assinatura,
            @Valid @RequestBody RetornoGatewayDTO dto) {
        if (assinatura == null
                || !MessageDigest.isEqual(segredo, assinatura.getBytes(StandardCharsets.UTF_8))) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(retornoGateway.processar(dto.transacaoId(), dto.status()));
    }
}
