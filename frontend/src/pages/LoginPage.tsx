import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { UsuarioAPI } from "../types/api";
import { mensagemDeErro } from "../services/api";
import { entrarComo, listarUsuarios } from "../services/authService";

export default function LoginPage() {
    const navigate = useNavigate();
    const [usuarios, setUsuarios] = useState<UsuarioAPI[]>([]);
    const [erro, setErro] = useState<string | null>(null);

    useEffect(() => {
        let ativo = true;
        listarUsuarios()
            .then((lista) => {
                if (ativo) setUsuarios(lista);
            })
            .catch((err) => {
                if (ativo) setErro(mensagemDeErro(err));
            });
        return () => {
            ativo = false;
        };
    }, []);

    function escolher(usuario: UsuarioAPI) {
        entrarComo(usuario);
        navigate("/conversas", { replace: true });
    }

    return (
        <main style={{ maxWidth: 480, margin: "40px auto", padding: 16 }}>
            <h1>4HIRE</h1>
            <p>Login provisório: escolha com quem entrar.</p>
            {erro && <p style={{ color: "crimson" }}>{erro}</p>}
            <ul style={{ listStyle: "none", padding: 0 }}>
                {usuarios.map((u) => (
                    <li key={u.id} style={{ marginBottom: 8 }}>
                        <button onClick={() => escolher(u)}>
                            {u.nome} ({u.email})
                        </button>
                    </li>
                ))}
            </ul>
        </main>
    );
}