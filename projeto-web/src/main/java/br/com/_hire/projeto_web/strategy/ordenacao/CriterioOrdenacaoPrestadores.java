package br.com._hire.projeto_web.strategy.ordenacao;

import br.com._hire.projeto_web.dto.PrestadorBuscaDTO;

import java.util.Comparator;

/**
 * Padrão Strategy: um critério de ordenação do resultado da busca de prestadores.
 * Cada implementação é uma regra intercambiável, escolhida pelo parâmetro {@code ordenarPor}.
 * Para criar um critério novo basta adicionar uma classe {@code @Component}; a busca não muda.
 */
public interface CriterioOrdenacaoPrestadores {

    /** Valor aceito em {@code ordenarPor} (ex.: "nota"). */
    String chave();

    Comparator<PrestadorBuscaDTO> comparador();
}
