package br.com._hire.projeto_web.strategy.ordenacao;

import br.com._hire.projeto_web.dto.PrestadorBuscaDTO;
import br.com._hire.projeto_web.exception.RegraNegocioException;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;

/**
 * Contexto do Strategy: recebe do Spring todas as estratégias de ordenação
 * e escolhe a que corresponde ao {@code ordenarPor} pedido na busca.
 */
@Component
public class CriteriosOrdenacao {

    private final Map<String, CriterioOrdenacaoPrestadores> porChave = new TreeMap<>();

    public CriteriosOrdenacao(List<CriterioOrdenacaoPrestadores> criterios) {
        for (CriterioOrdenacaoPrestadores criterio : criterios) {
            CriterioOrdenacaoPrestadores anterior = porChave.put(normalizar(criterio.chave()), criterio);
            if (anterior != null) {
                throw new IllegalStateException("Critério de ordenação duplicado: " + criterio.chave());
            }
        }
        if (!porChave.containsKey(OrdenacaoPorNome.CHAVE)) {
            throw new IllegalStateException("O critério padrão '" + OrdenacaoPorNome.CHAVE + "' é obrigatório");
        }
    }

    /** Vazio ou nulo usa o critério padrão (nome); chave desconhecida gera 400. */
    public CriterioOrdenacaoPrestadores obter(String chave) {
        if (chave == null || chave.isBlank()) {
            return porChave.get(OrdenacaoPorNome.CHAVE);
        }
        CriterioOrdenacaoPrestadores criterio = porChave.get(normalizar(chave));
        if (criterio == null) {
            throw new RegraNegocioException("Valor inválido para 'ordenarPor': '" + chave
                    + "'. Use um destes: " + String.join(", ", porChave.keySet()));
        }
        return criterio;
    }

    // a mesma regra vale para a chave registrada e para a recebida na requisição
    private static String normalizar(String chave) {
        return chave.trim().toLowerCase(Locale.ROOT);
    }

    public List<PrestadorBuscaDTO> ordenar(List<PrestadorBuscaDTO> prestadores, String chave) {
        return prestadores.stream().sorted(obter(chave).comparador()).toList();
    }
}
