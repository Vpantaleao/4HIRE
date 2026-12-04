package br.com._hire.projeto_web.controller;

import br.com._hire.projeto_web.dto.LoginDTO;
import br.com._hire.projeto_web.dto.LoginResponseDTO;
import br.com._hire.projeto_web.entity.Usuario;
import br.com._hire.projeto_web.security.TokenService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final TokenService tokenService;

    /** E-mail ou senha errados lançam AuthenticationException -> 401 no RestExceptionHandler. */
    @PostMapping("/login")
    public LoginResponseDTO login(@RequestBody @Valid LoginDTO dto) {
        var credenciais = new UsernamePasswordAuthenticationToken(dto.email(), dto.senha());
        var autenticacao = authenticationManager.authenticate(credenciais);
        Usuario usuario = (Usuario) autenticacao.getPrincipal();

        return new LoginResponseDTO(tokenService.gerarToken(usuario), usuario.getId(), usuario.getNome(), usuario.getPerfil());
    }
}
