import { type FormEvent, useState } from "react";
import { Cabecalho, Erro, Selo } from "../../components/ui";
import { dataHoraBR, METODO, moeda, STATUS_PAGAMENTO } from "../../lib/format";
import { mensagemDeErro } from "../../services/api";
import { estornarPagamento, pagamentosDoOrcamento } from "../../services/pagamentoService";
import type { PagamentoAPI } from "../../types/api";

export default function PagamentosPage() {
    const [orcamentoId, setOrcamentoId] = useState("");
    const [pagamentos, setPagamentos] = useState<PagamentoAPI[] | null>(null);
    const [erro, setErro] = useState<string | null>(null);

    async function buscar(e?: FormEvent) {
        e?.preventDefault();
        setErro(null);
        try {
            setPagamentos(await pagamentosDoOrcamento(orcamentoId.trim()));
        } catch (err) {
            setPagamentos(null);
            setErro(mensagemDeErro(err));
        }
    }

    async function estornar(id: string) {
        if (!window.confirm("Estornar este pagamento?")) return;
        setErro(null);
        try {
            await estornarPagamento(id);
            await buscar();
        } catch (err) {
            setErro(mensagemDeErro(err));
        }
    }

    return (
        <main className="admin-pagina">
            <Cabecalho titulo="Pagamentos" />
            <div className="aviso azul-claro">
                ⓘ Pago e Falhou são atualizados automaticamente pelo gateway. O admin só pode estornar pagamentos já pagos.
                A API ainda não lista todos os pagamentos: consulte pelo id do pedido.
            </div>
            <form className="cartao" onSubmit={buscar} style={{ marginTop: 16 }}>
                <label className="rotulo">Id do pedido (orçamento)</label>
                <div className="linha-categoria">
                    <input value={orcamentoId} required onChange={(e) => setOrcamentoId(e.target.value)}
                           placeholder="00000000-0000-0000-0000-000000000000" />
                    <button className="btn-primario">Consultar</button>
                </div>
            </form>
            <Erro mensagem={erro} />
            {pagamentos && (
                <div className="tabela-caixa" style={{ marginTop: 16 }}>
                    <table className="tabela">
                        <thead><tr><th>Método</th><th>Valor</th><th>Criado em</th><th>Pago em</th><th>Status</th><th>Ações</th></tr></thead>
                        <tbody>
                            {pagamentos.map((p) => (
                                <tr key={p.id}>
                                    <td>{METODO[p.metodo]}</td>
                                    <td><strong>{moeda(p.valor)}</strong></td>
                                    <td>{dataHoraBR(p.dataCriacao)}</td>
                                    <td>{dataHoraBR(p.dataPagamento)}</td>
                                    <td><Selo classe={STATUS_PAGAMENTO[p.status].classe}>{STATUS_PAGAMENTO[p.status].rotulo}</Selo></td>
                                    <td>{p.status === "PAGO"
                                        ? <button className="btn-mini" onClick={() => estornar(p.id)}>Estornar</button>
                                        : <span className="suave">—</span>}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {pagamentos.length === 0 && <p className="vazio">Este pedido não tem pagamentos.</p>}
                </div>
            )}
        </main>
    );
}
