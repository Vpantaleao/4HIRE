import { useState } from "react";
import { usePrestador } from "../../hooks/usePrestador";
import { Avatar, Cabecalho, Carregando, Erro, Estrelas } from "../../components/ui";
import { useCarregar } from "../../hooks/useCarregar";
import { dataBR } from "../../lib/format";
import { avaliacoesDoPrestador } from "../../services/avaliacaoService";
import { carregarCadastros } from "../../services/cadastros";
import { orcamentosDoPrestador } from "../../services/orcamentoService";

export default function AvaliacoesPage() {
    const { perfil } = usePrestador();
    const [ordem, setOrdem] = useState<"recentes" | "menores">("recentes");

    const { dados, erro, carregando } = useCarregar(async () => {
        const [avaliacoes, pedidos, cadastros] = await Promise.all([
            avaliacoesDoPrestador(perfil.id),
            orcamentosDoPrestador(perfil.id),
            carregarCadastros(),
        ]);
        return { avaliacoes, pedidos, cadastros };
    }, [perfil.id]);

    if (carregando) return <main className="pagina"><Carregando /></main>;
    if (!dados) return <main className="pagina"><Erro mensagem={erro} /></main>;
    const { avaliacoes, pedidos, cadastros } = dados;

    const total = avaliacoes.length;
    const media = total ? avaliacoes.reduce((s, a) => s + a.nota, 0) / total : 0;
    const contagem = [5, 4, 3, 2, 1].map((n) => ({ n, qtd: avaliacoes.filter((a) => a.nota === n).length }));
    const lista = [...avaliacoes].sort((a, b) =>
        ordem === "recentes" ? b.dataAvaliacao.localeCompare(a.dataAvaliacao) : a.nota - b.nota);

    return (
        <main className="pagina">
            <Cabecalho titulo="Avaliações recebidas" subtitulo="O que os clientes dizem dos seus serviços." />
            <div className="avaliacoes">
                <section className="cartao centro-texto">
                    <div className="nota-gigante">{media.toFixed(1).replace(".", ",")}</div>
                    <Estrelas nota={media} />
                    <p className="suave">{total} avaliações</p>
                    {contagem.map(({ n, qtd }) => (
                        <div className="barra-nota" key={n}>
                            <span>{n} ★</span>
                            <div className="trilho"><div style={{ width: total ? `${(qtd / total) * 100}%` : 0 }} /></div>
                            <span>{qtd}</span>
                        </div>
                    ))}
                </section>
                <section className="cartao">
                    <div className="cabecalho">
                        <h3>💬 Comentários</h3>
                        <div className="chips">
                            <button className={ordem === "recentes" ? "chip ativo" : "chip"} onClick={() => setOrdem("recentes")}>Mais recentes</button>
                            <button className={ordem === "menores" ? "chip ativo" : "chip"} onClick={() => setOrdem("menores")}>Menores notas</button>
                        </div>
                    </div>
                    {lista.length === 0 && <p className="suave">Nenhuma avaliação ainda.</p>}
                    {lista.map((a) => {
                        const nome = cadastros.usuarios.get(a.avaliadorId)?.nome ?? "Cliente";
                        const servico = pedidos.find((p) => p.id === a.orcamentoId)?.descricaoServico;
                        return (
                            <div className="comentario" key={a.id}>
                                <Avatar nome={nome} />
                                <div className="grow">
                                    <div className="linha-valor"><strong>{nome}</strong><small className="suave">{dataBR(a.dataAvaliacao)}</small></div>
                                    <Estrelas nota={a.nota} />{servico && <small className="suave"> · {servico}</small>}
                                    {a.comentario && <p>{a.comentario}</p>}
                                </div>
                            </div>
                        );
                    })}
                </section>
            </div>
        </main>
    );
}
