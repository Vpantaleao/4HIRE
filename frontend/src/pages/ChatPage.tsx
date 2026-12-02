import { type FormEvent, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { MensagemAPI } from "../types/api";
import { mensagemDeErro } from "../services/api";
import {
    enviarMensagem,
    listarMensagens,
    marcarLidas,
} from "../services/chatService";
import { getUsuarioId } from "../services/sessao";

const INTERVALO_MS = 4000;

export default function ChatPage() {
    const { id } = useParams<{ id: string }>();
    const usuarioId = getUsuarioId() ?? "";
    const [mensagens, setMensagens] = useState<MensagemAPI[]>([]);
    const [texto, setTexto] = useState("");
    const [erro, setErro] = useState<string | null>(null);
    const [versao, setVersao] = useState(0); // muda para forçar uma atualização agora
    const fim = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let ativo = true;

        async function atualizar() {
            if (!id) return;
            try {
                const lista = await listarMensagens(id);
                if (!ativo) return;
                setMensagens(lista);
                setErro(null);
                await marcarLidas(id, usuarioId);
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
    }, [id, usuarioId, versao]);

    useEffect(() => {
        fim.current?.scrollIntoView({ behavior: "smooth" });
    }, [mensagens.length]);

    async function enviar(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const conteudo = texto.trim();
        if (!id || !conteudo) return;
        try {
            await enviarMensagem(id, usuarioId, conteudo);
            setTexto("");
            setVersao((v) => v + 1);
        } catch (err) {
            setErro(mensagemDeErro(err));
        }
    }

    return (
        <main style={{ maxWidth: 560, margin: "32px auto", padding: 16 }}>
            <p>
                <Link to="/conversas">← Conversas</Link>
            </p>

            {erro && <p style={{ color: "crimson" }}>{erro}</p>}

            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                    height: "60vh",
                    overflowY: "auto",
                    border: "1px solid #ccc",
                    borderRadius: 8,
                    padding: 12,
                }}
            >
                {mensagens.map((m) => {
                    const sistema = m.conteudoTexto.startsWith("[Sistema]");
                    const minha = m.remetenteId === usuarioId;
                    return (
                        <div
                            key={m.id}
                            style={{
                                alignSelf: sistema ? "center" : minha ? "flex-end" : "flex-start",
                                background: sistema ? "#fff3cd" : minha ? "#d1e7dd" : "#e9ecef",
                                color: "#222",
                                borderRadius: 8,
                                padding: "6px 10px",
                                maxWidth: "80%",
                                fontStyle: sistema ? "italic" : "normal",
                            }}
                        >
                            {m.conteudoTexto}
                            <div style={{ fontSize: 11, opacity: 0.6 }}>
                                {new Date(m.dataEnvio).toLocaleString("pt-BR")}
                            </div>
                        </div>
                    );
                })}
                <div ref={fim} />
            </div>

            <form onSubmit={enviar} style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <input
                    value={texto}
                    onChange={(e) => setTexto(e.target.value)}
                    placeholder="Digite uma mensagem"
                    style={{ flex: 1 }}
                />
                <button type="submit">Enviar</button>
            </form>
        </main>
    );
}