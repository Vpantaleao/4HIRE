package br.com._hire.projeto_web.controller;

import br.com._hire.projeto_web.dto.UsuarioCreateDTO;
import br.com._hire.projeto_web.dto.UsuarioResponseDTO;
import br.com._hire.projeto_web.dto.UsuarioUpdateDTO;
import br.com._hire.projeto_web.service.UsuarioService;
import br.com._hire.projeto_web.entity.Usuario;
import br.com._hire.projeto_web.security.ControleAcesso;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;


@RestController
@RequestMapping("/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

    private final UsuarioService usuarioService;
    private final ControleAcesso acesso;

    @PostMapping
    public ResponseEntity<UsuarioResponseDTO> criar(@RequestBody @Valid UsuarioCreateDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioService.criar(dto));
    }

    @GetMapping
    public List<UsuarioResponseDTO> listar() {
        return usuarioService.listar();
    }

    /** Dados de quem está logado (o id vem do token). */
    @GetMapping("/me")
    public UsuarioResponseDTO eu(@AuthenticationPrincipal Usuario logado) {
        return usuarioService.buscarPorId(logado.getId());
    }

    @GetMapping("/{id}")
    public UsuarioResponseDTO buscarPorId(@PathVariable UUID id) {
        return usuarioService.buscarPorId(id);
    }

    @PutMapping("/{id}")
    public UsuarioResponseDTO atualizar(@PathVariable UUID id,
                                        @RequestBody @Valid UsuarioUpdateDTO dto,
                                        @AuthenticationPrincipal Usuario logado) {
        acesso.exigirProprioUsuarioOuAdmin(logado, id);
        return usuarioService.atualizar(id, dto);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable UUID id, @AuthenticationPrincipal Usuario logado) {
        acesso.exigirProprioUsuarioOuAdmin(logado, id);
        usuarioService.deletar(id);
        return ResponseEntity.noContent().build();
    }
}