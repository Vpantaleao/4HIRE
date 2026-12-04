import { Link } from "react-router-dom";
import { Cabecalho, Carregando, Erro } from "../../components/ui";
import { useCarregar } from "../../hooks/useCarregar";
import { listarUsuarios } from "../../services/authService";
import { buscarPrestadores, listarCategorias } from "../../services/prestadorService";

export default function VisaoGeralPage() {
    const { dados, erro, carregando } = useCarregar(async () => {
        const [usuarios, prestadores, categorias] = await Promise.all([
            listarUsuarios(),
            buscarPrestadores({ apenasAtivos: false }),
            listarCategorias(),
        ]);
        return { usuarios, prestadores, categorias };
    }, []);

    if (carregando) return <main className="admin-pagina"><Carregando /></main>;
    if (!dados) return <main className="admin-pagina"><Erro mensagem={erro} /></main>;
    const { usuarios, prestadores, categorias } = dados;
    const ativos = prestadores.filter((p) => p.ativo).length;
    const pendentes = prestadores.filter((p) => !p.verificadoAntecedentes || !p.verificadoTecnico);

    return (
        <main className="admin-pagina">
            <Cabecalho titulo="Visão geral" />
            <div className="grade-cards">
                <div className="indicador"><small>Usuários</small><strong>{usuarios.length}</strong><span>cadastrados</span></div>
                <div className="indicador"><small>Prestadores ativos</small><strong>{ativos}</strong><span>de {prestadores.length} perfis</span></div>
                <div className="indicador"><small>Aguardando verificação</small><strong>{pendentes.length}</strong><span>prestadores</span></div>
                <div className="indicador"><small>Categorias</small><strong>{categorias.length}</strong><span>na árvore de serviços</span></div>
            </div>
            <section className="cartao">
                <h3>🔔 Precisa da sua atenção</h3>
                <div className="linha-atencao">
                    <span>{pendentes.length} prestadores aguardando verificação</span>
                    <Link to="/admin/prestadores" className="btn-mini">Verificar prestadores ›</Link>
                </div>
            </section>
            <p className="fino">Métricas de pedidos e pagamentos dependem de endpoints de resumo que a API ainda não tem.</p>
        </main>
    );
}
