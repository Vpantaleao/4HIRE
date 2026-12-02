import type {
    ConversaAPI,
    MensagemAPI,
    PerfilPrestadorAPI,
} from "../types/api";
import { ApiError, apiFetch } from "./api";
import { listarUsuarios } from "./authService";

export interface ItemConversa {
    conversa: ConversaAPI;
    outroNome: string;
    papel: "cliente" | "prestador";
    naoLidas: number;
}

export function listarMensagens(conversaId: string) {
    return apiFetch<MensagemAPI[]>(`/conversas/${conversaId}/mensagens`);
}

export function enviarMensagem(
    conversaId: string,
    remetenteId: string,
    conteudoTexto: string,
) {
    return apiFetch<MensagemAPI>(`/conversas/${conversaId}/mensagens`, {
        method: "POST",
        body: JSON.stringify({ remetenteId, conteudoTexto }),
    });
}

export function marcarLidas(conversaId: string, leitorId: string) {
    return apiFetch<{ marcadas: number }>(
        `/conversas/${conversaId}/mensagens/lidas?leitorId=${leitorId}`,
        { method: "PATCH" },
    );
}

async function contarNaoLidas(conversaId: string, usuarioId: string) {
    const resposta = await apiFetch<{ naoLidas: number }>(
        `/conversas/${conversaId}/mensagens/nao-lidas?usuarioId=${usuarioId}`,
    );
    return resposta.naoLidas;
}

// O usuário só tem perfil se for prestador; para os demais a API devolve 404.
async function meuPerfil(usuarioId: string) {
    try {
        return await apiFetch<PerfilPrestadorAPI>(
            `/prestadores/usuario/${usuarioId}`,
        );
    } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
            return null;
        }
        throw err;
    }
}

export async function carregarConversas(
    usuarioId: string,
): Promise<ItemConversa[]> {
    const [perfil, usuarios, prestadores, comoCliente] = await Promise.all([
        meuPerfil(usuarioId),
        listarUsuarios(),
        apiFetch<PerfilPrestadorAPI[]>("/prestadores?apenasAtivos=false"),
        apiFetch<ConversaAPI[]>(`/conversas/cliente/${usuarioId}`),
    ]);

    const comoPrestador = perfil
        ? await apiFetch<ConversaAPI[]>(`/conversas/prestador/${perfil.id}`)
        : [];

    const todas = [...comoCliente, ...comoPrestador];

    return Promise.all(
        todas.map(async (conversa) => {
            const euSouCliente = conversa.clienteId === usuarioId;
            const outroNome = euSouCliente
                ? prestadores.find((p) => p.id === conversa.perfilPrestadorId)
                    ?.usuarioNome
                : usuarios.find((u) => u.id === conversa.clienteId)?.nome;

            return {
                conversa,
                outroNome: outroNome ?? "Usuário desconhecido",
                papel: euSouCliente ? "cliente" : "prestador",
                naoLidas: await contarNaoLidas(conversa.id, usuarioId),
            } satisfies ItemConversa;
        }),
    );
}