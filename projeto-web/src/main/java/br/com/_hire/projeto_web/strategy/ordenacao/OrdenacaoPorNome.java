package br.com._hire.projeto_web.strategy.ordenacao;

import br.com._hire.projeto_web.dto.PrestadorBuscaDTO;
import org.springframework.stereotype.Component;

import java.util.Comparator;

/** Ordem alfabética pelo nome do prestador (critério padrão). */
@Component
public class OrdenacaoPorNome implements CriterioOrdenacaoPrestadores {

    public static final String CHAVE = "nome";

    /** Também usado como desempate pelos outros critérios. */
    static final Comparator<PrestadorBuscaDTO> POR_NOME =
            Comparator.comparing(PrestadorBuscaDTO::usuarioNome, String.CASE_INSENSITIVE_ORDER);

    @Override
    public String chave() {
        return CHAVE;
    }

    @Override
    public Comparator<PrestadorBuscaDTO> comparador() {
        return POR_NOME;
    }
}
