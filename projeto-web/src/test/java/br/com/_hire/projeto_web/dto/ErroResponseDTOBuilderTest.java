package br.com._hire.projeto_web.dto;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import static org.junit.jupiter.api.Assertions.*;

class ErroResponseDTOBuilderTest {

  @Test
  void preencheStatusErroETimestampAutomaticamente() {
    ErroResponseDTO erro = ErroResponseDTO.builder()
        .status(HttpStatus.NOT_FOUND)
        .mensagem("Conversa não encontrada")
        .caminho("/conversas/1")
        .build();

    assertEquals(404, erro.status());
    assertEquals("Not Found", erro.erro());
    assertEquals("Conversa não encontrada", erro.mensagem());
    assertEquals("/conversas/1", erro.caminho());
    assertNotNull(erro.timestamp());
    assertTrue(erro.campos().isEmpty());
  }

  @Test
  void acumulaCamposInvalidos() {
    ErroResponseDTO erro = ErroResponseDTO.builder()
        .status(HttpStatus.BAD_REQUEST)
        .mensagem("Dados inválidos")
        .campo("email", "deve ser um e-mail válido")
        .campo("senha", "tamanho mínimo é 8")
        .build();

    assertEquals(2, erro.campos().size());
    assertEquals("email", erro.campos().get(0).campo());
    assertEquals("senha", erro.campos().get(1).campo());
  }

  @Test
  void semStatusLancaExcecao() {
    assertThrows(IllegalStateException.class,
        () -> ErroResponseDTO.builder().mensagem("sem status").build());
  }
}