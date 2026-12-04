import { type FormEvent, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Avatar, Carregando, Erro } from "../components/ui";
import { useCarregar } from "../hooks/useCarregar";
import { HORA_DO_TURNO, TURNO } from "../lib/format";
import { mensagemDeErro } from "../services/api";
import { criarOrcamento } from "../services/orcamentoService";
import {
    buscarPerfil,
    categoriasDoPrestador,
    iniciarConversa,
    mediaAvaliacao,
} from "../services/prestadorService";
import type { Turno } from "../types/api";

function proximosDias(qtd: number) {
    const dias: { valor: string; rotulo: string }[] = [];
    for (let i = 1; i <= qtd; i++) {
        const d = new Date();
        d.setDate(d.getDate() + i);
        const valor = [
            d.getFullYear(),
            String(d.getMonth() + 1).padStart(2, "0"),
            String(d.getDate()).padStart(2, "0"),
        ].join("-");
        const semana = d.toLocaleDateString("pt-BR", { weekday: "long" });
        const dia = d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
        dias.push({ valor, rotulo: `${i === 1 ? "Amanhã" : semana} · ${dia}` });
    }
    return dias;
}

export default function PedidoAgendamentoPage() {
    const { id = "" } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const dias = proximosDias(5);

    const [tipo, setTipo] = useState("");
    const [detalhes, setDetalhes] = useState("");
    const [categoriaId, setCategoriaId] = useState<number | "">("");
    const [dia, setDia] = useState(dias[0].valor);
    const [turno, setTurno] = useState<Turno>("MANHA");
    const [endereco, setEndereco] = useState("");
    const [erro, setErro] = useState<string | null>(null);
    const [enviando, setEnviando] = useState(false);

    const dados = useCarregar(async () => {
        const [perfil, categorias, media] = await Promise.all([
            buscarPerfil(id),
            categoriasDoPrestador(id),
            mediaAvaliacao(id),
        ]);
        return { perfil, categorias, media };
    }, [id]);

    async function enviar(e: FormEvent) {
        e.preventDefault();
        if (categoriaId === "") {
            setErro("Escolha a categoria do serviço.");
            return;
        }
        setErro(null);
        setEnviando(true);
        try {
            const conversa = await iniciarConversa(id);
            const orcamento = await criarOrcamento({
                perfilPrestadorId: id,
                categoriaId,
                conversaId: conversa.id,
                descricaoServico: detalhes ? `${tipo} — ${detalhes}` : tipo,
                enderecoTexto: endereco,
                dataAgendamento: `${dia}T${HORA_DO_TURNO[turno]}`,
                turnoPreferencia: turno,
            });
            navigate(`/pedidos/${orcamento.id}`);
        } catch (err) {
            setErro(mensagemDeErro(err));
            setEnviando(false);
        }
    }

    if (dados.carregando) return <main className="pagina"><Carregando /></main>;
    if (!dados.dados) return <main className="pagina"><Erro mensagem={dados.erro} /></main>;
    const { perfil, categorias, media } = dados.dados;
    const primeiroNome = perfil.usuarioNome.split(" ")[0];

    return (
        <main className="pagina">
            <div className="linha-titulo">
                <Link to={`/prestadores/${id}`} className="btn-voltar">← Voltar ao perfil</Link>
                <h1 className="titulo">Solicitar Agendamento e Orçamento</h1>
            </div>

            <form className="duas-colunas" onSubmit={enviar}>
                <div className="coluna">
                    <section className="cartao">
                        <h3>🔧 Descreva o Serviço Necessário</h3>
                        <label className="rotulo">Tipo de serviço</label>
                        <input value={tipo} required onChange={(e) => setTipo(e.target.value)}
                               placeholder="Ex.: Troca de disjuntor" />
                        <label className="rotulo">Categoria</label>
                        <select value={categoriaId} required
                                onChange={(e) => setCategoriaId(e.target.value ? Number(e.target.value) : "")}>
                            <option value="">Selecione...</option>
                            {categorias.map((c) => (
                                <option key={c.categoriaId} value={c.categoriaId}>{c.categoriaNome}</option>
                            ))}
                        </select>
                        <label className="rotulo">Detalhes do problema</label>
                        <textarea value={detalhes} rows={4} onChange={(e) => setDetalhes(e.target.value)}
                                  placeholder="Conte o que está acontecendo" />
                    </section>

                    <section className="cartao">
                        <h3>📅 Data, Horário e Local</h3>
                        <div className="opcoes">
                            {dias.map((d) => (
                                <button type="button" key={d.valor}
                                        className={dia === d.valor ? "opcao ativa" : "opcao"}
                                        onClick={() => setDia(d.valor)}>
                                    {d.rotulo}
                                </button>
                            ))}
                        </div>
                        <div className="opcoes">
                            {(["MANHA", "TARDE", "NOITE"] as Turno[]).map((t) => (
                                <button type="button" key={t}
                                        className={turno === t ? "opcao ativa" : "opcao"}
                                        onClick={() => setTurno(t)}>
                                    🕘 Turno {TURNO[t]}
                                </button>
                            ))}
                        </div>
                        <label className="rotulo">Endereço de atendimento</label>
                        <input value={endereco} required onChange={(e) => setEndereco(e.target.value)}
                               placeholder="Rua, número, bairro" />
                    </section>

                    <section className="cartao">
                        <h3>💳 Como funciona o pagamento</h3>
                        <div className="passo"><strong>1. O prestador envia o orçamento</strong>
                            <p className="suave">{primeiroNome} avalia seu pedido e envia o valor da visita técnica e da mão de obra.</p></div>
                        <div className="passo"><strong>2. Você aceita e paga pela 4HIRE</strong>
                            <p className="suave">PIX, cartão de crédito, débito ou boleto. O valor só é repassado ao prestador após o serviço concluído.</p></div>
                    </section>
                </div>

                <aside className="coluna">
                    <section className="cartao">
                        <h3>Resumo da Solicitação</h3>
                        <div className="resumo-prestador">
                            <Avatar nome={perfil.usuarioNome} tamanho="grande" />
                            <div>
                                <strong>{perfil.usuarioNome}</strong>
                                <p className="suave">{categorias.map((c) => c.categoriaNome).join(", ")}</p>
                                <p className="nota"><span className="estrela">★</span> {media.media.toFixed(1)} ({media.total} avaliações)</p>
                            </div>
                        </div>
                        <div className="linha-valor"><span>Visita técnica</span><strong>No orçamento</strong></div>
                        <div className="linha-valor"><span>Mão de obra</span><strong>No orçamento</strong></div>
                        <div className="linha-valor"><span>Taxa da plataforma</span><strong className="verde-texto">Calculada pela 4HIRE</strong></div>
                        <div className="linha-valor total"><span>Total</span><strong className="azul-texto">Após o orçamento</strong></div>
                        <div className="aviso">
                            <strong>Garantia 4HIRE:</strong> caso o prestador não compareça ou você não aprove o
                            orçamento final na visita, o valor é 100% reembolsado na hora.
                        </div>
                        <Erro mensagem={erro} />
                        <button className="btn-primario largo" disabled={enviando}>
                            {enviando ? "Enviando..." : "✔ Enviar pedido de orçamento"}
                        </button>
                        <p className="fino">O orçamento de {primeiroNome} chega no chat e em Meus Pedidos.</p>
                    </section>
                </aside>
            </form>
        </main>
    );
}
