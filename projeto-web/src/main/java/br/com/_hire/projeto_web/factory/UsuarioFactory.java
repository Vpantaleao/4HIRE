package br.com._hire.projeto_web.factory;

import org.springframework.security.crypto.password.PasswordEncoder;
import br.com._hire.projeto_web.entity.Usuario;


public abstract class UsuarioFactory {

    private final PasswordEncoder passwordEncoder;

    protected UsuarioFactory(PasswordEncoder passwordEncoder) {
        this.passwordEncoder = passwordEncoder;
    }

    /** Factory Method: cada fábrica concreta decide qual Usuario (e qual perfil) nasce. */
    protected abstract Usuario instanciar();

    public final Usuario criar(String nome, String email, String senha,
                               String telefone, String cpf) {
        Usuario usuario = instanciar();
        usuario.setNome(nome);
        usuario.setEmail(email);
        usuario.setSenhaHash(passwordEncoder.encode(senha));
        usuario.setTelefone(telefone);
        usuario.setCpf(cpf);
        return usuario;
    }
}