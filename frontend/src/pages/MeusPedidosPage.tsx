import { useState } from "react";
import { Link } from "react-router-dom";
import { Avatar, Cabecalho, Carregando, Erro, StatusBadge } from "../components/ui";
import { useCarregar } from "../hooks/useCarregar";
import { dataTurno, moeda, STATUS } from "../lib/format";
import { carregarCadastros } from "../services/cadastros";
import { orcamentosDoCliente } from "../services/orcamentoService";
import { getUsuarioId } from "../services/sessao";
import type { StatusOrcamento } from "../types/api";

const FILTROS: StatusOrcamento[] = [
    "SOLICITADO", "ORCADO", "AGENDADO", "EM_ANDAMENTO", "CONCLUIDO", "CANCELADO",
];

export default function MeusPedidosPage() {
    const usuarioId = getUsuarioId() ?? "";
    const [filtro, setFiltro] = useState<StatusOrcamento | null>(null);

    const { dados, erro, carregando } = useCarregar(async () => {
        const [pedidos, cadastros] = await Promise.all([
            orcamentosDoCliente(usuarioId),
            carregarCadastros(),
        ]);
        pedidos.sort((a, b) => b.dataSolicitacao.localeCompare(a.dataSolicitacao));
        return { pedidos, cadastros };
    }, [usuarioId]);

    if (carregando) return <main className="pagina"><Carregando /></main>;
    if (!dados) return <main className="pagina"><Erro mensagem={erro} /></main>;
    const { pedidos, cadastros } = dados;

    const visiveis = pedidos.filter((p) => !filtro || p.statusAtual === filtro);
    const aviso = pedidos.find((p) => p.statusAtual === "ORCADO");

    function acao(status: StatusOrcamento) {
        if (status === "ORCADO") return { texto: "Ver orçamento", primaria: true };
        if (status === "ACEITO") return { texto: "Pagar", primaria: true };
        if (status === "CONCLUIDO") return { texto: "★ Avaliar", primaria: false };
        return { texto: "Detalhes", primaria: false };
    }

    return (
        <main className="pagina">
            <Cabecalho
                titulo="Meus Pedidos"
                subtitulo="Acompanhe seus pedidos de orçamento e agendamento."
                acao={<Link to="/" className="btn-primario">+ Novo pedido</Link>}
            />

            {aviso && (
                <div className="aviso azul-claro">
                    🔔 <strong>{cadastros.prestadores.get(aviso.perfilPrestadorId)?.usuarioNome ?? "O prestador"} enviou um orçamento</strong>{" "}
                    para “{aviso.descricaoServico}”. Aceite para confirmar o agendamento.
                </div>
            )}

            <div className="chips" style={{ margin: "16px 0" }}>
                <button className={filtro === null ? "chip ativo" : "chip"} onClick={() => setFiltro(null)}>
                    Todos ({pedidos.length})
                </button>
                {FILTROS.map((f) => (
                    <button key={f} className={filtro === f ? "chip ativo" : "chip"} onClick={() => setFiltro(f)}>
                        {STATUS[f].rotulo}
                    </button>
                ))}
            </div>

            {visiveis.length === 0 ? (
                <p className="vazio">Nenhum pedido por aqui. Escolha um prestador no Início para pedir um orçamento.</p>
            ) : (
                <div className="tabela-caixa">
                    <table className="tabela">
                        <thead>
                            <tr><th>Prestador</th><th>Serviço</th><th>Data / Turno</th><th>Total</th><th>Status</th><th /></tr>
                        </thead>
                        <tbody>
                            {visiveis.map((p) => {
                                const prestador = cadastros.prestadores.get(p.perfilPrestadorId);
                                const a = acao(p.statusAtual);
                                const destino = p.statusAtual === "CONCLUIDO" ? `/pedidos/${p.id}/avaliar`
                                    : p.statusAtual === "ACEITO" ? `/pedidos/${p.id}/pagamento`
                                    : `/pedidos/${p.id}`;
                                return (
                                    <tr key={p.id}>
                                        <td>
                                            <div className="celula-pessoa">
                                                <Avatar nome={prestador?.usuarioNome ?? "?"} tamanho="pequeno" />
                                                <div>
                                                    <strong>{prestador?.usuarioNome ?? "Prestador"}</strong>
                                                    <small>{cadastros.categorias.get(p.categoriaId)?.nome}</small>
                                                </div>
                                            </div>
                                        </td>
                                        <td>{p.descricaoServico}</td>
                                        <td>{dataTurno(p.dataAgendamento, p.turnoPreferencia)}</td>
                                        <td><strong>{moeda(p.valorTotal)}</strong></td>
                                        <td><StatusBadge status={p.statusAtual} /></td>
                                        <td className="direita">
                                            <Link to={destino} className={a.primaria ? "btn-azul" : "btn-mini"}>{a.texto}</Link>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </main>
    );
}
