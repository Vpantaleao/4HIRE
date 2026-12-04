import { type FormEvent, useState } from "react";
import { Cabecalho, Carregando, Erro } from "../../components/ui";
import { useCarregar } from "../../hooks/useCarregar";
import { mensagemDeErro } from "../../services/api";
import { atualizarCategoria, criarCategoria, excluirCategoria } from "../../services/adminService";
import { arvoreCategorias, listarCategorias } from "../../services/prestadorService";
import type { CategoriaAPI } from "../../types/api";

interface Edicao {
    id: number | null; // null = nova
    nome: string;
    descricao: string;
    paiId: number | "";
}

export default function CategoriasPage() {
    const [edicao, setEdicao] = useState<Edicao | null>(null);
    const [erroAcao, setErroAcao] = useState<string | null>(null);

    const { dados, erro, carregando, recarregar } = useCarregar(async () => {
        const [arvore, planas] = await Promise.all([arvoreCategorias(), listarCategorias()]);
        return { arvore, planas };
    }, []);

    function editar(c: CategoriaAPI) {
        setEdicao({ id: c.id, nome: c.nome, descricao: c.descricao ?? "", paiId: c.categoriaPaiId ?? "" });
    }

    async function salvar(e: FormEvent) {
        e.preventDefault();
        if (!edicao) return;
        setErroAcao(null);
        const corpo = {
            nome: edicao.nome,
            descricao: edicao.descricao,
            categoriaPaiId: edicao.paiId === "" ? null : edicao.paiId,
        };
        try {
            if (edicao.id === null) await criarCategoria(corpo);
            else await atualizarCategoria(edicao.id, corpo);
            setEdicao(null);
            recarregar();
        } catch (err) {
            setErroAcao(mensagemDeErro(err));
        }
    }

    async function excluir(c: CategoriaAPI) {
        if (!window.confirm(`Excluir a categoria "${c.nome}"?`)) return;
        setErroAcao(null);
        try {
            await excluirCategoria(c.id);
            recarregar();
        } catch (err) {
            setErroAcao(mensagemDeErro(err));
        }
    }

    if (carregando) return <main className="admin-pagina"><Carregando /></main>;
    if (!dados) return <main className="admin-pagina"><Erro mensagem={erro} /></main>;
    const { arvore, planas } = dados;
    const plana = (id: number) => planas.find((c) => c.id === id)!;

    return (
        <main className="admin-pagina">
            <Cabecalho titulo="Categorias" />
            <div className="admin-duas">
                <section className="cartao">
                    <div className="cabecalho">
                        <h3>📁 Árvore de categorias</h3>
                        <button className="btn-azul" onClick={() => setEdicao({ id: null, nome: "", descricao: "", paiId: "" })}>+ Nova categoria</button>
                    </div>
                    {arvore.map((raiz) => (
                        <div key={raiz.id}>
                            <div className="linha-arvore raiz">
                                <strong>{raiz.nome}</strong>
                                <small className="suave">{raiz.subcategorias.length} sub</small>
                                <button className="btn-mini" onClick={() => editar(plana(raiz.id))}>✎</button>
                                <button className="btn-perigo mini" onClick={() => excluir(plana(raiz.id))}>🗑</button>
                            </div>
                            {raiz.subcategorias.map((s) => (
                                <div key={s.id} className="linha-arvore filha">
                                    <span>↳ {s.nome}</span>
                                    <button className="btn-mini" onClick={() => editar(plana(s.id))}>✎</button>
                                    <button className="btn-perigo mini" onClick={() => excluir(plana(s.id))}>🗑</button>
                                </div>
                            ))}
                        </div>
                    ))}
                </section>

                <div className="coluna">
                    {edicao && (
                        <form className="cartao destaque" onSubmit={salvar}>
                            <h3>{edicao.id === null ? "Nova categoria" : "Editar categoria"}</h3>
                            <label className="rotulo">Nome</label>
                            <input value={edicao.nome} required onChange={(e) => setEdicao({ ...edicao, nome: e.target.value })} />
                            <label className="rotulo">Descrição</label>
                            <textarea rows={3} value={edicao.descricao} onChange={(e) => setEdicao({ ...edicao, descricao: e.target.value })} />
                            <label className="rotulo">Categoria pai</label>
                            <select value={edicao.paiId} onChange={(e) => setEdicao({ ...edicao, paiId: e.target.value ? Number(e.target.value) : "" })}>
                                <option value="">(nenhuma — categoria raiz)</option>
                                {planas.filter((c) => c.id !== edicao.id).map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
                            </select>
                            <Erro mensagem={erroAcao} />
                            <div className="botoes-linha">
                                <button className="btn-primario largo">Salvar</button>
                                <button type="button" className="btn-contorno" onClick={() => setEdicao(null)}>Cancelar</button>
                            </div>
                        </form>
                    )}
                    {!edicao && <Erro mensagem={erroAcao} />}
                    <section className="cartao perigo">
                        <h3 className="vermelho-texto">ⓘ Antes de excluir</h3>
                        <p className="suave">Uma categoria com subcategorias ou prestadores vinculados não pode ser excluída. Mova ou exclua os itens dela primeiro.</p>
                    </section>
                </div>
            </div>
        </main>
    );
}
