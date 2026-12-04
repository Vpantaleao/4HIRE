import type { MetodoPagamento, PagamentoAPI, StatusPagamento } from "../types/api";
import { apiFetch } from "./api";

export function criarPagamento(orcamentoId: string, metodo: MetodoPagamento) {
    return apiFetch<PagamentoAPI>("/pagamentos", {
        method: "POST",
        body: JSON.stringify({ orcamentoId, metodo }),
    });
}

export function pagamentosDoOrcamento(orcamentoId: string) {
    return apiFetch<PagamentoAPI[]>(`/pagamentos/orcamento/${orcamentoId}`);
}

// Só administrador: todos os pagamentos, mais recentes primeiro.
export function listarPagamentos(status?: StatusPagamento) {
    const q = status ? `?status=${status}` : "";
    return apiFetch<PagamentoAPI[]>(`/pagamentos${q}`);
}

export function estornarPagamento(id: string) {
    return apiFetch<PagamentoAPI>(`/pagamentos/${id}/estornar`, { method: "PATCH" });
}
