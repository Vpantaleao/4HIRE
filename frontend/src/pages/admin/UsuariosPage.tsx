import { useState } from "react";
import { Avatar, Cabecalho, Carregando, Erro, Selo } from "../../components/ui";
import { useCarregar } from "../../hooks/useCarregar";
import { dataBR } from "../../lib/format";
import { mensagemDeErro } from "../../services/api";
import { excluirUsuario } from "../../services/adminService";
import { listarUsuarios } from "../../services/authService";
import { buscarPrestadores } from "../../services/prestadorService";

type Filtro = "todos" | "clientes" | "prestadores";
const POR_PAGINA = 10;

export default function UsuariosPage() {
    const [filtro, setFiltro] = useState<Filtro>("todos");
    const [pagina, setPagina] = useState(0);
    const [busca, setBusca] = useState("");
    const [erroAcao, setErroAcao] = useState<string | null>(null);

    const { dados, erro, carregando, recarregar } = useCarregar(async () => {
        const [usuarios, prestadores] = await Promise.all([
            listarUsuarios(),
            buscarPrestadores({ apenasAtivos: false }),
        ]);
        return { usuarios, prestadores: new Set(prestadores.map((p) => p.usuarioId)) };
    }, []);

    async function excluir(id: string, nome: string) {
        if (!window.confirm(`Excluir o usuário ${nome}?`)) return;
        setErroAcao(null);
        try {
            await excluirUsuario(id);
            recarregar();
        } catch (e) {
            setErroAcao(mensagemDeErro(e));
        }
    }

    if (carregando) return <main className="admin-pagina"><Carregando /></main>;
    if (!dados) return <main className="admin-pagina"><Erro mensagem={erro} /></main>;
    const { usuarios, prestadores } = dados;

    const filtrados = usuarios
        .filter((u) => filtro === "todos" || (filtro === "prestadores") === prestadores.has(u.id))
        .filter((u) => `${u.nome} ${u.email}`.toLowerCase().includes(busca.toLowerCase()))
        .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
    const paginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
    const atual = Math.min(pagina, paginas - 1);
    const visiveis = filtrados.slice(atual * POR_PAGINA, (atual + 1) * POR_PAGINA);

    return (
        <main className="admin-pagina">
            <Cabecalho titulo="Usuários" subtitulo="A lista nunca mostra senha nem CPF." />
            <div className="barra-filtros">
                <div className="chips">
                    {(["todos", "clientes", "prestadores"] as Filtro[]).map((f) => (
                        <button key={f} className={filtro === f ? "chip ativo" : "chip"}
                                onClick={() => { setFiltro(f); setPagina(0); }}>
                            {f === "todos" ? `Todos (${usuarios.length})` : f === "clientes" ? "Clientes" : "Prestadores"}
                        </button>
                    ))}
                </div>
                <input className="busca" placeholder="Buscar por nome ou e-mail" value={busca}
                       onChange={(e) => { setBusca(e.target.value); setPagina(0); }} />
            </div>
            <Erro mensagem={erroAcao} />
            <div className="tabela-caixa">
                <table className="tabela">
                    <thead><tr><th>Nome</th><th>E-mail</th><th>Telefone</th><th>Perfil</th><th>Cadastro</th><th /></tr></thead>
                    <tbody>
                        {visiveis.map((u) => (
                            <tr key={u.id}>
                                <td><div className="celula-pessoa"><Avatar nome={u.nome} tamanho="pequeno" /><strong>{u.nome}</strong></div></td>
                                <td>{u.email}</td>
                                <td>{u.telefone}</td>
                                <td><Selo classe={prestadores.has(u.id) ? "azul" : "cinza"}>{prestadores.has(u.id) ? "Cliente + Prestador" : "Cliente"}</Selo></td>
                                <td>{dataBR(u.criadoEm)}</td>
                                <td className="direita"><button className="btn-perigo mini" onClick={() => excluir(u.id, u.nome)}>🗑</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className="paginacao">
                    <span className="suave">Mostrando {filtrados.length === 0 ? 0 : atual * POR_PAGINA + 1}–{atual * POR_PAGINA + visiveis.length} de {filtrados.length}</span>
                    <div className="chips">
                        <button className="btn-mini" disabled={atual === 0} onClick={() => setPagina(atual - 1)}>Anterior</button>
                        <button className="btn-mini" disabled={atual >= paginas - 1} onClick={() => setPagina(atual + 1)}>Próxima</button>
                    </div>
                </div>
            </div>
        </main>
    );
}
