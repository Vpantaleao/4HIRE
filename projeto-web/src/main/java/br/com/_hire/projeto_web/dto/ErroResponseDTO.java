package br.com._hire.projeto_web.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.LocalDateTime;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_EMPTY)
public record ErroResponseDTO(
    LocalDateTime timestamp,
    int status,
    String erro,
    String mensagem,
    String caminho,
    List<CampoErro> campos
) {
  public record CampoErro(String campo, String mensagem) {}
}