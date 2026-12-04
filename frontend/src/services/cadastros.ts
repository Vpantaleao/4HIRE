import type { CategoriaAPI, PrestadorBuscaAPI, UsuarioAPI } from "../types/api";
import { listarUsuarios } from "./authService";
import { buscarPrestadores, listarCategorias } from "./prestadorService";

// Tabelas de consulta (id -> nome) para as telas que listam pedidos, já que
// a API devolve só ids nos orçamentos.
export interface Cadastros {
    usuarios: Map<string, UsuarioAPI>;
    prestadores: Map<string, PrestadorBuscaAPI>; // chave: id do perfil
    categorias: Map<number, CategoriaAPI>;
}

export async function carregarCadastros(): Promise<Cadastros> {
    const [usuarios, prestadores, categorias] = await Promise.all([
        listarUsuarios(),
        buscarPrestadores({ apenasAtivos: false }),
        listarCategorias(),
    ]);
    return {
        usuarios: new Map(usuarios.map((u) => [u.id, u])),
        prestadores: new Map(prestadores.map((p) => [p.id, p])),
        categorias: new Map(categorias.map((c) => [c.id, c])),
    };
}
