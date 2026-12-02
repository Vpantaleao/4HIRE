const CHAVE_TOKEN = "4hire_token";
const CHAVE_NOME = "4hire_nome";
const CHAVE_USUARIO = "4hire_usuario_id";

export interface Sessao {
    token?: string;
    nome: string;
    usuarioId: string;
}

export function salvarSessao(sessao: Sessao) {
    if (sessao.token) {
        localStorage.setItem(CHAVE_TOKEN, sessao.token);
    }
    localStorage.setItem(CHAVE_NOME, sessao.nome);
    localStorage.setItem(CHAVE_USUARIO, sessao.usuarioId);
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

export function estaLogado(): boolean {
    return getUsuarioId() !== null;
}

export function limparSessao() {
    localStorage.removeItem(CHAVE_TOKEN);
    localStorage.removeItem(CHAVE_NOME);
    localStorage.removeItem(CHAVE_USUARIO);
}