import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Avatar } from "../components/ui";
import { mensagemDeErro } from "../services/api";
import { carregarConversas, type ItemConversa } from "../services/chatService";
import { getUsuarioId } from "../services/sessao";
import ChatPanel from "./ChatPage";

const INTERVALO_MS = 5000;

export default function ConversasPage() {
    const { id } = useParams<{ id: string }>();
    const usuarioId = getUsuarioId() ?? "";
    const [itens, setItens] = useState<ItemConversa[]>([]);
    const [erro, setErro] = useState<string | null>(null);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        let ativo = true;

        async function atualizar() {
            try {
                const lista = await carregarConversas(usuarioId);
                if (ativo) {
                    setItens(lista);
                    setErro(null);
                }
            } catch (err) {
                if (ativo) setErro(mensagemDeErro(err));
            } finally {
                if (ativo) setCarregando(false);
            }
        }

        atualizar();
        const timer = setInterval(atualizar, INTERVALO_MS);
        return () => {
            ativo = false;
            clearInterval(timer);
        };
    }, [usuarioId]);

    const selecionada = itens.find((i) => i.conversa.id === id);
    const titulo = selecionada
        ? `${selecionada.outroNome} (${selecionada.papel === "cliente" ? "Prestador" : "Cliente"})`
        : "Conversa";

    return (
        <main className="pagina">
            <h1 className="titulo">Suas Conversas</h1>
            <div className="conversas">
                <aside className="conversas-lista">
                    {erro && <p className="erro" style={{ padding: 16 }}>{erro}</p>}
                    {carregando && <p className="vazio">Carregando conversas...</p>}
                    {!carregando && !erro && itens.length === 0 && (
                        <p className="vazio">Você ainda não tem conversas.</p>
                    )}
                    {itens.map(({ conversa, outroNome, papel, naoLidas }) => (
                        <Link
                            key={conversa.id}
                            to={`/conversas/${conversa.id}`}
                            className={conversa.id === id ? "conversa-item ativa" : "conversa-item"}
                        >
                            <Avatar nome={outroNome} />
                            <span className="conversa-info">
                                <strong>{outroNome}</strong>
                                <small>Você como {papel}</small>
                            </span>
                            {naoLidas > 0 && <span className="contador">{naoLidas}</span>}
                        </Link>
                    ))}
                </aside>

                <section className="conversas-chat">
                    {id ? (
                        <ChatPanel key={id} conversaId={id} titulo={titulo} />
                    ) : (
                        <p className="vazio centro">Selecione uma conversa</p>
                    )}
                </section>
            </div>
        </main>
    );
}
