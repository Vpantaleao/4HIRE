import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Avatar, Carregando, Erro, StatusBadge } from "../components/ui";
import { useCarregar } from "../hooks/useCarregar";
import { dataBR, dataHoraBR, dataTurno, moeda, STATUS } from "../lib/format";
import { mensagemDeErro } from "../services/api";
import { carregarCadastros } from "../services/cadastros";
import { buscarOrcamento, historico, transicionar } from "../services/orcamentoService";
import { getUsuarioId } from "../services/sessao";
import type { StatusOrcamento } from "../types/api";

const ETAPAS: StatusOrcamento[] = [
    "SOLICITADO", "ORCADO", "ACEITO", "AGENDADO", "EM_ANDAMENTO", "CONCLUIDO",
];
const ROTULO_ETAPA: Record<string, string> = {
    SOLICITADO: "Pedido enviado",
    ORCADO: "Orçamento enviado",
    ACEITO: "Aceite do orçamento",
    AGENDADO: "Agendado",
    EM_ANDAMENTO: "Em andamento",
    CONCLUIDO: "Concluído",
    CANCELADO: "Cancelado",
};

export default function PedidoDetalhePage() {
    const { id = "" } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const usuarioId = getUsuarioId() ?? "";
    const [erroAcao, setErroAcao] = useState<string | null>(null);
    const [ocupado, setOcupado] = useState(false);

    const { dados, erro, carregando, recarregar } = useCarregar(async () => {
        const [pedido, eventos, cadastros] = await Promise.all([
            buscarOrcamento(id),
            historico(id),
            carregarCadastros(),
        ]);
        return { pedido, eventos, cadastros };
    }, [id]);

    async function agir(acao: "aceitar" | "cancelar") {
        setOcupado(true);
        setErroAcao(null);
        try {
            await transicionar(id, acao);
            if (acao === "aceitar") navigate(`/pedidos/${id}/pagamento`);
            else recarregar();
        } catch (e) {
            setErroAcao(mensagemDeErro(e));
        } finally {
            setOcupado(false);
        }
    }

    if (carregando) return <main className="pagina"><Carregando /></main>;
    if (!dados) return <main className="pagina"><Erro mensagem={erro} /></main>;
    const { pedido, eventos, cadastros } = dados;

    const prestador = cadastros.prestadores.get(pedido.perfilPrestadorId);
    const nome = prestador?.usuarioNome ?? "Prestador";
    const nomeAutor = (autor: string) =>
        autor === usuarioId ? "você" : (cadastros.usuarios.get(autor)?.nome.split(" ")[0] ?? "—");
    const taxa = pedido.taxaPlataforma;
    const status = pedido.statusAtual;
    const cancelavel = ["SOLICITADO", "ORCADO", "ACEITO", "AGENDADO"].includes(status);

    return (
        <main className="pagina">
            <div className="linha-topo">
                <Link to="/pedidos" className="btn-voltar">← Voltar para Meus Pedidos</Link>
            </div>
            <div className="cabecalho">
                <div>
                    <h1 className="titulo inline">
                        {pedido.descricaoServico} <StatusBadge status={status} />
                    </h1>
                    <p className="suave">Pedido #{pedido.id.slice(0, 4).toUpperCase()} · solicitado em {dataBR(pedido.dataSolicitacao)}</p>
                </div>
                <Link to={`/conversas/${pedido.conversaId}`} className="btn-contorno">💬 Abrir conversa com {nome.split(" ")[0]}</Link>
            </div>

            <div className="duas-colunas">
                <div className="coluna">
                    <section className="cartao">
                        <h3>💲 Orçamento do prestador</h3>
                        {pedido.valorTotal === null ? (
                            <p className="suave">Aguardando o prestador enviar o orçamento.</p>
                        ) : (
                            <>
                                <div className="linha-valor"><span>Visita técnica</span><strong>{moeda(pedido.valorVisitaTecnica)}</strong></div>
                                <div className="linha-valor"><span>Mão de obra</span><strong>{moeda(pedido.valorMaoDeObra)}</strong></div>
                                <div className="linha-valor"><span>Taxa da plataforma 4HIRE</span><strong>{moeda(taxa)}</strong></div>
                                <div className="linha-valor total"><span>Total</span><strong className="azul-texto grande-texto">{moeda(pedido.valorTotal)}</strong></div>
                            </>
                        )}
                        <Erro mensagem={erroAcao} />
                        {status === "ORCADO" && (
                            <div className="botoes-linha">
                                <button className="btn-verde" disabled={ocupado} onClick={() => agir("aceitar")}>✔ Aceitar orçamento</button>
                                <button className="btn-perigo" disabled={ocupado} onClick={() => agir("cancelar")}>✕ Recusar / cancelar pedido</button>
                            </div>
                        )}
                        {status === "ACEITO" && (
                            <div className="botoes-linha">
                                <Link to={`/pedidos/${id}/pagamento`} className="btn-primario largo">Ir para o pagamento</Link>
                            </div>
                        )}
                        {status === "CONCLUIDO" && (
                            <div className="botoes-linha">
                                <Link to={`/pedidos/${id}/avaliar`} className="btn-primario largo">★ Avaliar o serviço</Link>
                            </div>
                        )}
                        {cancelavel && status !== "ORCADO" && (
                            <div className="botoes-linha">
                                <button className="btn-perigo" disabled={ocupado} onClick={() => agir("cancelar")}>Cancelar pedido</button>
                            </div>
                        )}
                    </section>

                    <section className="cartao">
                        <h3>📄 Dados do pedido</h3>
                        <label className="rotulo">Descrição</label>
                        <div className="campo-leitura">{pedido.descricaoServico}</div>
                        <div className="grade-2">
                            <div><label className="rotulo">Data e turno</label><div className="campo-leitura">{dataTurno(pedido.dataAgendamento, pedido.turnoPreferencia)}</div></div>
                            <div><label className="rotulo">Endereço</label><div className="campo-leitura">{pedido.enderecoTexto}</div></div>
                        </div>
                    </section>
                </div>

                <aside className="coluna">
                    <section className="cartao">
                        <h3>👤 Prestador</h3>
                        <div className="resumo-prestador">
                            <Avatar nome={nome} tamanho="grande" />
                            <div>
                                <Link to={`/prestadores/${pedido.perfilPrestadorId}`}><strong>{nome}</strong></Link>
                                <p className="suave">{cadastros.categorias.get(pedido.categoriaId)?.nome}</p>
                                {prestador && <p className="nota"><span className="estrela">★</span> {prestador.mediaAvaliacao.toFixed(1)} ({prestador.totalAvaliacoes})</p>}
                            </div>
                        </div>
                    </section>

                    <section className="cartao">
                        <h3>🕒 Histórico do pedido</h3>
                        <ol className="linha-tempo">
                            {(status === "CANCELADO" ? [...ETAPAS.filter((e) => eventos.some((ev) => ev.statusNovo === e) || e === "SOLICITADO"), "CANCELADO" as StatusOrcamento] : ETAPAS).map((etapa) => {
                                const ev = eventos.find((x) => x.statusNovo === etapa);
                                const feito = !!ev || etapa === "SOLICITADO";
                                const quando = ev ? dataHoraBR(ev.dataAlteracao) : etapa === "SOLICITADO" ? dataHoraBR(pedido.dataSolicitacao) : null;
                                return (
                                    <li key={etapa} className={feito ? "feito" : ""}>
                                        <strong>{ROTULO_ETAPA[etapa]}</strong>
                                        <small>
                                            {quando
                                                ? `${quando}${ev ? ` · por ${nomeAutor(ev.alteradoPorId)}` : ""}${ev?.observacao ? ` — “${ev.observacao}”` : ""}`
                                                : etapa === ETAPAS[ETAPAS.indexOf(status) + 1] ? "Aguardando" : ""}
                                        </small>
                                    </li>
                                );
                            })}
                        </ol>
                        <p className="fino">Status atual: {STATUS[status].rotulo}</p>
                    </section>
                </aside>
            </div>
        </main>
    );
}
