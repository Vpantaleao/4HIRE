import type {
    MetodoPagamento,
    StatusOrcamento,
    StatusPagamento,
    Turno,
} from "../types/api";

export function iniciais(nome: string) {
    return nome
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0].toUpperCase())
        .join("");
}

export function moeda(valor: number | null | undefined) {
    return valor === null || valor === undefined
        ? "—"
        : valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function dataBR(iso: string | null | undefined) {
    return iso ? new Date(iso).toLocaleDateString("pt-BR") : "—";
}

export function dataHoraBR(iso: string | null | undefined) {
    return iso
        ? new Date(iso).toLocaleString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
        })
        : "—";
}

export function diaMes(iso: string | null | undefined) {
    return iso
        ? new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })
        : "—";
}

export const TURNO: Record<Turno, string> = {
    MANHA: "Manhã",
    TARDE: "Tarde",
    NOITE: "Noite",
};

export const HORA_DO_TURNO: Record<Turno, string> = {
    MANHA: "09:00:00",
    TARDE: "14:00:00",
    NOITE: "19:00:00",
};

export function dataTurno(data: string | null, turno: Turno | null) {
    if (!data && !turno) return "—";
    return `${diaMes(data)}${turno ? ` · ${TURNO[turno]}` : ""}`;
}

export const STATUS: Record<StatusOrcamento, { rotulo: string; classe: string }> = {
    SOLICITADO: { rotulo: "Aguardando orçamento", classe: "amarelo" },
    ORCADO: { rotulo: "Orçamento recebido", classe: "azul" },
    ACEITO: { rotulo: "Aceito", classe: "indigo" },
    AGENDADO: { rotulo: "Agendado", classe: "roxo" },
    EM_ANDAMENTO: { rotulo: "Em andamento", classe: "ciano" },
    CONCLUIDO: { rotulo: "Concluído", classe: "verde" },
    CANCELADO: { rotulo: "Cancelado", classe: "vermelho" },
};

export const STATUS_PAGAMENTO: Record<StatusPagamento, { rotulo: string; classe: string }> = {
    PENDENTE: { rotulo: "Pendente", classe: "amarelo" },
    PAGO: { rotulo: "Pago", classe: "verde" },
    FALHOU: { rotulo: "Falhou", classe: "vermelho" },
    ESTORNADO: { rotulo: "Estornado", classe: "cinza" },
};

export const METODO: Record<MetodoPagamento, string> = {
    PIX: "PIX",
    CARTAO_CREDITO: "Cartão de crédito",
    CARTAO_DEBITO: "Cartão de débito",
    BOLETO: "Boleto",
};
