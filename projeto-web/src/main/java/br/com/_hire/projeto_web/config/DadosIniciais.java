package br.com._hire.projeto_web.config;

import br.com._hire.projeto_web.entity.Categoria;
import br.com._hire.projeto_web.entity.ChatConversa;
import br.com._hire.projeto_web.entity.HistoricoStatus;
import br.com._hire.projeto_web.entity.PerfilPrestador;
import br.com._hire.projeto_web.entity.PrestadorCategoria;
import br.com._hire.projeto_web.entity.SolicitacaoOrcamento;
import br.com._hire.projeto_web.entity.Usuario;
import br.com._hire.projeto_web.enums.StatusOrcamento;
import br.com._hire.projeto_web.factory.AdministradorFactory;
import br.com._hire.projeto_web.factory.UsuarioComumFactory;
import br.com._hire.projeto_web.factory.UsuarioFactory;
import br.com._hire.projeto_web.repository.CategoriaRepository;
import br.com._hire.projeto_web.repository.ChatConversaRepository;
import br.com._hire.projeto_web.repository.HistoricoStatusRepository;
import br.com._hire.projeto_web.repository.PerfilPrestadorRepository;
import br.com._hire.projeto_web.repository.PrestadorCategoriaRepository;
import br.com._hire.projeto_web.repository.SolicitacaoOrcamentoRepository;
import br.com._hire.projeto_web.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

import static br.com._hire.projeto_web.enums.StatusOrcamento.*;

@Slf4j
@Component
@RequiredArgsConstructor
public class DadosIniciais implements CommandLineRunner {

  private static final String SENHA_PADRAO = "senha12345";

  private final UsuarioRepository usuarioRepository;
  private final PerfilPrestadorRepository perfilPrestadorRepository;
  private final CategoriaRepository categoriaRepository;
  private final PrestadorCategoriaRepository prestadorCategoriaRepository;
  private final ChatConversaRepository conversaRepository;
  private final SolicitacaoOrcamentoRepository orcamentoRepository;
  private final HistoricoStatusRepository historicoRepository;
  private final UsuarioComumFactory usuarioComumFactory;
  private final AdministradorFactory administradorFactory;

  @Override
  @Transactional
  public void run(String... args) {
    usuario(administradorFactory, "Administrador", "admin@4hire.com", "81900000001", "00000000001");
    Usuario diego = usuario("Diego Torres", "diego@4hire.com", "81900000002", "00000000002");
    Usuario joao = usuario("João Eletricista", "joao@4hire.com", "81900000003", "00000000003");
    Usuario ana = usuario("Ana Encanadora", "ana@4hire.com", "81900000004", "00000000004");

    PerfilPrestador perfilJoao = perfil(joao, "Eletricista residencial com 10 anos de experiência.", 20);
    PerfilPrestador perfilAna = perfil(ana, "Encanadora, atende reparos e instalações.", 15);

    Categoria casa = categoria("Reparos domésticos", null);
    Categoria eletricista = categoria("Eletricista", casa);
    Categoria encanador = categoria("Encanador", casa);
    categoria("Pintor", casa);

    vincular(perfilJoao, eletricista, "150.00");
    vincular(perfilAna, encanador, "120.00");

    ChatConversa conversa = conversa(diego, perfilJoao);
    orcamentoConcluido(diego, perfilJoao, eletricista, conversa);

    log.info("Dados iniciais prontos. Senha dos usuários de teste: {}", SENHA_PADRAO);
  }

  private Usuario usuario(String nome, String email, String telefone, String cpf) {
    return usuario(usuarioComumFactory, nome, email, telefone, cpf);
  }

  /** A fábrica recebida decide o perfil; a senha já sai em hash (Factory Method). */
  private Usuario usuario(UsuarioFactory fabrica, String nome, String email,
                          String telefone, String cpf) {
    return usuarioRepository.findByEmail(email).orElseGet(() ->
        usuarioRepository.save(fabrica.criar(nome, email, SENHA_PADRAO, telefone, cpf)));
  }

  private PerfilPrestador perfil(Usuario usuario, String biografia, int raioKm) {
    return perfilPrestadorRepository.findByUsuarioId(usuario.getId()).orElseGet(() -> {
      PerfilPrestador p = new PerfilPrestador();
      p.setUsuario(usuario);
      p.setBiografia(biografia);
      p.setAtivo(true);
      p.setLatitudeBase(new BigDecimal("-8.047600"));
      p.setLongitudeBase(new BigDecimal("-34.877000"));
      p.setRaioAtendimentoKm(raioKm);
      return perfilPrestadorRepository.save(p);
    });
  }

  private Categoria categoria(String nome, Categoria pai) {
    return categoriaRepository.findByNome(nome).orElseGet(() -> {
      Categoria c = new Categoria();
      c.setNome(nome);
      c.setCategoriaPai(pai);
      return categoriaRepository.save(c);
    });
  }

  private void vincular(PerfilPrestador perfil, Categoria categoria, String preco) {
    if (prestadorCategoriaRepository
        .existsByPerfilPrestadorIdAndCategoriaId(perfil.getId(), categoria.getId())) {
      return;
    }
    PrestadorCategoria pc = new PrestadorCategoria();
    pc.setPerfilPrestador(perfil);
    pc.setCategoria(categoria);
    pc.setPrecoBaseCategoria(new BigDecimal(preco));
    prestadorCategoriaRepository.save(pc);
  }

  private ChatConversa conversa(Usuario cliente, PerfilPrestador perfil) {
    return conversaRepository
        .findByClienteIdAndPerfilPrestadorId(cliente.getId(), perfil.getId())
        .orElseGet(() -> {
          ChatConversa c = new ChatConversa();
          c.setCliente(cliente);
          c.setPerfilPrestador(perfil);
          return conversaRepository.save(c);
        });
  }

  private void orcamentoConcluido(Usuario cliente, PerfilPrestador perfil,
                                  Categoria categoria, ChatConversa conversa) {
    if (orcamentoRepository.existsByConversaId(conversa.getId())) {
      return;
    }
    SolicitacaoOrcamento o = new SolicitacaoOrcamento();
    o.setCliente(cliente);
    o.setPerfilPrestador(perfil);
    o.setCategoria(categoria);
    o.setConversa(conversa);
    o.setDescricaoServico("Trocar a fiação da cozinha");
    o.setEnderecoTexto("Rua das Flores, 100, Recife");
    o.setValorVisitaTecnica(new BigDecimal("50.00"));
    o.setValorMaoDeObra(new BigDecimal("200.00"));
    o.setTaxaPlataforma(new BigDecimal("25.00"));
    o.setStatusAtual(CONCLUIDO);
    o = orcamentoRepository.save(o);

    Usuario prestador = perfil.getUsuario();
    historico(o, null, SOLICITADO, cliente);
    historico(o, SOLICITADO, ORCADO, prestador);
    historico(o, ORCADO, ACEITO, cliente);
    historico(o, ACEITO, AGENDADO, prestador);
    historico(o, AGENDADO, EM_ANDAMENTO, prestador);
    historico(o, EM_ANDAMENTO, CONCLUIDO, prestador);
  }

  private void historico(SolicitacaoOrcamento o, StatusOrcamento anterior,
                         StatusOrcamento novo, Usuario autor) {
    HistoricoStatus h = new HistoricoStatus();
    h.setOrcamento(o);
    h.setStatusAnterior(anterior);
    h.setStatusNovo(novo);
    h.setAlteradoPor(autor);
    historicoRepository.save(h);
  }
}