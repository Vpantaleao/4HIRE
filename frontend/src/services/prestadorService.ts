import type {
    CategoriaArvoreAPI,
    CategoriaAPI,
    ConversaAPI,
    MediaAvaliacaoAPI,
    PerfilPrestadorDetalheAPI,
    PrestadorBuscaAPI,
    PrestadorCategoriaAPI,
    UsuarioAPI,
} from "../types/api";
import { ApiError, apiFetch } from "./api";

export interface FiltroBusca {
    categoriaId?: number;
    nome?: string;
    ordenarPor?: "nome" | "nota" | "preco";
    apenasAtivos?: boolean;
}

export function buscarPrestadores(filtro: FiltroBusca = {}) {
    const params = new URLSearchParams();
    if (filtro.categoriaId !== undefined) {
        params.set("categoriaId", String(filtro.categoriaId));
    }
    if (filtro.nome) params.set("nome", filtro.nome);
    if (filtro.ordenarPor) params.set("ordenarPor", filtro.ordenarPor);
    if (filtro.apenasAtivos === false) params.set("apenasAtivos", "false");
    const query = params.toString();
    return apiFetch<PrestadorBuscaAPI[]>(`/prestadores${query ? `?${query}` : ""}`);
}

export function buscarPerfil(id: string) {
    return apiFetch<PerfilPrestadorDetalheAPI>(`/prestadores/${id}`);
}

export function mediaAvaliacao(id: string) {
    return apiFetch<MediaAvaliacaoAPI>(`/avaliacoes/prestador/${id}/media`);
}

export function categoriasDoPrestador(id: string) {
    return apiFetch<PrestadorCategoriaAPI[]>(`/prestador-categorias/prestador/${id}`);
}

export function arvoreCategorias() {
    return apiFetch<CategoriaArvoreAPI[]>("/categorias/arvore");
}

export function listarCategorias() {
    return apiFetch<CategoriaAPI[]>("/categorias");
}

export function buscarUsuario(id: string) {
    return apiFetch<UsuarioAPI>(`/usuarios/${id}`);
}

// Idempotente: se a conversa já existe, a API devolve a mesma.
export function iniciarConversa(perfilPrestadorId: string) {
    return apiFetch<ConversaAPI>("/conversas", {
        method: "POST",
        body: JSON.stringify({ perfilPrestadorId }),
    });
}

// Só quem é prestador tem perfil; para os demais a API devolve 404.
export async function perfilDoUsuario(usuarioId: string) {
    try {
        return await apiFetch<PerfilPrestadorDetalheAPI>(
            `/prestadores/usuario/${usuarioId}`,
        );
    } catch (err) {
        if (err instanceof ApiError && err.status === 404) return null;
        throw err;
    }
}

export function criarPerfil(dados: {
    usuarioId: string;
    biografia: string;
    raioAtendimentoKm: number;
}) {
    return apiFetch<PerfilPrestadorDetalheAPI>("/prestadores", {
        method: "POST",
        body: JSON.stringify(dados),
    });
}

export function atualizarPerfil(
    id: string,
    dados: { biografia: string; raioAtendimentoKm: number },
    atual: PerfilPrestadorDetalheAPI,
) {
    return apiFetch<PerfilPrestadorDetalheAPI>(`/prestadores/${id}`, {
        method: "PUT",
        body: JSON.stringify({
            ...dados,
            latitudeBase: atual.latitudeBase,
            longitudeBase: atual.longitudeBase,
        }),
    });
}

export function ativarPerfil(id: string, ativo: boolean) {
    return apiFetch<PerfilPrestadorDetalheAPI>(
        `/prestadores/${id}/${ativo ? "ativar" : "desativar"}`,
        { method: "PATCH" },
    );
}

export function vincularCategoria(
    perfilPrestadorId: string,
    categoriaId: number,
    precoBaseCategoria: number,
) {
    return apiFetch<PrestadorCategoriaAPI>("/prestador-categorias", {
        method: "POST",
        body: JSON.stringify({ perfilPrestadorId, categoriaId, precoBaseCategoria }),
    });
}

export function atualizarPreco(
    perfilPrestadorId: string,
    categoriaId: number,
    precoBaseCategoria: number,
) {
    return apiFetch<PrestadorCategoriaAPI>(
        `/prestador-categorias/prestador/${perfilPrestadorId}/categoria/${categoriaId}`,
        { method: "PUT", body: JSON.stringify({ precoBaseCategoria }) },
    );
}

export function desvincularCategoria(perfilPrestadorId: string, categoriaId: number) {
    return apiFetch<void>(
        `/prestador-categorias/prestador/${perfilPrestadorId}/categoria/${categoriaId}`,
        { method: "DELETE" },
    );
}
