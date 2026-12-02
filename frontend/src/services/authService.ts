import type { UsuarioAPI } from "../types/api";
import { apiFetch } from "./api";
import { limparSessao, salvarSessao } from "./sessao";

export function listarUsuarios() {
    return apiFetch<UsuarioAPI[]>("/usuarios");
}

// PROVISÓRIO: enquanto não há JWT (#14), "entrar" é escolher um usuário.
// Quando o login real existir, troque esta função por POST /auth/login.
export function entrarComo(usuario: UsuarioAPI) {
    salvarSessao({ nome: usuario.nome, usuarioId: usuario.id });
}

export function logout() {
    limparSessao();
}