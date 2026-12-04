import type {
    HistoricoStatusAPI,
    OrcamentoAPI,
    StatusOrcamento,
    Turno,
} from "../types/api";
import { apiFetch } from "./api";

export interface NovoOrcamento {
    perfilPrestadorId: string;
    categoriaId: number;
    conversaId: string;
    descricaoServico: string;
    enderecoTexto: string;
    dataAgendamento?: string;
    turnoPreferencia?: Turno;
}

export function criarOrcamento(dados: NovoOrcamento) {
    return apiFetch<OrcamentoAPI>("/orcamentos", {
        method: "POST",
        body: JSON.stringify(dados),
    });
}

export function buscarOrcamento(id: string) {
    return apiFetch<OrcamentoAPI>(`/orcamentos/${id}`);
}

export function orcamentosDoCliente(clienteId: string, status?: StatusOrcamento) {
    const q = status ? `?status=${status}` : "";
    return apiFetch<OrcamentoAPI[]>(`/orcamentos/cliente/${clienteId}${q}`);
}

export function orcamentosDoPrestador(perfilId: string, status?: StatusOrcamento) {
    const q = status ? `?status=${status}` : "";
    return apiFetch<OrcamentoAPI[]>(`/orcamentos/prestador/${perfilId}${q}`);
}

export function historico(id: string) {
    return apiFetch<HistoricoStatusAPI[]>(`/orcamentos/${id}/historico`);
}

export function orcar(id: string, valorVisitaTecnica: number, valorMaoDeObra: number) {
    return apiFetch<OrcamentoAPI>(`/orcamentos/${id}/orcar`, {
        method: "PATCH",
        body: JSON.stringify({ valorVisitaTecnica, valorMaoDeObra }),
    });
}

export function agendar(id: string, dataAgendamento: string, turnoPreferencia?: Turno) {
    return apiFetch<OrcamentoAPI>(`/orcamentos/${id}/agendar`, {
        method: "PATCH",
        body: JSON.stringify({ dataAgendamento, turnoPreferencia }),
    });
}

type Transicao = "aceitar" | "iniciar" | "concluir" | "cancelar";

export function transicionar(id: string, acao: Transicao, observacao?: string) {
    return apiFetch<OrcamentoAPI>(`/orcamentos/${id}/${acao}`, {
        method: "PATCH",
        body: JSON.stringify({ observacao: observacao ?? null }),
    });
}
