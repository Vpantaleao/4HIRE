import type { MetodoPagamento, PagamentoAPI } from "../types/api";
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

export function estornarPagamento(id: string) {
    return apiFetch<PagamentoAPI>(`/pagamentos/${id}/estornar`, { method: "PATCH" });
}
