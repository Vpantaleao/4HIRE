import { useState } from "react";
import { Cabecalho, Carregando, Erro, Selo } from "../../components/ui";
import { useCarregar } from "../../hooks/useCarregar";
import { dataHoraBR, METODO, moeda, STATUS_PAGAMENTO } from "../../lib/format";
import { mensagemDeErro } from "../../services/api";
import { carregarCadastros } from "../../services/cadastros";
import { buscarOrcamento } from "../../services/orcamentoService";
import { estornarPagamento, listarPagamentos } from "../../services/pagamentoService";
import type { OrcamentoAPI, PagamentoAPI, StatusPagamento } from "../../types/api";

const FILTROS: { valor: StatusPagamento | null; rotulo: string }[] = [
    { valor: null, rotulo: "Todos" },
    { valor: "PENDENTE", rotulo: "Pendentes" },
    { valor: "PAGO", rotulo: "Pagos" },
    { valor: "FALHOU", rotulo: "Falhos" },
    { valor: "ESTORNADO", rotulo: "Estornados" },
];

function soma(pagamentos: PagamentoAPI[], status: StatusPagamento) {
    return pagamentos.filter((p) => p.status === status).reduce((t, p) => t + Number(p.valor), 0);
}

// Código curto do pedido, como no protótipo (#A3F9).
function codigoPedido(orcamentoId: string) {
    return `#${orcamentoId.slice(0, 4).toUpperCase()}`;
}

export default function PagamentosPage() {
    const [filtro, setFiltro] = useState<StatusPagamento | null>(null);
    const [erroAcao, setErroAcao] = useState<string | null>(null);

    const { dados, erro, carregando, recarregar } = useCarregar(async () => {
        const [pagamentos, cadastros] = await Promise.all([listarPagamentos(), carregarCadastros()]);
        // A API devolve só o id do pedido; buscamos cada pedido uma vez para mostrar cliente e prestador.
        const ids = [...new Set(pagamentos.map((p) => p.orcamentoId))];
        const resultados = await Promise.allSettled(ids.map((id) => buscarOrcamento(id)));
        const pedidos = new Map<string, OrcamentoAPI>();
        resultados.forEach((r) => {
            if (r.status === "fulfilled") pedidos.set(r.value.id, r.value);
        });
        return { pagamentos, cadastros, pedidos };
    }, []);

    async function estornar(id: string) {
        if (!window.confirm("Estornar este pagamento? O valor volta para o cliente.")) return;
        setErroAcao(null);
        try {
            await estornarPagamento(id);
            recarregar();
        } catch (err) {
            setErroAcao(mensagemDeErro(err));
        }
    }

    if (carregando) return <main className="admin-pagina"><Carregando /></main>;
    if (!dados) return <main className="admin-pagina"><Erro mensagem={erro} /></main>;
    const { pagamentos, cadastros, pedidos } = dados;
    const visiveis = filtro ? pagamentos.filter((p) => p.status === filtro) : pagamentos;

    function partes(orcamentoId: string) {
        const pedido = pedidos.get(orcamentoId);
        if (!pedido) return "—";
        const cliente = cadastros.usuarios.get(pedido.clienteId)?.nome ?? "Cliente";
        const prestador = cadastros.prestadores.get(pedido.perfilPrestadorId)?.usuarioNome ?? "Prestador";
        return `${cliente} → ${prestador}`;
    }

    return (
        <main className="admin-pagina">
            <Cabecalho titulo="Pagamentos" acao={<button className="btn-mini" onClick={recarregar}>Atualizar</button>} />
            <div className="grade-cards">
                <div className="indicador"><small>Recebido</small><strong>{moeda(soma(pagamentos, "PAGO"))}</strong><span>pagamentos confirmados</span></div>
                <div className="indicador"><small>Pendentes</small><strong>{moeda(soma(pagamentos, "PENDENTE"))}</strong><span>aguardando o gateway</span></div>
                <div className="indicador"><small>Falhas</small><strong>{pagamentos.filter((p) => p.status === "FALHOU").length}</strong><span>recusados pelo gateway</span></div>
                <div className="indicador"><small>Estornos</small><strong>{moeda(soma(pagamentos, "ESTORNADO"))}</strong><span>devolvidos aos clientes</span></div>
            </div>
            <div className="aviso azul-claro">
                ⓘ Pago e Falhou são atualizados automaticamente pelo gateway de pagamento (PIX, cartão e boleto).
                O admin só pode estornar pagamentos já pagos.
            </div>
            <div className="chips" style={{ margin: "16px 0" }}>
                {FILTROS.map((f) => (
                    <button key={f.rotulo} className={filtro === f.valor ? "chip ativo" : "chip"} onClick={() => setFiltro(f.valor)}>
                        {f.rotulo}
                    </button>
                ))}
            </div>
            <Erro mensagem={erroAcao} />
            <div className="tabela-caixa">
                <table className="tabela">
                    <thead>
                        <tr><th>Pedido</th><th>Cliente → Prestador</th><th>Método</th><th>Valor</th><th>Criado em</th><th>Status</th><th>Ações</th></tr>
                    </thead>
                    <tbody>
                        {visiveis.map((p) => (
                            <tr key={p.id}>
                                <td><strong title={p.orcamentoId}>{codigoPedido(p.orcamentoId)}</strong></td>
                                <td>{partes(p.orcamentoId)}</td>
                                <td>{METODO[p.metodo]}</td>
                                <td><strong>{moeda(p.valor)}</strong></td>
                                <td>{dataHoraBR(p.dataCriacao)}</td>
                                <td><Selo classe={STATUS_PAGAMENTO[p.status].classe}>{STATUS_PAGAMENTO[p.status].rotulo}</Selo></td>
                                <td>
                                    {p.status === "PAGO" ? (
                                        <button className="btn-mini" onClick={() => estornar(p.id)}>Estornar</button>
                                    ) : p.status === "PENDENTE" ? (
                                        <span className="suave">Aguardando gateway</span>
                                    ) : (
                                        <span className="suave">—</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {visiveis.length === 0 && <p className="vazio">Nenhum pagamento {filtro ? "com esse status" : "ainda"}.</p>}
            </div>
        </main>
    );
}
