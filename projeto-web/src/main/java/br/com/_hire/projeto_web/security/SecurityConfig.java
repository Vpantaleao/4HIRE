package br.com._hire.projeto_web.security;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final SecurityFilter securityFilter;

    @Value("${api.security.cors.origens}")
    private String origensPermitidas;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                .cors(Customizer.withDefaults())
                // API REST com token: sem sessão no servidor e sem CSRF (não usa cookie)
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.POST, "/auth/login").permitAll()
                        .requestMatchers(HttpMethod.POST, "/usuarios").permitAll()
                        // chamado pelo gateway, não por usuário: autentica pelo segredo no cabeçalho
                        .requestMatchers(HttpMethod.POST, "/webhooks/pagamentos").permitAll()
                        .requestMatchers("/swagger-ui/**", "/v3/api-docs/**", "/error").permitAll()
                        // só administrador mexe em categorias e verifica prestador
                        .requestMatchers(HttpMethod.POST, "/categorias").hasRole("ADMINISTRADOR")
                        .requestMatchers(HttpMethod.PUT, "/categorias/*").hasRole("ADMINISTRADOR")
                        .requestMatchers(HttpMethod.DELETE, "/categorias/*").hasRole("ADMINISTRADOR")
                        .requestMatchers(HttpMethod.PATCH, "/prestadores/*/verificacao").hasRole("ADMINISTRADOR")
                        // estorno é decisão da plataforma (ex.: disputa), não do cliente ou do prestador
                        .requestMatchers(HttpMethod.PATCH, "/pagamentos/*/estornar").hasRole("ADMINISTRADOR")
                        // a lista de todos os pagamentos é do painel do admin
                        .requestMatchers(HttpMethod.GET, "/pagamentos").hasRole("ADMINISTRADOR")
                        .anyRequest().authenticated())
                // sem token (ou token inválido) -> 401; logado sem permissão -> 403 (padrão do Spring)
                .exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                .addFilterBefore(securityFilter, UsernamePasswordAuthenticationFilter.class)
                .build();
    }

    /**
     * Libera só as origens do front listadas em CORS_ORIGEM (separadas por vírgula).
     * Nunca "*": o navegador manda o token em Authorization.
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(Arrays.stream(origensPermitidas.split(","))
                .map(String::trim)
                .filter(origem -> !origem.isEmpty())
                .toList());
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    /**
     * O SecurityFilter é um @Component, e o Spring Boot registraria ele também como filtro comum
     * do servlet. Desligamos esse registro para ele rodar só dentro da cadeia do Spring Security.
     */
    @Bean
    public FilterRegistrationBean<SecurityFilter> desligarRegistroAutomatico(SecurityFilter filtro) {
        FilterRegistrationBean<SecurityFilter> registro = new FilterRegistrationBean<>(filtro);
        registro.setEnabled(false);
        return registro;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }
}
