import { type FormEvent, useEffect, useRef, useState } from "react";
import type { MensagemAPI } from "../types/api";
import { mensagemDeErro } from "../services/api";
import {
    enviarMensagem,
    listarMensagens,
    marcarLidas,
} from "../services/chatService";
import { getUsuarioId } from "../services/sessao";

const INTERVALO_MS = 4000;

interface Props {
    conversaId: string;
    titulo: string;
}

export default function ChatPanel({ conversaId, titulo }: Props) {
    const usuarioId = getUsuarioId() ?? "";
    const [mensagens, setMensagens] = useState<MensagemAPI[]>([]);
    const [texto, setTexto] = useState("");
    const [erro, setErro] = useState<string | null>(null);
    const [versao, setVersao] = useState(0); // muda para forçar uma atualização agora
    const fim = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let ativo = true;

        async function atualizar() {
            try {
                const lista = await listarMensagens(conversaId);
                if (!ativo) return;
                setMensagens(lista);
                setErro(null);
                await marcarLidas(conversaId, usuarioId);
            } catch (err) {
                if (ativo) setErro(mensagemDeErro(err));
            }
        }

        atualizar();
        const timer = setInterval(atualizar, INTERVALO_MS);
        return () => {
            ativo = false;
            clearInterval(timer);
        };
    }, [conversaId, usuarioId, versao]);

    useEffect(() => {
        fim.current?.scrollIntoView({ behavior: "smooth" });
    }, [mensagens.length]);

    async function enviar(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const conteudo = texto.trim();
        if (!conteudo) return;
        try {
            await enviarMensagem(conversaId, usuarioId, conteudo);
            setTexto("");
            setVersao((v) => v + 1);
        } catch (err) {
            setErro(mensagemDeErro(err));
        }
    }

    return (
        <div className="chat">
            <div className="chat-header">{titulo}</div>
            {erro && <p className="erro" style={{ padding: "8px 24px" }}>{erro}</p>}

            <div className="chat-mensagens">
                {mensagens.map((m) => {
                    const sistema = m.conteudoTexto.startsWith("[Sistema]");
                    const minha = m.remetenteId === usuarioId;
                    return (
                        <div
                            key={m.id}
                            className={`bolha ${sistema ? "sistema" : minha ? "minha" : "outra"}`}
                        >
                            {sistema
                                ? m.conteudoTexto.replace("[Sistema] ", "")
                                : m.conteudoTexto}
                            <time>
                                {new Date(m.dataEnvio).toLocaleTimeString("pt-BR", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                })}
                            </time>
                        </div>
                    );
                })}
                <div ref={fim} />
            </div>

            <form onSubmit={enviar} className="chat-form">
                <input
                    value={texto}
                    onChange={(e) => setTexto(e.target.value)}
                    placeholder="Escreva uma mensagem..."
                />
                <button type="submit" aria-label="Enviar">➤</button>
            </form>
        </div>
    );
}
