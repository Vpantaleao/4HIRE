import type { Perfil } from "../types/api";

const CHAVE_TOKEN = "4hire_token";
const CHAVE_NOME = "4hire_nome";
const CHAVE_USUARIO = "4hire_usuario_id";
const CHAVE_PERFIL = "4hire_perfil";

export interface Sessao {
    token: string;
    nome: string;
    usuarioId: string;
    perfil: Perfil;
}

export function salvarSessao(sessao: Sessao) {
    localStorage.setItem(CHAVE_TOKEN, sessao.token);
    localStorage.setItem(CHAVE_NOME, sessao.nome);
    localStorage.setItem(CHAVE_USUARIO, sessao.usuarioId);
    localStorage.setItem(CHAVE_PERFIL, sessao.perfil);
}

export function getToken(): string | null {
    return localStorage.getItem(CHAVE_TOKEN);
}

export function getNome(): string | null {
    return localStorage.getItem(CHAVE_NOME);
}

export function getUsuarioId(): string | null {
    return localStorage.getItem(CHAVE_USUARIO);
}

export function getPerfil(): Perfil | null {
    return localStorage.getItem(CHAVE_PERFIL) as Perfil | null;
}

export function atualizarNome(nome: string) {
    localStorage.setItem(CHAVE_NOME, nome);
}

export function estaLogado(): boolean {
    return getToken() !== null && getUsuarioId() !== null;
}

export function limparSessao() {
    localStorage.removeItem(CHAVE_TOKEN);
    localStorage.removeItem(CHAVE_NOME);
    localStorage.removeItem(CHAVE_USUARIO);
    localStorage.removeItem(CHAVE_PERFIL);
}
