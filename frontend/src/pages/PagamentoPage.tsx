import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Carregando, Erro, Selo, StatusBadge } from "../components/ui";
import { useCarregar } from "../hooks/useCarregar";
import { dataHoraBR, METODO, moeda, STATUS_PAGAMENTO } from "../lib/format";
import { mensagemDeErro } from "../services/api";
import { carregarCadastros } from "../services/cadastros";
import { buscarOrcamento } from "../services/orcamentoService";
import { criarPagamento, pagamentosDoOrcamento } from "../services/pagamentoService";
import type { MetodoPagamento } from "../types/api";

const OPCOES: { valor: MetodoPagamento; titulo: string; texto: string }[] = [
    { valor: "PIX", titulo: "PIX", texto: "Aprovação na hora" },
    { valor: "CARTAO_CREDITO", titulo: "Crédito", texto: "Cartão de crédito" },
    { valor: "CARTAO_DEBITO", titulo: "Débito", texto: "Cartão de débito" },
    { valor: "BOLETO", titulo: "Boleto", texto: "Boleto · vence em 3 dias" },
];

export default function PagamentoPage() {
    const { id = "" } = useParams<{ id: string }>();
    const [metodo, setMetodo] = useState<MetodoPagamento>("PIX");
    const [erroAcao, setErroAcao] = useState<string | null>(null);
    const [gerando, setGerando] = useState(false);

    const { dados, erro, carregando, recarregar } = useCarregar(async () => {
        const [pedido, pagamentos, cadastros] = await Promise.all([
            buscarOrcamento(id),
            pagamentosDoOrcamento(id),
            carregarCadastros(),
        ]);
        pagamentos.sort((a, b) => b.dataCriacao.localeCompare(a.dataCriacao));
        return { pedido, pagamentos, cadastros };
    }, [id]);

    async function gerar() {
        setGerando(true);
        setErroAcao(null);
        try {
            await criarPagamento(id, metodo);
            recarregar();
        } catch (e) {
            setErroAcao(mensagemDeErro(e));
        } finally {
            setGerando(false);
        }
    }

    // Enquanto houver pagamento PENDENTE, consulta o status a cada 3 s: quem confirma é o
    // gateway (webhook), então a tela precisa perceber sozinha quando virar PAGO ou FALHOU.
    const assinatura = dados?.pagamentos.map((p) => `${p.id}:${p.status}`).join(",") ?? "";
    const aguardando = dados?.pagamentos.some((p) => p.status === "PENDENTE") ?? false;
    useEffect(() => {
        if (!aguardando) return;
        const timer = window.setInterval(async () => {
            try {
                const atuais = await pagamentosDoOrcamento(id);
                atuais.sort((a, b) => b.dataCriacao.localeCompare(a.dataCriacao));
                if (atuais.map((p) => `${p.id}:${p.status}`).join(",") !== assinatura) recarregar();
            } catch {
                // falha momentânea de rede: tenta de novo no próximo ciclo
            }
        }, 3000);
        return () => window.clearInterval(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [aguardando, assinatura, id]);

    if (carregando) return <main className="pagina"><Carregando /></main>;
    if (!dados) return <main className="pagina"><Erro mensagem={erro} /></main>;
    const { pedido, pagamentos, cadastros } = dados;
    const prestador = cadastros.prestadores.get(pedido.perfilPrestadorId);
    const ativo = pagamentos.find((p) => p.status === "PENDENTE" || p.status === "PAGO");

    return (
        <main className="pagina">
            <Link to={`/pedidos/${id}`} className="btn-voltar">← Voltar para o pedido</Link>
            <h1 className="titulo" style={{ marginTop: 20 }}>Pagamento do serviço</h1>
            <p className="suave">
                {pedido.descricaoServico} · {prestador?.usuarioNome} · <StatusBadge status={pedido.statusAtual} />
            </p>

            <div className="duas-colunas" style={{ marginTop: 20 }}>
                <div className="coluna">
                    <section className="cartao">
                        <h3>💳 Forma de pagamento</h3>
                        {ativo?.status === "PAGO" ? (
                            <p className="aviso verde-claro">Pagamento confirmado em {dataHoraBR(ativo.dataPagamento)}. Obrigado!</p>
                        ) : (
                            <>
                                <div className="grade-2">
                                    {OPCOES.map((o) => (
                                        <label key={o.valor} className={metodo === o.valor ? "radio-cartao ativo" : "radio-cartao"}>
                                            <input type="radio" name="metodo" checked={metodo === o.valor}
                                                   onChange={() => setMetodo(o.valor)} />
                                            <span><strong>{o.titulo}</strong><small>{o.texto}</small></span>
                                        </label>
                                    ))}
                                </div>
                                <div className="aviso">🛡️ Pagamento protegido 4HIRE: o valor fica retido e só é repassado ao prestador depois que o serviço for concluído.</div>
                                <Erro mensagem={erroAcao} />
                                <button className="btn-primario largo" disabled={gerando || ativo?.status === "PENDENTE"} onClick={gerar}>
                                    {ativo?.status === "PENDENTE" ? "Aguardando confirmação do pagamento" : gerando ? "Gerando..." : `Gerar pagamento de ${moeda(pedido.valorTotal)}`}
                                </button>
                            </>
                        )}
                    </section>

                    <section className="cartao">
                        <h3>🕒 Pagamentos deste pedido</h3>
                        {pagamentos.length === 0 ? <p className="suave">Nenhum pagamento ainda.</p> : (
                            <table className="tabela">
                                <thead><tr><th>Método</th><th>Valor</th><th>Criado em</th><th>Pago em</th><th>Status</th></tr></thead>
                                <tbody>
                                    {pagamentos.map((p) => (
                                        <tr key={p.id}>
                                            <td>{METODO[p.metodo]}</td>
                                            <td>{moeda(p.valor)}</td>
                                            <td>{dataHoraBR(p.dataCriacao)}</td>
                                            <td>{dataHoraBR(p.dataPagamento)}</td>
                                            <td><Selo classe={STATUS_PAGAMENTO[p.status].classe}>{STATUS_PAGAMENTO[p.status].rotulo}</Selo></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                        <button className="btn-mini" style={{ marginTop: 12 }} onClick={recarregar}>Atualizar status</button>
                    </section>
                </div>

                <aside className="coluna">
                    <section className="cartao">
                        <h3>📄 Resumo</h3>
                        <div className="linha-valor"><span>Visita técnica</span><strong>{moeda(pedido.valorVisitaTecnica)}</strong></div>
                        <div className="linha-valor"><span>Mão de obra</span><strong>{moeda(pedido.valorMaoDeObra)}</strong></div>
                        <div className="linha-valor"><span>Taxa da plataforma</span><strong>{moeda(pedido.taxaPlataforma)}</strong></div>
                        <div className="linha-valor total"><span>Total</span><strong className="azul-texto grande-texto">{moeda(pedido.valorTotal)}</strong></div>
                    </section>
                    {ativo?.status === "PENDENTE" && (
                        <section className="cartao centro-texto">
                            <h3>{METODO[ativo.metodo]}</h3>
                            {ativo.transacaoGateway && (
                                <div className="copia-cola">
                                    <code>{ativo.transacaoGateway}</code>
                                    <button className="btn-mini" onClick={() => navigator.clipboard?.writeText(ativo.transacaoGateway ?? "")}>Copiar</button>
                                </div>
                            )}
                            <p className="fino">Status: aguardando confirmação do gateway · atualiza sozinho</p>
                        </section>
                    )}
                </aside>
            </div>
        </main>
    );
}
