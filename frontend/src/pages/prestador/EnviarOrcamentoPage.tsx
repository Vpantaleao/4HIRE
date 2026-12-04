import { type FormEvent, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Avatar, Carregando, Erro, StatusBadge } from "../../components/ui";
import { useCarregar } from "../../hooks/useCarregar";
import { dataBR, dataTurno, moeda } from "../../lib/format";
import { mensagemDeErro } from "../../services/api";
import { carregarCadastros } from "../../services/cadastros";
import { buscarOrcamento, orcar, transicionar } from "../../services/orcamentoService";

export default function EnviarOrcamentoPage() {
    const { id = "" } = useParams<{ id: string }>();
    const [visita, setVisita] = useState("");
    const [maoDeObra, setMaoDeObra] = useState("");
    const [erro, setErro] = useState<string | null>(null);
    const [ocupado, setOcupado] = useState(false);

    const { dados, erro: erroCarga, carregando, recarregar } = useCarregar(async () => {
        const [pedido, cadastros] = await Promise.all([buscarOrcamento(id), carregarCadastros()]);
        return { pedido, cadastros };
    }, [id]);

    async function enviar(e: FormEvent) {
        e.preventDefault();
        setOcupado(true);
        setErro(null);
        try {
            await orcar(id, Number(visita || 0), Number(maoDeObra || 0));
            recarregar();
        } catch (err) {
            setErro(mensagemDeErro(err));
        } finally {
            setOcupado(false);
        }
    }

    async function recusar() {
        setOcupado(true);
        setErro(null);
        try {
            await transicionar(id, "cancelar");
            recarregar();
        } catch (err) {
            setErro(mensagemDeErro(err));
        } finally {
            setOcupado(false);
        }
    }

    if (carregando) return <main className="pagina"><Carregando /></main>;
    if (!dados) return <main className="pagina"><Erro mensagem={erroCarga} /></main>;
    const { pedido, cadastros } = dados;
    const cliente = cadastros.usuarios.get(pedido.clienteId);
    const nome = cliente?.nome ?? "Cliente";
    const subtotal = Number(visita || 0) + Number(maoDeObra || 0);
    const jaOrcado = pedido.valorTotal !== null;
    const podeOrcar = pedido.statusAtual === "SOLICITADO";

    return (
        <main className="pagina">
            <Link to="/prestador/pedidos" className="btn-voltar">← Voltar para Pedidos recebidos</Link>
            <div className="cabecalho" style={{ marginTop: 20 }}>
                <div>
                    <h1 className="titulo inline">{pedido.descricaoServico} <StatusBadge status={pedido.statusAtual} /></h1>
                    <p className="suave">Pedido #{pedido.id.slice(0, 4).toUpperCase()} · recebido em {dataBR(pedido.dataSolicitacao)}</p>
                </div>
                <Link to={`/conversas/${pedido.conversaId}`} className="btn-contorno">💬 Conversar com {nome.split(" ")[0]}</Link>
            </div>

            <div className="duas-colunas">
                <section className="cartao">
                    <h3>📄 O que o cliente pediu</h3>
                    <div className="resumo-prestador">
                        <Avatar nome={nome} tamanho="grande" />
                        <div><strong>{nome}</strong><p className="suave">Cliente</p></div>
                    </div>
                    <label className="rotulo">Descrição</label>
                    <div className="campo-leitura">{pedido.descricaoServico}</div>
                    <div className="grade-2">
                        <div><label className="rotulo">Data e turno desejados</label><div className="campo-leitura">{dataTurno(pedido.dataAgendamento, pedido.turnoPreferencia)}</div></div>
                        <div><label className="rotulo">Endereço</label><div className="campo-leitura">{pedido.enderecoTexto}</div></div>
                    </div>
                </section>

                <form className="cartao destaque" onSubmit={enviar}>
                    <h3>💲 Seu orçamento</h3>
                    {podeOrcar ? (
                        <>
                            <label className="rotulo">Valor da visita técnica (R$)</label>
                            <input type="number" min={0} step="0.01" required value={visita} onChange={(e) => setVisita(e.target.value)} />
                            <label className="rotulo">Valor da mão de obra (R$)</label>
                            <input type="number" min={0} step="0.01" required value={maoDeObra} onChange={(e) => setMaoDeObra(e.target.value)} />
                            <div className="caixa-calculo">
                                <div className="linha-valor"><span>Visita + mão de obra</span><strong>{moeda(subtotal)}</strong></div>
                                <div className="linha-valor"><span>Taxa da plataforma</span><strong className="suave">calculada ao enviar</strong></div>
                                <div className="linha-valor"><span>Você recebe</span><strong className="verde-texto">{moeda(subtotal)}</strong></div>
                            </div>
                            <Erro mensagem={erro} />
                            <button className="btn-primario largo" disabled={ocupado}>➤ Enviar orçamento</button>
                            <button type="button" className="btn-perigo largo" disabled={ocupado} onClick={recusar}>Recusar pedido</button>
                        </>
                    ) : (
                        <>
                            {jaOrcado ? (
                                <div className="caixa-calculo">
                                    <div className="linha-valor"><span>Visita técnica</span><strong>{moeda(pedido.valorVisitaTecnica)}</strong></div>
                                    <div className="linha-valor"><span>Mão de obra</span><strong>{moeda(pedido.valorMaoDeObra)}</strong></div>
                                    <div className="linha-valor"><span>Taxa da plataforma</span><strong>{moeda(pedido.taxaPlataforma)}</strong></div>
                                    <div className="linha-valor total"><span>Cliente paga</span><strong className="azul-texto">{moeda(pedido.valorTotal)}</strong></div>
                                    <div className="linha-valor"><span>Você recebe</span><strong className="verde-texto">{moeda((pedido.valorVisitaTecnica ?? 0) + (pedido.valorMaoDeObra ?? 0))}</strong></div>
                                </div>
                            ) : <p className="suave">Este pedido não está mais aguardando orçamento.</p>}
                            <Erro mensagem={erro} />
                        </>
                    )}
                </form>
            </div>
        </main>
    );
}
