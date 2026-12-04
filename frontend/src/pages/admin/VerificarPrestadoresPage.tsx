import { useState } from "react";
import { Avatar, Cabecalho, Carregando, Erro, Selo } from "../../components/ui";
import { useCarregar } from "../../hooks/useCarregar";
import { mensagemDeErro } from "../../services/api";
import { definirVerificacao } from "../../services/adminService";
import { carregarCadastros } from "../../services/cadastros";
import { ativarPerfil, buscarPrestadores } from "../../services/prestadorService";
import type { PrestadorBuscaAPI } from "../../types/api";

type Aba = "pendentes" | "verificados" | "todos";

const completo = (p: PrestadorBuscaAPI) => p.verificadoAntecedentes && p.verificadoTecnico;

export default function VerificarPrestadoresPage() {
    const [aba, setAba] = useState<Aba>("pendentes");
    const [escolhido, setEscolhido] = useState<string | null>(null);
    const [erroAcao, setErroAcao] = useState<string | null>(null);

    const { dados, erro, carregando, recarregar } = useCarregar(async () => {
        const [prestadores, cadastros] = await Promise.all([
            buscarPrestadores({ apenasAtivos: false }),
            carregarCadastros(),
        ]);
        return { prestadores, cadastros };
    }, []);

    async function executar(fn: () => Promise<unknown>) {
        setErroAcao(null);
        try {
            await fn();
            recarregar();
        } catch (e) {
            setErroAcao(mensagemDeErro(e));
        }
    }

    if (carregando) return <main className="admin-pagina"><Carregando /></main>;
    if (!dados) return <main className="admin-pagina"><Erro mensagem={erro} /></main>;
    const { prestadores, cadastros } = dados;

    const lista = prestadores.filter((p) =>
        aba === "todos" ? true : aba === "pendentes" ? !completo(p) : completo(p));
    const atual = prestadores.find((p) => p.id === escolhido) ?? lista[0];
    const usuario = atual ? cadastros.usuarios.get(atual.usuarioId) : undefined;
    const pontos = (p: PrestadorBuscaAPI) => Number(p.verificadoAntecedentes) + Number(p.verificadoTecnico);

    return (
        <main className="admin-pagina">
            <Cabecalho titulo="Verificar prestadores" />
            <div className="chips" style={{ marginBottom: 16 }}>
                {(["pendentes", "verificados", "todos"] as Aba[]).map((a) => (
                    <button key={a} className={aba === a ? "chip ativo" : "chip"} onClick={() => setAba(a)}>
                        {a === "pendentes" ? `Pendentes (${prestadores.filter((p) => !completo(p)).length})`
                            : a === "verificados" ? "Verificados" : "Todos"}
                    </button>
                ))}
            </div>
            <Erro mensagem={erroAcao} />
            {lista.length === 0 ? <p className="vazio">Nenhum prestador nesta aba.</p> : (
                <div className="admin-duas">
                    <div className="lista-selecao">
                        {lista.map((p) => (
                            <button key={p.id} className={p.id === atual?.id ? "item-selecao ativo" : "item-selecao"}
                                    onClick={() => setEscolhido(p.id)}>
                                <Avatar nome={p.usuarioNome} tamanho="pequeno" />
                                <span className="grow"><strong>{p.usuarioNome}</strong><small>{p.categorias.map((c) => c.categoriaNome).join(", ") || "Sem categorias"}</small></span>
                                <Selo classe={pontos(p) === 2 ? "verde" : "amarelo"}>{pontos(p)}/2</Selo>
                            </button>
                        ))}
                    </div>

                    {atual && (
                        <div className="coluna">
                            <section className="cartao">
                                <div className="cabecalho">
                                    <div className="resumo-prestador">
                                        <Avatar nome={atual.usuarioNome} tamanho="grande" />
                                        <div>
                                            <h3>{atual.usuarioNome}</h3>
                                            <p className="suave">{usuario?.email} · {usuario?.telefone}</p>
                                            <p className="suave">Atende até {atual.raioAtendimentoKm} km</p>
                                        </div>
                                    </div>
                                    <label className="interruptor">
                                        <span className="suave">Perfil</span>
                                        <button type="button" role="switch" aria-checked={atual.ativo}
                                                className={atual.ativo ? "chave ligada" : "chave"}
                                                onClick={() => executar(() => ativarPerfil(atual.id, !atual.ativo))} />
                                        <strong className={atual.ativo ? "verde-texto" : "suave"}>{atual.ativo ? "Ativo" : "Oculto"}</strong>
                                    </label>
                                </div>
                                <hr />
                                <label className="rotulo">Biografia</label>
                                <p className="suave">{atual.biografia ?? "Sem biografia."}</p>
                            </section>

                            <div className="grade-2">
                                <section className="cartao">
                                    <h3>🛡️ Antecedentes criminais</h3>
                                    <Selo classe={atual.verificadoAntecedentes ? "verde" : "amarelo"}>{atual.verificadoAntecedentes ? "Verificado" : "Em análise"}</Selo>
                                    <div className="botoes-linha">
                                        {atual.verificadoAntecedentes
                                            ? <button className="btn-perigo" onClick={() => executar(() => definirVerificacao(atual.id, false, atual.verificadoTecnico))}>Revogar</button>
                                            : <button className="btn-verde" onClick={() => executar(() => definirVerificacao(atual.id, true, atual.verificadoTecnico))}>✔ Aprovar</button>}
                                    </div>
                                </section>
                                <section className="cartao">
                                    <h3>📄 Qualificação técnica</h3>
                                    <Selo classe={atual.verificadoTecnico ? "verde" : "amarelo"}>{atual.verificadoTecnico ? "Verificado" : "Em análise"}</Selo>
                                    <div className="botoes-linha">
                                        {atual.verificadoTecnico
                                            ? <button className="btn-perigo" onClick={() => executar(() => definirVerificacao(atual.id, atual.verificadoAntecedentes, false))}>Revogar</button>
                                            : <button className="btn-verde" onClick={() => executar(() => definirVerificacao(atual.id, atual.verificadoAntecedentes, true))}>✔ Aprovar</button>}
                                    </div>
                                </section>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </main>
    );
}
