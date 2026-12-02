package br.com._hire.projeto_web.security;

import br.com._hire.projeto_web.entity.Usuario;
import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.exceptions.JWTVerificationException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

/** Gera e valida os tokens JWT (HMAC256 com o segredo da variável JWT_SECRET). */
@Service
public class TokenService {

    private static final String EMISSOR = "4hire-api";

    private final Algorithm algoritmo;
    private final long expiracaoHoras;

    public TokenService(@Value("${api.security.token.secret}") String segredo,
                        @Value("${api.security.token.expiracao-horas:2}") long expiracaoHoras) {
        if (segredo == null || segredo.isBlank()) {
            throw new IllegalStateException("Defina JWT_SECRET no ambiente ou no .env");
        }
        this.algoritmo = Algorithm.HMAC256(segredo);
        this.expiracaoHoras = expiracaoHoras;
    }

    public String gerarToken(Usuario usuario) {
        return JWT.create()
                .withIssuer(EMISSOR)
                .withSubject(usuario.getEmail())
                .withClaim("perfil", usuario.getPerfil().name())
                .withIssuedAt(Instant.now())
                .withExpiresAt(Instant.now().plus(expiracaoHoras, ChronoUnit.HOURS))
                .sign(algoritmo);
    }

    /** Devolve o e-mail (subject) se o token for válido, ou null se for inválido/expirado. */
    public String validarToken(String token) {
        try {
            return JWT.require(algoritmo)
                    .withIssuer(EMISSOR)
                    .build()
                    .verify(token)
                    .getSubject();
        } catch (JWTVerificationException e) {
            return null;
        }
    }
}
