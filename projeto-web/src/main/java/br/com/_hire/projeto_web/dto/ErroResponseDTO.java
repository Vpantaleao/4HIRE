package br.com._hire.projeto_web.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import org.springframework.http.HttpStatus;

import java.time.LocalDateTime;
import java.util.ArrayList;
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

  public static Builder builder() {
    return new Builder();
  }

  public static class Builder {
    private HttpStatus status;
    private String mensagem;
    private String caminho;
    private final List<CampoErro> campos = new ArrayList<>();

    private Builder() {}

    public Builder status(HttpStatus status) {
      this.status = status;
      return this;
    }

    public Builder mensagem(String mensagem) {
      this.mensagem = mensagem;
      return this;
    }

    public Builder caminho(String caminho) {
      this.caminho = caminho;
      return this;
    }

    public Builder campo(String campo, String mensagem) {
      this.campos.add(new CampoErro(campo, mensagem));
      return this;
    }

    public Builder campos(List<CampoErro> lista) {
      if (lista != null) {
        this.campos.addAll(lista);
      }
      return this;
    }

    public ErroResponseDTO build() {
      if (status == null) {
        throw new IllegalStateException("O status é obrigatório");
      }
      return new ErroResponseDTO(LocalDateTime.now(), status.value(),
          status.getReasonPhrase(), mensagem, caminho, List.copyOf(campos));
    }
  }
}