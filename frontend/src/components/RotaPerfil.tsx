import { Navigate, Outlet } from "react-router-dom";
import { getPerfil } from "../services/sessao";
import type { Perfil } from "../types/api";

// Barra quem não tem o perfil exigido. O back-end também confere; isto só evita
// mostrar telas que a pessoa não poderia usar.
export default function RotaPerfil({ perfil, para }: { perfil: Perfil; para: string }) {
    return getPerfil() === perfil ? <Outlet /> : <Navigate to={para} replace />;
}

// Administrador usa o layout próprio; as telas de cliente mandam ele para lá.
export function SomenteNaoAdmin() {
    return getPerfil() === "ADMINISTRADOR" ? <Navigate to="/admin" replace /> : <Outlet />;
}
