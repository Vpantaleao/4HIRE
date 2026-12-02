import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { mensagemDeErro } from "../services/api";
import { logout } from "../services/authService";
import { carregarConversas, type ItemConversa } from "../services/chatService";
import { getNome, getUsuarioId } from "../services/sessao";

const INTERVALO_MS = 5000;

export default function ConversasPage() {
    const navigate = useNavigate();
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

    function sair() {
        logout();
        navigate("/login", { replace: true });
    }

    return (
        <main style={{ maxWidth: 560, margin: "32px auto", padding: 16 }}>
            <header style={{ display: "flex", justifyContent: "space-between" }}>
                <h1 style={{ margin: 0 }}>Conversas</h1>
                <span>
          {getNome()} <button onClick={sair}>Sair</button>
        </span>
            </header>

            {erro && <p style={{ color: "crimson" }}>{erro}</p>}
            {carregando && <p>Carregando conversas...</p>}
            {!carregando && !erro && itens.length === 0 && (
                <p>Você ainda não tem conversas.</p>
            )}

            <ul style={{ listStyle: "none", padding: 0 }}>
                {itens.map(({ conversa, outroNome, papel, naoLidas }) => (
                    <li key={conversa.id} style={{ marginBottom: 8 }}>
                        <Link
                            to={`/conversas/${conversa.id}`}
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                padding: 12,
                                border: "1px solid #ccc",
                                borderRadius: 8,
                                textDecoration: "none",
                                color: "inherit",
                            }}
                        >
              <span>
                <strong>{outroNome}</strong>{" "}
                  <small>(você como {papel})</small>
              </span>
                            {naoLidas > 0 && (
                                <span
                                    style={{
                                        background: "crimson",
                                        color: "white",
                                        borderRadius: 12,
                                        padding: "0 8px",
                                    }}
                                >
                  {naoLidas}
                </span>
                            )}
                        </Link>
                    </li>
                ))}
            </ul>
        </main>
    );
}