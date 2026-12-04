import { Link } from "react-router-dom";
import { Avatar, Carregando, Erro } from "../components/ui";
import { useCarregar } from "../hooks/useCarregar";
import { arvoreCategorias, buscarPrestadores } from "../services/prestadorService";

const ICONES: Record<string, string> = {
    encanador: "🚰",
    desentupidor: "🚽",
    reformas: "🔨",
    diarista: "🪣",
    eletricista: "⚡",
    pintura: "🖌️",
};

export default function InicioPage() {
    const categorias = useCarregar(arvoreCategorias, []);
    const destaques = useCarregar(() => buscarPrestadores({ ordenarPor: "nota" }), []);

    return (
        <main className="pagina">
            <section className="hero">
                <h1>Os melhores profissionais para sua casa ou negócio.</h1>
                <p>
                    Contrate eletricistas, encanadores, reformas e manutenções com total
                    segurança e garantia 4HIRE.
                </p>
            </section>

            <h2 className="secao">Categorias de Serviços</h2>
            <Erro mensagem={categorias.erro} />
            {categorias.carregando && <Carregando />}
            <div className="grade-categorias">
                {(categorias.dados ?? []).map((c) => (
                    <Link key={c.id} to={`/categorias/${c.id}`} className="cartao-categoria">
                        <span className="icone-categoria">{ICONES[c.nome.toLowerCase()] ?? "🛠️"}</span>
                        <strong>{c.nome}</strong>
                    </Link>
                ))}
            </div>

            <h2 className="secao">Profissionais em Destaque</h2>
            <Erro mensagem={destaques.erro} />
            {destaques.dados?.length === 0 && (
                <p className="vazio">Nenhum prestador cadastrado ainda.</p>
            )}
            <div className="grade-destaques">
                {(destaques.dados ?? []).slice(0, 4).map((p) => (
                    <Link key={p.id} to={`/prestadores/${p.id}`} className="cartao-destaque">
                        <Avatar nome={p.usuarioNome} tamanho="grande" />
                        <div>
                            <strong>
                                {p.usuarioNome}
                                {p.verificadoAntecedentes && <span className="check"> ✔</span>}
                            </strong>
                            <p className="suave">
                                {p.categorias.map((c) => c.categoriaNome).join(", ") || "Prestador"}
                            </p>
                            <p className="nota">
                                <span className="estrela">★</span> {p.mediaAvaliacao.toFixed(1)}/5 (
                                {p.totalAvaliacoes} avaliações)
                            </p>
                        </div>
                    </Link>
                ))}
            </div>
        </main>
    );
}
