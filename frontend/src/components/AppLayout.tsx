import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { logout } from "../services/authService";
import { carregarConversas } from "../services/chatService";
import { perfilDoUsuario } from "../services/prestadorService";
import { getNome, getUsuarioId } from "../services/sessao";
import { Avatar } from "./ui";

const ABAS = [
    { para: "/", rotulo: "Início", exato: true },
    { para: "/pedidos", rotulo: "Meus Pedidos", exato: false },
    { para: "/conversas", rotulo: "Mensagens", exato: false },
    { para: "/conta", rotulo: "Minha Conta", exato: false },
];

export default function AppLayout() {
    const navigate = useNavigate();
    const nome = getNome() ?? "";
    const usuarioId = getUsuarioId() ?? "";
    const [ehPrestador, setEhPrestador] = useState(false);
    const [naoLidas, setNaoLidas] = useState(0);

    useEffect(() => {
        let ativo = true;
        perfilDoUsuario(usuarioId)
            .then((perfil) => {
                if (ativo) setEhPrestador(perfil !== null);
            })
            .catch(() => {});

        async function contar() {
            try {
                const itens = await carregarConversas(usuarioId);
                if (ativo) setNaoLidas(itens.reduce((s, i) => s + i.naoLidas, 0));
            } catch {
                /* a navbar não deve quebrar por causa do contador */
            }
        }
        contar();
        const timer = setInterval(contar, 15000);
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
        <>
            <header className="navbar">
                <NavLink to="/" className="logo">
                    <span className="logo-icone">✓</span>4HIRE
                </NavLink>
                <nav className="abas">
                    {ABAS.map((a) => (
                        <NavLink
                            key={a.para}
                            to={a.para}
                            end={a.exato}
                            className={({ isActive }) => (isActive ? "aba ativa" : "aba")}
                        >
                            {a.rotulo}
                            {a.para === "/conversas" && naoLidas > 0 && (
                                <span className="contador">{naoLidas}</span>
                            )}
                        </NavLink>
                    ))}
                    <span className="separador" />
                    {ehPrestador ? (
                        <NavLink
                            to="/prestador"
                            className={({ isActive }) => (isActive ? "btn-area ativa" : "btn-area")}
                        >
                            Área do Prestador
                        </NavLink>
                    ) : (
                        <Link to="/seja-prestador" className="btn-contorno">
                            Seja um Prestador
                        </Link>
                    )}
                </nav>
                <div className="usuario">
                    <Avatar nome={nome} tamanho="pequeno" />
                    <strong>{nome.split(" ")[0]}</strong>
                    <button className="btn-sair" onClick={sair}>
                        Sair da conta
                    </button>
                </div>
            </header>
            <Outlet />
        </>
    );
}
