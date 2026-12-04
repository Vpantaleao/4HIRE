import { useState } from "react";
import { Link } from "react-router-dom";
import { usePrestador } from "../../hooks/usePrestador";
import { Avatar, Cabecalho, Carregando, Erro, StatusBadge } from "../../components/ui";
import { useCarregar } from "../../hooks/useCarregar";
import { dataTurno, HORA_DO_TURNO, moeda, STATUS } from "../../lib/format";
import { mensagemDeErro } from "../../services/api";
import { carregarCadastros } from "../../services/cadastros";
import { agendar, orcamentosDoPrestador, transicionar } from "../../services/orcamentoService";
import type { OrcamentoAPI, StatusOrcamento } from "../../types/api";

const FILTROS: StatusOrcamento[] = [
    "SOLICITADO", "ORCADO", "ACEITO", "AGENDADO", "EM_ANDAMENTO", "CONCLUIDO", "CANCELADO",
];

// Usa a data pedida pelo cliente se ainda for futura; senão marca para amanhã no mesmo turno.
function dataParaAgendar(p: OrcamentoAPI) {
    const turno = p.turnoPreferencia ?? "MANHA";
    if (p.dataAgendamento && new Date(p.dataAgendamento) > new Date()) {
        return p.dataAgendamento;
    }
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const dia = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
    return `${dia}T${HORA_DO_TURNO[turno]}`;
}

export default function PedidosRecebidosPage() {
    const { perfil } = usePrestador();
    const [filtro, setFiltro] = useState<StatusOrcamento | null>(null);
    const [erroAcao, setErroAcao] = useState<string | null>(null);

    const { dados, erro, carregando, recarregar } = useCarregar(async () => {
        const [pedidos, cadastros] = await Promise.all([
            orcamentosDoPrestador(perfil.id),
            carregarCadastros(),
        ]);
        pedidos.sort((a, b) => b.dataSolicitacao.localeCompare(a.dataSolicitacao));
        return { pedidos, cadastros };
    }, [perfil.id]);

    async function executar(fn: () => Promise<unknown>) {
        setErroAcao(null);
        try {
            await fn();
            recarregar();
        } catch (e) {
            setErroAcao(mensagemDeErro(e));
        }
    }

    if (carregando) return <main className="pagina"><Carregando /></main>;
    if (!dados) return <main className="pagina"><Erro mensagem={erro} /></main>;
    const { pedidos, cadastros } = dados;
    const visiveis = pedidos.filter((p) => !filtro || p.statusAtual === filtro);
    const contar = (s: StatusOrcamento) => pedidos.filter((p) => p.statusAtual === s).length;

    function acao(p: OrcamentoAPI) {
        switch (p.statusAtual) {
            case "SOLICITADO":
                return <Link to={`/prestador/pedidos/${p.id}`} className="btn-azul">Enviar orçamento</Link>;
            case "ORCADO":
                return <span className="btn-mini desativado">Aguardando cliente</span>;
            case "ACEITO":
                return <button className="btn-azul" onClick={() => executar(() => agendar(p.id, dataParaAgendar(p), p.turnoPreferencia ?? undefined))}>Agendar</button>;
            case "AGENDADO":
                return <button className="btn-mini" onClick={() => executar(() => transicionar(p.id, "iniciar"))}>Iniciar</button>;
            case "EM_ANDAMENTO":
                return <button className="btn-verde mini" onClick={() => executar(() => transicionar(p.id, "concluir"))}>Concluir</button>;
            default:
                return <Link to={`/prestador/pedidos/${p.id}`} className="btn-mini">Detalhes</Link>;
        }
    }

    return (
        <main className="pagina">
            <Cabecalho titulo="Pedidos recebidos" subtitulo="Orce, agende e acompanhe os serviços pedidos a você." />
            <div className="chips" style={{ margin: "16px 0" }}>
                <button className={filtro === null ? "chip ativo" : "chip"} onClick={() => setFiltro(null)}>
                    Todos ({pedidos.length})
                </button>
                {FILTROS.map((f) => (
                    <button key={f} className={filtro === f ? "chip ativo" : "chip"} onClick={() => setFiltro(f)}>
                        {STATUS[f].rotulo} ({contar(f)})
                    </button>
                ))}
            </div>
            <Erro mensagem={erroAcao} />
            {visiveis.length === 0 ? <p className="vazio">Nenhum pedido neste filtro.</p> : (
                <div className="tabela-caixa">
                    <table className="tabela">
                        <thead><tr><th>Cliente</th><th>Serviço</th><th>Data / Turno</th><th>Endereço</th><th>Total</th><th>Status</th><th /></tr></thead>
                        <tbody>
                            {visiveis.map((p) => {
                                const nome = cadastros.usuarios.get(p.clienteId)?.nome ?? "Cliente";
                                return (
                                    <tr key={p.id}>
                                        <td><div className="celula-pessoa"><Avatar nome={nome} tamanho="pequeno" /><strong>{nome}</strong></div></td>
                                        <td>{p.descricaoServico}</td>
                                        <td>{dataTurno(p.dataAgendamento, p.turnoPreferencia)}</td>
                                        <td>{p.enderecoTexto}</td>
                                        <td><strong>{moeda(p.valorTotal)}</strong></td>
                                        <td><StatusBadge status={p.statusAtual} /></td>
                                        <td className="direita">{acao(p)}</td>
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
