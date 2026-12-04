import type { AvaliacaoAPI } from "../types/api";
import { apiFetch } from "./api";

export function criarAvaliacao(orcamentoId: string, nota: number, comentario: string) {
    return apiFetch<AvaliacaoAPI>("/avaliacoes", {
        method: "POST",
        body: JSON.stringify({ orcamentoId, nota, comentario: comentario || null }),
    });
}

export function avaliacoesDoPrestador(perfilPrestadorId: string) {
    return apiFetch<AvaliacaoAPI[]>(`/avaliacoes/prestador/${perfilPrestadorId}`);
}
