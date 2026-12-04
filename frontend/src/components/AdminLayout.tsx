import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useCarregar } from "../hooks/useCarregar";
import { logout } from "../services/authService";
import { buscarPrestadores } from "../services/prestadorService";
import { getNome } from "../services/sessao";
import { Avatar } from "./ui";

const ITENS = [
    { para: "/admin", rotulo: "Visão geral", exato: true },
    { para: "/admin/prestadores", rotulo: "Verificar prestadores", exato: false },
    { para: "/admin/categorias", rotulo: "Categorias", exato: false },
    { para: "/admin/usuarios", rotulo: "Usuários", exato: false },
    { para: "/admin/pagamentos", rotulo: "Pagamentos", exato: false },
];

export default function AdminLayout() {
    const navigate = useNavigate();
    const nome = getNome() ?? "Administrador";
    const [versao] = useState(0);
    const { dados } = useCarregar(() => buscarPrestadores({ apenasAtivos: false }), [versao]);
    const pendentes = (dados ?? []).filter(
        (p) => !p.verificadoAntecedentes || !p.verificadoTecnico,
    ).length;

    function sair() {
        logout();
        navigate("/login", { replace: true });
    }

    return (
        <div className="admin">
            <aside className="admin-lateral">
                <div className="admin-logo">
                    <span className="logo-icone">✓</span>
                    <strong>4HIRE</strong>
                    <span className="selo-admin">ADMIN</span>
                </div>
                <p className="admin-grupo">GERENCIAR</p>
                <nav>
                    {ITENS.map((i) => (
                        <NavLink
                            key={i.para}
                            to={i.para}
                            end={i.exato}
                            className={({ isActive }) => (isActive ? "admin-item ativo" : "admin-item")}
                        >
                            {i.rotulo}
                            {i.para === "/admin/prestadores" && pendentes > 0 && (
                                <span className="contador">{pendentes}</span>
                            )}
                        </NavLink>
                    ))}
                </nav>
                <div className="admin-rodape">
                    <div className="admin-usuario">
                        <Avatar nome={nome} tamanho="pequeno" />
                        <div>
                            <strong>{nome}</strong>
                        </div>
                    </div>
                    <button className="admin-sair" onClick={sair}>Sair da conta</button>
                </div>
            </aside>
            <div className="admin-conteudo">
                <Outlet />
            </div>
        </div>
    );
}
