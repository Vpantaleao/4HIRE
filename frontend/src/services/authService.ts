import type { LoginResponseAPI, UsuarioAPI } from "../types/api";
import { apiFetch } from "./api";
import { limparSessao, salvarSessao } from "./sessao";

export interface NovoUsuario {
    nome: string;
    email: string;
    senha: string;
    telefone: string;
    cpf: string;
}

export function listarUsuarios() {
    return apiFetch<UsuarioAPI[]>("/usuarios");
}

export function cadastrar(dados: NovoUsuario) {
    return apiFetch<UsuarioAPI>("/usuarios", {
        method: "POST",
        body: JSON.stringify(dados),
    });
}

export async function entrar(email: string, senha: string) {
    const resposta = await apiFetch<LoginResponseAPI>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, senha }),
    });

    // O login não devolve o id: guardamos o token e buscamos o usuário pelo e-mail.
    // TROCAR quando a API devolver usuarioId (ou GET /usuarios/me).
    salvarSessao({ ...resposta, usuarioId: "" });
    const usuarios = await listarUsuarios();
    const eu = usuarios.find(
        (u) => u.email.toLowerCase() === email.toLowerCase(),
    );
    if (!eu) {
        limparSessao();
        throw new Error("Não foi possível carregar o usuário.");
    }
    salvarSessao({ ...resposta, usuarioId: eu.id });
    return resposta;
}

export function logout() {
    limparSessao();
}
