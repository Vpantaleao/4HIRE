import { useOutletContext } from "react-router-dom";
import type { PerfilPrestadorDetalheAPI } from "../types/api";

export interface ContextoPrestador {
    perfil: PerfilPrestadorDetalheAPI;
    recarregarPerfil: () => void;
}

export function usePrestador() {
    return useOutletContext<ContextoPrestador>();
}
