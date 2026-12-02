package br.com._hire.projeto_web.event;

import br.com._hire.projeto_web.entity.Mensagem;
import br.com._hire.projeto_web.repository.ChatConversaRepository;
import br.com._hire.projeto_web.repository.MensagemRepository;
import br.com._hire.projeto_web.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class OrcamentoStatusListener {

  private final MensagemRepository mensagemRepository;
  private final ChatConversaRepository conversaRepository;
  private final UsuarioRepository usuarioRepository;

  @EventListener
  public void aoAlterarStatus(OrcamentoStatusAlterado evento) {
    Mensagem m = new Mensagem();
    m.setConversa(conversaRepository.getReferenceById(evento.conversaId()));
    m.setRemetente(usuarioRepository.getReferenceById(evento.alteradoPorId()));
    m.setConteudoTexto("[Sistema] Orçamento: " + evento.statusAnterior()
        + " → " + evento.statusNovo());
    mensagemRepository.save(m);
  }
}