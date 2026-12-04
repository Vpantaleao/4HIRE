import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ApiError, mensagemDeErro } from "../services/api";
import { cadastrar, entrar } from "../services/authService";

type Aba = "entrar" | "cadastrar";

export default function LoginPage() {
    const navigate = useNavigate();
    const [aba, setAba] = useState<Aba>("entrar");
    const [erro, setErro] = useState<string | null>(null);
    const [enviando, setEnviando] = useState(false);

    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [telefone, setTelefone] = useState("");
    const [cpf, setCpf] = useState("");

    async function enviar(e: FormEvent) {
        e.preventDefault();
        setErro(null);
        setEnviando(true);
        try {
            if (aba === "cadastrar") {
                await cadastrar({ nome, email, senha, telefone, cpf });
            }
            const sessao = await entrar(email, senha);
            navigate(sessao.perfil === "ADMINISTRADOR" ? "/admin" : "/", { replace: true });
        } catch (err) {
            if (aba === "entrar" && err instanceof ApiError && err.status === 401) {
                setErro("E-mail ou senha incorretos.");
            } else {
                setErro(mensagemDeErro(err));
            }
        } finally {
            setEnviando(false);
        }
    }

    const cadastro = aba === "cadastrar";

    return (
        <main className="login-fundo">
            <div className="login-card">
                <div className="login-topo">
                    <h1>4HIRE</h1>
                    <p>
                        {cadastro
                            ? "Contrate serviços domésticos em poucos cliques"
                            : "Acesse sua conta para continuar"}
                    </p>
                </div>
                <div className="login-corpo">
                    <div className="abas-login">
                        {(["cadastrar", "entrar"] as Aba[]).map((a) => (
                            <button
                                key={a}
                                type="button"
                                className={aba === a ? "ativa" : ""}
                                onClick={() => {
                                    setAba(a);
                                    setErro(null);
                                }}
                            >
                                {a === "entrar" ? "Entrar" : "Cadastrar"}
                            </button>
                        ))}
                    </div>

                    <form onSubmit={enviar} className="form">
                        {cadastro && (
                            <input placeholder="Nome completo" value={nome} required
                                   onChange={(e) => setNome(e.target.value)} />
                        )}
                        <input type="email" placeholder="E-mail" value={email} required
                               onChange={(e) => setEmail(e.target.value)} />
                        <input type="password" placeholder="Senha (mín. 8 caracteres)"
                               value={senha} required minLength={8}
                               onChange={(e) => setSenha(e.target.value)} />
                        {cadastro && (
                            <>
                                <input placeholder="Telefone" value={telefone} required
                                       onChange={(e) => setTelefone(e.target.value)} />
                                <input placeholder="CPF" value={cpf} required
                                       onChange={(e) => setCpf(e.target.value)} />
                            </>
                        )}
                        {erro && <p className="erro">{erro}</p>}
                        <button type="submit" className="btn-primario" disabled={enviando}>
                            {enviando ? "Aguarde..." : cadastro ? "Cadastrar" : "Entrar na Conta"}
                        </button>
                    </form>
                </div>
            </div>
        </main>
    );
}
