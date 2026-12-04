import type { CategoriaAPI, PrestadorBuscaAPI, UsuarioAPI } from "../types/api";
import { apiFetch } from "./api";

export interface DadosCategoria {
    nome: string;
    descricao: string;
    categoriaPaiId: number | null;
}

export function criarCategoria(dados: DadosCategoria) {
    return apiFetch<CategoriaAPI>("/categorias", {
        method: "POST",
        body: JSON.stringify(dados),
    });
}

export function atualizarCategoria(id: number, dados: DadosCategoria) {
    return apiFetch<CategoriaAPI>(`/categorias/${id}`, {
        method: "PUT",
        body: JSON.stringify(dados),
    });
}

export function excluirCategoria(id: number) {
    return apiFetch<void>(`/categorias/${id}`, { method: "DELETE" });
}

export function definirVerificacao(
    perfilId: string,
    verificadoAntecedentes: boolean,
    verificadoTecnico: boolean,
) {
    return apiFetch<PrestadorBuscaAPI>(`/prestadores/${perfilId}/verificacao`, {
        method: "PATCH",
        body: JSON.stringify({ verificadoAntecedentes, verificadoTecnico }),
    });
}

export function excluirUsuario(id: string) {
    return apiFetch<void>(`/usuarios/${id}`, { method: "DELETE" });
}

export function atualizarUsuario(
    id: string,
    dados: { nome: string; email: string; telefone: string },
) {
    return apiFetch<UsuarioAPI>(`/usuarios/${id}`, {
        method: "PUT",
        body: JSON.stringify(dados),
    });
}
