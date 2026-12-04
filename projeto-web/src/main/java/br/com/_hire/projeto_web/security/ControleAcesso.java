package br.com._hire.projeto_web.security;

import br.com._hire.projeto_web.entity.Usuario;
import br.com._hire.projeto_web.enums.Perfil;
import br.com._hire.projeto_web.exception.AcessoNegadoException;
import br.com._hire.projeto_web.exception.RecursoNaoEncontradoException;
import br.com._hire.projeto_web.repository.PerfilPrestadorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.UUID;

/**
 * Regras de "só o dono ou o administrador" que o SecurityConfig não consegue expressar,
 * porque dependem de quem é o dono do recurso no banco.
 * O front esconde as telas, mas quem garante é a API: sem isso, qualquer usuário
 * logado editaria a conta ou o perfil profissional de outro.
 */
@Component
@RequiredArgsConstructor
public class ControleAcesso {

    private final PerfilPrestadorRepository perfilRepository;

    public static boolean ehAdmin(Usuario usuario) {
        return usuario.getPerfil() == Perfil.ADMINISTRADOR;
    }

    /** O próprio usuário ou o administrador. */
    public void exigirProprioUsuarioOuAdmin(Usuario logado, UUID usuarioId) {
        if (!logado.getId().equals(usuarioId) && !ehAdmin(logado)) {
            throw new AcessoNegadoException("Você só pode alterar a sua própria conta");
        }
    }

    /** O dono do perfil de prestador ou o administrador. */
    public void exigirDonoDoPerfilOuAdmin(Usuario logado, UUID perfilPrestadorId) {
        if (ehAdmin(logado)) {
            return;
        }
        UUID donoId = perfilRepository.findById(perfilPrestadorId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Perfil de prestador não encontrado: " + perfilPrestadorId))
                .getUsuario().getId();
        if (!logado.getId().equals(donoId)) {
            throw new AcessoNegadoException("Você só pode alterar o seu próprio perfil de prestador");
        }
    }
}
