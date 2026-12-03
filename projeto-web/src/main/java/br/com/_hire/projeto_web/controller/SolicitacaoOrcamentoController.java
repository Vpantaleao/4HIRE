package br.com._hire.projeto_web.controller;

import br.com._hire.projeto_web.dto.HistoricoStatusResponseDTO;
import br.com._hire.projeto_web.dto.OrcamentoAgendamentoDTO;
import br.com._hire.projeto_web.dto.OrcamentoCreateDTO;
import br.com._hire.projeto_web.dto.OrcamentoResponseDTO;
import br.com._hire.projeto_web.dto.OrcamentoTransicaoDTO;
import br.com._hire.projeto_web.dto.OrcamentoValoresDTO;
import br.com._hire.projeto_web.entity.Usuario;
import br.com._hire.projeto_web.enums.StatusOrcamento;
import br.com._hire.projeto_web.service.SolicitacaoOrcamentoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/orcamentos")
@RequiredArgsConstructor
public class SolicitacaoOrcamentoController {

    private final SolicitacaoOrcamentoService service;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrcamentoResponseDTO criar(@AuthenticationPrincipal Usuario logado,
                                      @Valid @RequestBody OrcamentoCreateDTO dto) {
        return service.criar(logado.getId(), dto);
    }

    @GetMapping("/{id}")
    public OrcamentoResponseDTO buscar(@PathVariable UUID id) {
        return service.buscarPorId(id);
    }

    @GetMapping("/cliente/{clienteId}")
    public List<OrcamentoResponseDTO> porCliente(@PathVariable UUID clienteId,
                                                 @RequestParam(required = false) StatusOrcamento status) {
        return service.listarPorCliente(clienteId, status);
    }

    @GetMapping("/prestador/{perfilPrestadorId}")
    public List<OrcamentoResponseDTO> porPrestador(@PathVariable UUID perfilPrestadorId,
                                                   @RequestParam(required = false) StatusOrcamento status) {
        return service.listarPorPrestador(perfilPrestadorId, status);
    }

    @GetMapping("/{id}/historico")
    public List<HistoricoStatusResponseDTO> historico(@PathVariable UUID id) {
        return service.historico(id);
    }

    @PatchMapping("/{id}/orcar")
    public OrcamentoResponseDTO orcar(@PathVariable UUID id, @AuthenticationPrincipal Usuario logado,
                                      @Valid @RequestBody OrcamentoValoresDTO dto) {
        return service.orcar(id, logado.getId(), dto);
    }

    @PatchMapping("/{id}/aceitar")
    public OrcamentoResponseDTO aceitar(@PathVariable UUID id, @AuthenticationPrincipal Usuario logado,
                                        @RequestBody(required = false) OrcamentoTransicaoDTO dto) {
        return service.aceitar(id, logado.getId(), dto);
    }

    @PatchMapping("/{id}/agendar")
    public OrcamentoResponseDTO agendar(@PathVariable UUID id, @AuthenticationPrincipal Usuario logado,
                                        @Valid @RequestBody OrcamentoAgendamentoDTO dto) {
        return service.agendar(id, logado.getId(), dto);
    }

    @PatchMapping("/{id}/iniciar")
    public OrcamentoResponseDTO iniciar(@PathVariable UUID id, @AuthenticationPrincipal Usuario logado,
                                        @RequestBody(required = false) OrcamentoTransicaoDTO dto) {
        return service.iniciar(id, logado.getId(), dto);
    }

    @PatchMapping("/{id}/concluir")
    public OrcamentoResponseDTO concluir(@PathVariable UUID id, @AuthenticationPrincipal Usuario logado,
                                         @RequestBody(required = false) OrcamentoTransicaoDTO dto) {
        return service.concluir(id, logado.getId(), dto);
    }

    @PatchMapping("/{id}/cancelar")
    public OrcamentoResponseDTO cancelar(@PathVariable UUID id, @AuthenticationPrincipal Usuario logado,
                                         @RequestBody(required = false) OrcamentoTransicaoDTO dto) {
        return service.cancelar(id, logado.getId(), dto);
    }
}