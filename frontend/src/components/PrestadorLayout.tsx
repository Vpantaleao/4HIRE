import { useState } from "react";
import { NavLink, Navigate, Outlet } from "react-router-dom";
import { useCarregar } from "../hooks/useCarregar";
import { orcamentosDoPrestador } from "../services/orcamentoService";
import { ativarPerfil, perfilDoUsuario } from "../services/prestadorService";
import { getUsuarioId } from "../services/sessao";
import type { ContextoPrestador } from "../hooks/usePrestador";
import { Carregando, Erro } from "./ui";

export default function PrestadorLayout() {
    const usuarioId = getUsuarioId() ?? "";
    const { dados: perfil, erro, carregando, recarregar } = useCarregar(
        () => perfilDoUsuario(usuarioId),
        [usuarioId],
    );
    const [falha, setFalha] = useState<string | null>(null);
    const pendentes = useCarregar(
        async () =>
            perfil ? (await orcamentosDoPrestador(perfil.id, "SOLICITADO")).length : 0,
        [perfil?.id],
    );

    if (carregando) return <Carregando />;
    if (erro) return <main className="pagina"><Erro mensagem={erro} /></main>;
    if (perfil === null) return <Navigate to="/seja-prestador" replace />;

    async function alternar() {
        if (!perfil) return;
        try {
            await ativarPerfil(perfil.id, !perfil.ativo);
            recarregar();
        } catch (e) {
            setFalha(e instanceof Error ? e.message : "Erro ao atualizar.");
        }
    }

    const contexto: ContextoPrestador = { perfil, recarregarPerfil: recarregar };

    return (
        <>
            <div className="subnav">
                <nav>
                    <NavLink to="/prestador" end className={({ isActive }) => (isActive ? "sub ativa" : "sub")}>
                        Painel
                    </NavLink>
                    <NavLink to="/prestador/pedidos" className={({ isActive }) => (isActive ? "sub ativa" : "sub")}>
                        Pedidos recebidos
                        {(pendentes.dados ?? 0) > 0 && <span className="contador">{pendentes.dados}</span>}
                    </NavLink>
                    <NavLink to="/prestador/perfil" className={({ isActive }) => (isActive ? "sub ativa" : "sub")}>
                        Perfil profissional
                    </NavLink>
                    <NavLink to="/prestador/avaliacoes" className={({ isActive }) => (isActive ? "sub ativa" : "sub")}>
                        Avaliações
                    </NavLink>
                </nav>
                <label className="interruptor">
                    <span className="suave">Perfil visível nas buscas</span>
                    <button
                        type="button"
                        role="switch"
                        aria-checked={perfil.ativo}
                        className={perfil.ativo ? "chave ligada" : "chave"}
                        onClick={alternar}
                    />
                    <strong className={perfil.ativo ? "verde-texto" : "suave"}>
                        {perfil.ativo ? "Ativo" : "Oculto"}
                    </strong>
                </label>
            </div>
            {falha && <p className="erro" style={{ padding: "8px 48px" }}>{falha}</p>}
            <Outlet context={contexto} />
        </>
    );
}
