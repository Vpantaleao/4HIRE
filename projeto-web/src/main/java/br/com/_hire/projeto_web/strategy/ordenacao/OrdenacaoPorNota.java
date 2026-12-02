package br.com._hire.projeto_web.strategy.ordenacao;

import br.com._hire.projeto_web.dto.PrestadorBuscaDTO;
import org.springframework.stereotype.Component;

import java.util.Comparator;

/** Melhor avaliados primeiro; no empate, quem tem mais avaliações e depois o nome. */
@Component
public class OrdenacaoPorNota implements CriterioOrdenacaoPrestadores {

    @Override
    public String chave() {
        return "nota";
    }

    @Override
    public Comparator<PrestadorBuscaDTO> comparador() {
        return Comparator.comparingDouble(PrestadorBuscaDTO::mediaAvaliacao).reversed()
                .thenComparing(Comparator.comparingLong(PrestadorBuscaDTO::totalAvaliacoes).reversed())
                .thenComparing(OrdenacaoPorNome.POR_NOME);
    }
}
