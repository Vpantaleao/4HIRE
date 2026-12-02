package br.com._hire.projeto_web.strategy.ordenacao;

import br.com._hire.projeto_web.dto.PrestadorBuscaDTO;
import org.springframework.stereotype.Component;

import java.util.Comparator;

/** Menor preço base primeiro; quem não tem preço cadastrado vai para o fim. */
@Component
public class OrdenacaoPorPreco implements CriterioOrdenacaoPrestadores {

    @Override
    public String chave() {
        return "preco";
    }

    @Override
    public Comparator<PrestadorBuscaDTO> comparador() {
        return Comparator.comparing(PrestadorBuscaDTO::precoBase,
                        Comparator.nullsLast(Comparator.naturalOrder()))
                .thenComparing(OrdenacaoPorNome.POR_NOME);
    }
}
