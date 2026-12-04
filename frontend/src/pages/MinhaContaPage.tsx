import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Avatar, Cabecalho, Carregando, Erro } from "../components/ui";
import { useCarregar } from "../hooks/useCarregar";
import { mensagemDeErro } from "../services/api";
import { atualizarUsuario, excluirUsuario } from "../services/adminService";
import { logout } from "../services/authService";
import { orcamentosDoCliente } from "../services/orcamentoService";
import { buscarUsuario, perfilDoUsuario } from "../services/prestadorService";
import { atualizarNome, getUsuarioId } from "../services/sessao";

export default function MinhaContaPage() {
    const usuarioId = getUsuarioId() ?? "";
    const navigate = useNavigate();
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [telefone, setTelefone] = useState("");
    const [pronto, setPronto] = useState(false);
    const [msg, setMsg] = useState<string | null>(null);
    const [erro, setErro] = useState<string | null>(null);

    const { dados, erro: erroCarga, carregando } = useCarregar(async () => {
        const [usuario, pedidos, perfil] = await Promise.all([
            buscarUsuario(usuarioId),
            orcamentosDoCliente(usuarioId),
            perfilDoUsuario(usuarioId),
        ]);
        return { usuario, pedidos: pedidos.length, ehPrestador: perfil !== null };
    }, [usuarioId]);

    if (dados && !pronto) {
        setNome(dados.usuario.nome);
        setEmail(dados.usuario.email);
        setTelefone(dados.usuario.telefone);
        setPronto(true);
    }

    async function salvar(e: FormEvent) {
        e.preventDefault();
        setMsg(null);
        setErro(null);
        try {
            const novo = await atualizarUsuario(usuarioId, { nome, email, telefone });
            atualizarNome(novo.nome);
            setMsg("Dados salvos.");
        } catch (err) {
            setErro(mensagemDeErro(err));
        }
    }

    async function excluir() {
        if (!window.confirm("Excluir sua conta? Essa ação não pode ser desfeita.")) return;
        try {
            await excluirUsuario(usuarioId);
            logout();
            navigate("/login", { replace: true });
        } catch (err) {
            setErro(mensagemDeErro(err));
        }
    }

    if (carregando) return <main className="pagina"><Carregando /></main>;
    if (!dados) return <main className="pagina"><Erro mensagem={erroCarga} /></main>;
    const desde = new Date(dados.usuario.criadoEm).toLocaleDateString("pt-BR", { month: "short", year: "numeric" });

    return (
        <main className="pagina media">
            <Cabecalho titulo="Minha Conta" subtitulo="Seus dados pessoais e de acesso." />
            <div className="conta">
                <div className="coluna">
                    <section className="cartao centro-texto">
                        <Avatar nome={dados.usuario.nome} tamanho="enorme" />
                        <h3>{dados.usuario.nome}</h3>
                        <p className="suave">Cliente desde {desde}</p>
                        <div className="linha-valor"><span>Pedidos feitos</span><strong>{dados.pedidos}</strong></div>
                    </section>
                    {!dados.ehPrestador && (
                        <section className="cartao convite">
                            <h3>Quer trabalhar com a 4HIRE?</h3>
                            <p>Crie seu perfil de prestador e receba pedidos na sua região.</p>
                            <Link to="/seja-prestador" className="btn-contorno">Seja um Prestador</Link>
                        </section>
                    )}
                </div>
                <div className="coluna">
                    <form className="cartao" onSubmit={salvar}>
                        <h3>👤 Dados pessoais</h3>
                        <div className="grade-2">
                            <div><label className="rotulo">Nome completo</label><input value={nome} required onChange={(e) => setNome(e.target.value)} /></div>
                            <div><label className="rotulo">Telefone</label><input value={telefone} required onChange={(e) => setTelefone(e.target.value)} /></div>
                            <div><label className="rotulo">E-mail</label><input type="email" value={email} required onChange={(e) => setEmail(e.target.value)} /></div>
                            <div><label className="rotulo">CPF</label><div className="campo-leitura">Protegido (não pode ser alterado)</div></div>
                        </div>
                        <Erro mensagem={erro} />
                        {msg && <p className="ok">{msg}</p>}
                        <div className="direita"><button className="btn-primario">Salvar alterações</button></div>
                    </form>
                    <section className="cartao perigo">
                        <h3 className="vermelho-texto">🗑️ Excluir conta</h3>
                        <p className="suave">Sua conta e seus dados de acesso serão removidos. Essa ação não pode ser desfeita.</p>
                        <button className="btn-perigo" onClick={excluir}>Excluir minha conta</button>
                    </section>
                </div>
            </div>
        </main>
    );
}
