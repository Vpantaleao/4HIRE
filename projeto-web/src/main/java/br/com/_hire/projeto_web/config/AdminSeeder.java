package br.com._hire.projeto_web.config;

import br.com._hire.projeto_web.repository.UsuarioRepository;
import br.com._hire.projeto_web.factory.AdministradorFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AdminSeeder implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final AdministradorFactory administradorFactory;

    @Value("${ADMIN_EMAIL:}")
    private String email;

    @Value("${ADMIN_SENHA:}")
    private String senha;

    @Override
    public void run(String... args) {
        if (email.isBlank() || senha.isBlank() || usuarioRepository.existsByEmail(email)) {
            return;
        }
        // telefone e cpf são obrigatórios na entidade; valores fixos para a conta técnica
        usuarioRepository.save(administradorFactory.criar(
                "Administrador", email, senha, "00000000000", "00000000000"));
    }
}