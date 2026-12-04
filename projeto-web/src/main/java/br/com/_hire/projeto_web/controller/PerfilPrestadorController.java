package br.com._hire.projeto_web.controller;

import br.com._hire.projeto_web.dto.PerfilPrestadorCreateDTO;
import br.com._hire.projeto_web.dto.PerfilPrestadorResponseDTO;
import br.com._hire.projeto_web.dto.PerfilPrestadorUpdateDTO;
import br.com._hire.projeto_web.dto.PerfilPrestadorVerificacaoDTO;
import br.com._hire.projeto_web.dto.PrestadorBuscaDTO;
import br.com._hire.projeto_web.service.BuscaPrestadorService;
import br.com._hire.projeto_web.entity.Usuario;
import br.com._hire.projeto_web.security.ControleAcesso;
import br.com._hire.projeto_web.service.PerfilPrestadorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/prestadores")
@RequiredArgsConstructor
public class PerfilPrestadorController {

    private final PerfilPrestadorService service;
    private final BuscaPrestadorService buscaService;
    private final ControleAcesso acesso;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PerfilPrestadorResponseDTO criar(@Valid @RequestBody PerfilPrestadorCreateDTO dto,
                                            @AuthenticationPrincipal Usuario logado) {
        acesso.exigirProprioUsuarioOuAdmin(logado, dto.usuarioId());
        return service.criar(dto);
    }

    /**
     * Busca de prestadores. Sem filtros, lista todos os ativos.
     * {@code categoriaId} inclui as subcategorias (Composite); {@code ordenarPor} = nome | nota | preco (Strategy).
     * {@code apenasAtivos=false} existe para o chat mostrar o nome de prestadores já desativados.
     */
    @GetMapping
    public List<PrestadorBuscaDTO> buscar(@RequestParam(required = false) Integer categoriaId,
                                          @RequestParam(required = false) String nome,
                                          @RequestParam(required = false) String ordenarPor,
                                          @RequestParam(defaultValue = "true") boolean apenasAtivos) {
        return buscaService.buscar(categoriaId, nome, ordenarPor, apenasAtivos);
    }

    @GetMapping("/{id}")
    public PerfilPrestadorResponseDTO buscar(@PathVariable UUID id) {
        return service.buscarPorId(id);
    }

    @GetMapping("/usuario/{usuarioId}")
    public PerfilPrestadorResponseDTO porUsuario(@PathVariable UUID usuarioId) {
        return service.buscarPorUsuario(usuarioId);
    }

    @PutMapping("/{id}")
    public PerfilPrestadorResponseDTO atualizar(@PathVariable UUID id,
                                                @Valid @RequestBody PerfilPrestadorUpdateDTO dto,
                                                @AuthenticationPrincipal Usuario logado) {
        acesso.exigirDonoDoPerfilOuAdmin(logado, id);
        return service.atualizar(id, dto);
    }

    @PatchMapping("/{id}/ativar")
    public PerfilPrestadorResponseDTO ativar(@PathVariable UUID id, @AuthenticationPrincipal Usuario logado) {
        acesso.exigirDonoDoPerfilOuAdmin(logado, id);
        return service.alterarAtivo(id, true);
    }

    @PatchMapping("/{id}/desativar")
    public PerfilPrestadorResponseDTO desativar(@PathVariable UUID id, @AuthenticationPrincipal Usuario logado) {
        acesso.exigirDonoDoPerfilOuAdmin(logado, id);
        return service.alterarAtivo(id, false);
    }

    @PatchMapping("/{id}/verificacao")
    public PerfilPrestadorResponseDTO verificacao(@PathVariable UUID id,
                                                  @Valid @RequestBody PerfilPrestadorVerificacaoDTO dto) {
        return service.atualizarVerificacao(id, dto);
    }
}
