package br.com._hire.projeto_web.factory;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import br.com._hire.projeto_web.entity.Usuario;
import br.com._hire.projeto_web.enums.Perfil;

@Component
public class UsuarioComumFactory extends UsuarioFactory {

    public UsuarioComumFactory(PasswordEncoder passwordEncoder) {
        super(passwordEncoder);
    }

    @Override
    protected Usuario instanciar() {
        Usuario usuario = new Usuario();
        usuario.setPerfil(Perfil.USUARIO);
        return usuario;
    }
}