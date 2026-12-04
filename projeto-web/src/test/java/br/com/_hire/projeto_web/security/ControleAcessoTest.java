package br.com._hire.projeto_web.security;

import br.com._hire.projeto_web.entity.PerfilPrestador;
import br.com._hire.projeto_web.entity.Usuario;
import br.com._hire.projeto_web.enums.Perfil;
import br.com._hire.projeto_web.exception.AcessoNegadoException;
import br.com._hire.projeto_web.exception.RecursoNaoEncontradoException;
import br.com._hire.projeto_web.repository.PerfilPrestadorRepository;
import org.junit.jupiter.api.Test;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class ControleAcessoTest {

    private final PerfilPrestadorRepository perfis = mock(PerfilPrestadorRepository.class);
    private final ControleAcesso acesso = new ControleAcesso(perfis);

    private final Usuario ana = usuario(Perfil.USUARIO);
    private final Usuario joao = usuario(Perfil.USUARIO);
    private final Usuario admin = usuario(Perfil.ADMINISTRADOR);

    private static Usuario usuario(Perfil perfil) {
        Usuario u = new Usuario();
        u.setId(UUID.randomUUID());
        u.setPerfil(perfil);
        return u;
    }

    @Test
    void contaSoDoProprioOuDoAdmin() {
        assertDoesNotThrow(() -> acesso.exigirProprioUsuarioOuAdmin(ana, ana.getId()));
        assertDoesNotThrow(() -> acesso.exigirProprioUsuarioOuAdmin(admin, ana.getId()));
        assertThrows(AcessoNegadoException.class, () -> acesso.exigirProprioUsuarioOuAdmin(joao, ana.getId()));
    }

    @Test
    void perfilSoDoDonoOuDoAdmin() {
        UUID perfilAnaId = UUID.randomUUID();
        PerfilPrestador perfilAna = new PerfilPrestador();
        perfilAna.setUsuario(ana);
        when(perfis.findById(perfilAnaId)).thenReturn(Optional.of(perfilAna));

        assertDoesNotThrow(() -> acesso.exigirDonoDoPerfilOuAdmin(ana, perfilAnaId));
        assertDoesNotThrow(() -> acesso.exigirDonoDoPerfilOuAdmin(admin, perfilAnaId));
        assertThrows(AcessoNegadoException.class, () -> acesso.exigirDonoDoPerfilOuAdmin(joao, perfilAnaId));
    }

    @Test
    void perfilInexistenteDa404() {
        when(perfis.findById(any())).thenReturn(Optional.empty());
        assertThrows(RecursoNaoEncontradoException.class,
                () -> acesso.exigirDonoDoPerfilOuAdmin(joao, UUID.randomUUID()));
    }
}
