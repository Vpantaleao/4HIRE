import { type FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { usePrestador } from "../../hooks/usePrestador";
import { Carregando, Erro, Selo } from "../../components/ui";
import { useCarregar } from "../../hooks/useCarregar";
import { moeda } from "../../lib/format";
import { mensagemDeErro } from "../../services/api";
import {
    atualizarPerfil,
    atualizarPreco,
    categoriasDoPrestador,
    desvincularCategoria,
    listarCategorias,
    vincularCategoria,
} from "../../services/prestadorService";

export default function PerfilProfissionalPage() {
    const { perfil, recarregarPerfil } = usePrestador();
    const [biografia, setBiografia] = useState(perfil.biografia ?? "");
    const [raio, setRaio] = useState(String(perfil.raioAtendimentoKm));
    const [msg, setMsg] = useState<string | null>(null);
    const [erro, setErro] = useState<string | null>(null);
    const [novaCat, setNovaCat] = useState<number | "">("");
    const [novoPreco, setNovoPreco] = useState("");

    const { dados, carregando, recarregar } = useCarregar(async () => {
        const [vinculadas, todas] = await Promise.all([
            categoriasDoPrestador(perfil.id),
            listarCategorias(),
        ]);
        return { vinculadas, todas };
    }, [perfil.id]);

    async function executar(fn: () => Promise<unknown>, ok?: string) {
        setErro(null);
        setMsg(null);
        try {
            await fn();
            if (ok) setMsg(ok);
        } catch (e) {
            setErro(mensagemDeErro(e));
        }
    }

    async function salvar(e: FormEvent) {
        e.preventDefault();
        await executar(async () => {
            await atualizarPerfil(perfil.id, { biografia, raioAtendimentoKm: Number(raio) }, perfil);
            recarregarPerfil();
        }, "Perfil salvo.");
    }

    async function trocarPreco(categoriaId: number, atual: number | null) {
        const resposta = window.prompt("Novo preço base (R$):", String(atual ?? 0));
        if (resposta === null) return;
        await executar(async () => {
            await atualizarPreco(perfil.id, categoriaId, Number(resposta.replace(",", ".")));
            recarregar();
        });
    }

    async function adicionar() {
        if (novaCat === "") return;
        await executar(async () => {
            await vincularCategoria(perfil.id, novaCat, Number(novoPreco || 0));
            setNovaCat("");
            setNovoPreco("");
            recarregar();
        });
    }

    if (carregando || !dados) return <main className="pagina"><Carregando /></main>;
    const { vinculadas, todas } = dados;
    const nomeDe = (id: number) => {
        const c = todas.find((x) => x.id === id);
        const pai = todas.find((x) => x.id === c?.categoriaPaiId);
        return pai ? `${pai.nome} › ${c?.nome}` : (c?.nome ?? "");
    };
    const disponiveis = todas.filter(
        (c) => !todas.some((o) => o.categoriaPaiId === c.id) && !vinculadas.some((v) => v.categoriaId === c.id),
    );

    return (
        <main className="pagina">
            <div className="cabecalho">
                <div>
                    <h1 className="titulo">Perfil profissional</h1>
                    <p className="suave">É isso que os clientes veem quando encontram você.</p>
                </div>
                <Link to={`/prestadores/${perfil.id}`} className="btn-contorno">👁 Ver como cliente</Link>
            </div>
            <Erro mensagem={erro} />
            {msg && <p className="ok">{msg}</p>}

            <div className="duas-colunas">
                <div className="coluna">
                    <form className="cartao" onSubmit={salvar}>
                        <h3>👤 Sobre você</h3>
                        <label className="rotulo">Biografia</label>
                        <textarea rows={5} value={biografia} onChange={(e) => setBiografia(e.target.value)} />
                        <label className="rotulo">Raio de atendimento (km)</label>
                        <input type="number" min={1} required value={raio} onChange={(e) => setRaio(e.target.value)} />
                        <div className="direita" style={{ marginTop: 12 }}><button className="btn-primario">Salvar alterações</button></div>
                    </form>

                    <section className="cartao">
                        <h3>🏷️ Serviços e preços base</h3>
                        <table className="tabela">
                            <thead><tr><th>Categoria</th><th>Preço base</th><th /></tr></thead>
                            <tbody>
                                {vinculadas.map((v) => (
                                    <tr key={v.categoriaId}>
                                        <td>{nomeDe(v.categoriaId)}</td>
                                        <td>{moeda(v.precoBaseCategoria)}</td>
                                        <td className="direita">
                                            <button className="btn-mini" onClick={() => trocarPreco(v.categoriaId, v.precoBaseCategoria)}>✎</button>{" "}
                                            <button className="btn-perigo mini" onClick={() => executar(async () => { await desvincularCategoria(perfil.id, v.categoriaId); recarregar(); })}>🗑</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {vinculadas.length === 0 && <p className="suave">Nenhuma categoria ainda.</p>}
                        <div className="linha-categoria" style={{ marginTop: 12 }}>
                            <select value={novaCat} onChange={(e) => setNovaCat(e.target.value ? Number(e.target.value) : "")}>
                                <option value="">Adicionar categoria...</option>
                                {disponiveis.map((c) => <option key={c.id} value={c.id}>{nomeDe(c.id)}</option>)}
                            </select>
                            <input type="number" min={0} step="0.01" placeholder="Preço base (R$)" value={novoPreco} onChange={(e) => setNovoPreco(e.target.value)} />
                            <button className="btn-mini" onClick={adicionar} disabled={novaCat === ""}>+ Adicionar</button>
                        </div>
                    </section>
                </div>

                <aside className="coluna">
                    <section className="cartao">
                        <h3>🛡️ Verificação</h3>
                        <div className="linha-valor"><span>Antecedentes criminais</span>
                            <Selo classe={perfil.verificadoAntecedentes ? "verde" : "amarelo"}>{perfil.verificadoAntecedentes ? "Verificado" : "Em análise"}</Selo></div>
                        <div className="linha-valor"><span>Qualificação técnica</span>
                            <Selo classe={perfil.verificadoTecnico ? "verde" : "amarelo"}>{perfil.verificadoTecnico ? "Verificado" : "Em análise"}</Selo></div>
                        <p className="fino">A verificação é feita pela equipe 4HIRE.</p>
                    </section>
                </aside>
            </div>
        </main>
    );
}
