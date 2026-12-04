import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Avatar, Erro, Selo } from "../components/ui";
import { useCarregar } from "../hooks/useCarregar";
import { moeda } from "../lib/format";
import {
    arvoreCategorias,
    buscarPrestadores,
    type FiltroBusca,
} from "../services/prestadorService";
import type { CategoriaArvoreAPI } from "../types/api";

function acharNo(nos: CategoriaArvoreAPI[], id: number): CategoriaArvoreAPI | undefined {
    for (const no of nos) {
        if (no.id === id) return no;
        const filho = acharNo(no.subcategorias, id);
        if (filho) return filho;
    }
    return undefined;
}

export default function CategoriaPage() {
    const { id } = useParams<{ id: string }>();
    const categoriaId = Number(id);
    const [sub, setSub] = useState<number | null>(null);
    const [ordem, setOrdem] = useState<NonNullable<FiltroBusca["ordenarPor"]>>("nota");
    const [soVerificados, setSoVerificados] = useState(false);

    const arvore = useCarregar(arvoreCategorias, []);
    const categoria = useMemo(
        () => acharNo(arvore.dados ?? [], categoriaId),
        [arvore.dados, categoriaId],
    );
    const lista = useCarregar(
        () => buscarPrestadores({ categoriaId: sub ?? categoriaId, ordenarPor: ordem }),
        [categoriaId, sub, ordem],
    );

    const visiveis = (lista.dados ?? []).filter((p) => !soVerificados || p.verificadoAntecedentes);

    return (
        <main className="pagina">
            <Link to="/" className="btn-voltar">← Voltar para Início</Link>
            <h1 className="titulo" style={{ marginTop: 20 }}>{categoria?.nome ?? "Categoria"}</h1>
            {categoria?.descricao && <p className="suave">{categoria.descricao}</p>}

            <div className="barra-filtros">
                <div className="chips">
                    <button className={sub === null ? "chip ativo" : "chip"} onClick={() => setSub(null)}>
                        Todas
                    </button>
                    {categoria?.subcategorias.map((s) => (
                        <button
                            key={s.id}
                            className={sub === s.id ? "chip ativo" : "chip"}
                            onClick={() => setSub(s.id)}
                        >
                            {s.nome}
                        </button>
                    ))}
                </div>
                <div className="chips">
                    <button
                        className={soVerificados ? "chip ativo" : "chip"}
                        onClick={() => setSoVerificados((v) => !v)}
                    >
                        Só verificados
                    </button>
                    <select value={ordem} onChange={(e) => setOrdem(e.target.value as typeof ordem)}>
                        <option value="nota">Ordenar: melhor avaliação</option>
                        <option value="preco">Ordenar: menor preço</option>
                        <option value="nome">Ordenar: nome</option>
                    </select>
                </div>
            </div>

            <Erro mensagem={lista.erro} />
            {!lista.erro && !lista.carregando && visiveis.length === 0 && (
                <p className="vazio">Nenhum prestador encontrado.</p>
            )}

            <div className="grade-lista">
                {visiveis.map((p) => (
                    <div key={p.id} className="cartao-prestador">
                        <Avatar nome={p.usuarioNome} tamanho="grande" />
                        <div className="info">
                            <strong>
                                {p.usuarioNome}{" "}
                                {p.verificadoAntecedentes ? (
                                    <Selo classe="verde">Verificado</Selo>
                                ) : (
                                    <Selo classe="cinza">Em verificação</Selo>
                                )}
                            </strong>
                            <p className="suave">{p.categorias.map((c) => c.categoriaNome).join(", ")}</p>
                            <p className="nota">
                                <span className="estrela">★</span> {p.mediaAvaliacao.toFixed(1)} (
                                {p.totalAvaliacoes}) · atende até {p.raioAtendimentoKm} km
                            </p>
                        </div>
                        <div className="preco">
                            <small>a partir de</small>
                            <strong>{moeda(p.precoBase)}</strong>
                            <Link to={`/prestadores/${p.id}`} className="btn-azul">Ver perfil</Link>
                        </div>
                    </div>
                ))}
            </div>
        </main>
    );
}
