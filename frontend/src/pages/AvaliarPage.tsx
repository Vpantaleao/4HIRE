import { type FormEvent, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Avatar, Carregando, Erro } from "../components/ui";
import { useCarregar } from "../hooks/useCarregar";
import { dataBR } from "../lib/format";
import { mensagemDeErro } from "../services/api";
import { criarAvaliacao } from "../services/avaliacaoService";
import { carregarCadastros } from "../services/cadastros";
import { buscarOrcamento } from "../services/orcamentoService";

export default function AvaliarPage() {
    const { id = "" } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [nota, setNota] = useState(5);
    const [comentario, setComentario] = useState("");
    const [erro, setErro] = useState<string | null>(null);
    const [enviando, setEnviando] = useState(false);

    const { dados, erro: erroCarga, carregando } = useCarregar(async () => {
        const [pedido, cadastros] = await Promise.all([buscarOrcamento(id), carregarCadastros()]);
        return { pedido, cadastros };
    }, [id]);

    async function enviar(e: FormEvent) {
        e.preventDefault();
        setEnviando(true);
        setErro(null);
        try {
            await criarAvaliacao(id, nota, comentario.trim());
            navigate("/pedidos");
        } catch (err) {
            setErro(mensagemDeErro(err));
            setEnviando(false);
        }
    }

    if (carregando) return <main className="pagina"><Carregando /></main>;
    if (!dados) return <main className="pagina"><Erro mensagem={erroCarga} /></main>;
    const { pedido, cadastros } = dados;
    const nome = cadastros.prestadores.get(pedido.perfilPrestadorId)?.usuarioNome ?? "Prestador";

    return (
        <main className="pagina estreita">
            <Link to="/pedidos" className="btn-voltar">← Voltar para Meus Pedidos</Link>
            <form className="cartao avaliacao" onSubmit={enviar}>
                <Avatar nome={nome} tamanho="enorme" />
                <h2>{nome}</h2>
                <p className="suave">Serviço prestado: {pedido.descricaoServico}</p>
                <p className="fino">{dataBR(pedido.dataAgendamento ?? pedido.dataSolicitacao)}</p>
                <hr />
                <h3>O que achou do serviço?</h3>
                <p className="suave">Escolha de 1 a 5 estrelas para classificar:</p>
                <div className="estrelas-grandes">
                    {[1, 2, 3, 4, 5].map((n) => (
                        <button type="button" key={n} aria-label={`${n} estrelas`}
                                className={n <= nota ? "cheia" : ""} onClick={() => setNota(n)}>★</button>
                    ))}
                </div>
                <textarea rows={4} value={comentario} maxLength={2000}
                          onChange={(e) => setComentario(e.target.value)}
                          placeholder="Conte como foi o serviço" />
                <p className="fino">Seu comentário vai ajudar muitas pessoas na 4HIRE.</p>
                <Erro mensagem={erro} />
                <button className="btn-primario largo" disabled={enviando}>Enviar Avaliação</button>
            </form>
        </main>
    );
}
