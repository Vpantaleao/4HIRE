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

    // O login já devolve token, id, nome e perfil de quem entrou.
    salvarSessao(resposta);
    return resposta;
}

export function logout() {
    limparSessao();
}
