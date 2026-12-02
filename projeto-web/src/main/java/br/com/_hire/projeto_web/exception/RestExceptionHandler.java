package br.com._hire.projeto_web.exception;

import br.com._hire.projeto_web.dto.ErroResponseDTO;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.util.List;

@Slf4j
@RestControllerAdvice
public class RestExceptionHandler {

  @ExceptionHandler(RecursoNaoEncontradoException.class)
  public ResponseEntity<ErroResponseDTO> recursoNaoEncontrado(RecursoNaoEncontradoException ex,
                                                              HttpServletRequest req) {
    return resposta(HttpStatus.NOT_FOUND, ex.getMessage(), req, null);
  }

  @ExceptionHandler(ConflitoException.class)
  public ResponseEntity<ErroResponseDTO> conflito(ConflitoException ex, HttpServletRequest req) {
    return resposta(HttpStatus.CONFLICT, ex.getMessage(), req, null);
  }

  @ExceptionHandler(RegraNegocioException.class)
  public ResponseEntity<ErroResponseDTO> regraNegocio(RegraNegocioException ex, HttpServletRequest req) {
    return resposta(HttpStatus.BAD_REQUEST, ex.getMessage(), req, null);
  }

  @ExceptionHandler(AcessoNegadoException.class)
  public ResponseEntity<ErroResponseDTO> acessoNegado(AcessoNegadoException ex, HttpServletRequest req) {
    return resposta(HttpStatus.FORBIDDEN, ex.getMessage(), req, null);
  }

  /** Login com e-mail inexistente ou senha errada: mesma mensagem nos dois casos. */
  @ExceptionHandler(AuthenticationException.class)
  public ResponseEntity<ErroResponseDTO> naoAutenticado(AuthenticationException ex, HttpServletRequest req) {
    return resposta(HttpStatus.UNAUTHORIZED, "E-mail ou senha inválidos", req, null);
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<ErroResponseDTO> validacao(MethodArgumentNotValidException ex,
                                                   HttpServletRequest req) {
    List<ErroResponseDTO.CampoErro> campos = ex.getBindingResult().getFieldErrors().stream()
        .map(e -> new ErroResponseDTO.CampoErro(e.getField(), e.getDefaultMessage()))
        .toList();
    return resposta(HttpStatus.BAD_REQUEST, "Dados inválidos", req, campos);
  }

  @ExceptionHandler(HttpMessageNotReadableException.class)
  public ResponseEntity<ErroResponseDTO> jsonInvalido(HttpMessageNotReadableException ex,
                                                      HttpServletRequest req) {
    return resposta(HttpStatus.BAD_REQUEST, "Corpo da requisição inválido ou malformado", req, null);
  }

  @ExceptionHandler(MethodArgumentTypeMismatchException.class)
  public ResponseEntity<ErroResponseDTO> tipoInvalido(MethodArgumentTypeMismatchException ex,
                                                      HttpServletRequest req) {
    return resposta(HttpStatus.BAD_REQUEST, "Valor inválido para o parâmetro '" + ex.getName() + "'", req, null);
  }

  @ExceptionHandler(DataIntegrityViolationException.class)
  public ResponseEntity<ErroResponseDTO> integridade(DataIntegrityViolationException ex,
                                                     HttpServletRequest req) {
    log.warn("Violação de integridade em {}", req.getRequestURI(), ex);
    return resposta(HttpStatus.CONFLICT, "A operação viola uma regra de integridade dos dados", req, null);
  }

  @ExceptionHandler(Exception.class)
  public ResponseEntity<ErroResponseDTO> generico(Exception ex, HttpServletRequest req) {
    log.error("Erro inesperado em {}", req.getRequestURI(), ex);
    return resposta(HttpStatus.INTERNAL_SERVER_ERROR, "Erro interno do servidor", req, null);
  }

  private ResponseEntity<ErroResponseDTO> resposta(HttpStatus status, String mensagem,
                                                   HttpServletRequest req,
                                                   List<ErroResponseDTO.CampoErro> campos) {
    ErroResponseDTO corpo = ErroResponseDTO.builder()
        .status(status)
        .mensagem(mensagem)
        .caminho(req.getRequestURI())
        .campos(campos)
        .build();
    return ResponseEntity.status(status).body(corpo);
  }
  @ExceptionHandler(NoResourceFoundException.class)
  public ResponseEntity<ErroResponseDTO> rotaInexistente(NoResourceFoundException ex,
                                                         HttpServletRequest req) {
    return resposta(HttpStatus.NOT_FOUND, "Recurso não encontrado: " + req.getRequestURI(), req, null);
  }
}