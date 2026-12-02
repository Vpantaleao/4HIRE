package br.com._hire.projeto_web.strategy.ordenacao;

import br.com._hire.projeto_web.dto.PrestadorBuscaDTO;
import org.springframework.stereotype.Component;

import java.text.Collator;
import java.util.Comparator;
import java.util.Locale;

/** Ordem alfabética pelo nome do prestador (critério padrão). */
@Component
public class OrdenacaoPorNome implements CriterioOrdenacaoPrestadores {

    public static final String CHAVE = "nome";

    /**
     * Também usado como desempate pelos outros critérios.
     * O Collator pt-BR ordena "Ângela" junto de "Ana" (comparar por código de caractere a jogaria depois de "Zé").
     */
    static final Comparator<PrestadorBuscaDTO> POR_NOME =
            Comparator.comparing(PrestadorBuscaDTO::usuarioNome, Collator.getInstance(Locale.of("pt", "BR")));

    @Override
    public String chave() {
        return CHAVE;
    }

    @Override
    public Comparator<PrestadorBuscaDTO> comparador() {
        return POR_NOME;
    }
}
