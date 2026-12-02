import type { ErroAPI } from "../types/api";
import { getToken, limparSessao } from "./sessao";

const API_URL = import.meta.env.VITE_API_URL ?? "/api";

export class ApiError extends Error {
    status: number;

    constructor(status: number, mensagem: string) {
        super(mensagem);
        this.status = status;
    }
}

export function mensagemDeErro(err: unknown): string {
    if (err instanceof ApiError) {
        return err.message;
    }
    return "Não foi possível conectar ao servidor.";
}

export async function apiFetch<T>(
    caminho: string,
    opcoes: RequestInit = {},
): Promise<T> {
    const token = getToken();

    const headers = new Headers(opcoes.headers);
    headers.set("Content-Type", "application/json");
    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    const resposta = await fetch(`${API_URL}${caminho}`, { ...opcoes, headers });

    if (resposta.status === 401 && token) {
        limparSessao();
        window.location.href = "/login";
    }

    if (!resposta.ok) {
        const erro = (await resposta.json().catch(() => null)) as ErroAPI | null;
        throw new ApiError(
            resposta.status,
            erro?.mensagem ?? `Erro ${resposta.status}`,
        );
    }

    if (resposta.status === 204) {
        return undefined as T;
    }
    return (await resposta.json()) as T;
}