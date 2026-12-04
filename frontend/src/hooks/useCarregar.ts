import { type DependencyList, useEffect, useState } from "react";
import { mensagemDeErro } from "../services/api";

// Busca dados quando as dependências mudam. `carregando` é verdadeiro até a
// primeira resposta; `recarregar()` busca de novo sem apagar o que já está na tela.
export function useCarregar<T>(buscar: () => Promise<T>, deps: DependencyList) {
    const [dados, setDados] = useState<T | null>(null);
    const [erro, setErro] = useState<string | null>(null);
    const [versao, setVersao] = useState(0);

    useEffect(() => {
        let ativo = true;
        buscar()
            .then((d) => {
                if (ativo) {
                    setDados(d);
                    setErro(null);
                }
            })
            .catch((e) => {
                if (ativo) setErro(mensagemDeErro(e));
            });
        return () => {
            ativo = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [...deps, versao]);

    return {
        dados,
        erro,
        carregando: dados === null && erro === null,
        recarregar: () => setVersao((v) => v + 1),
    };
}
