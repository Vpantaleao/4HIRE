import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Avatar, Carregando, Erro } from "../components/ui";
import { useCarregar } from "../hooks/useCarregar";
import { mensagemDeErro } from "../services/api";
import {
    buscarPerfil,
    buscarUsuario,
    categoriasDoPrestador,
    iniciarConversa,
    mediaAvaliacao,
} from "../services/prestadorService";

export default function PerfilPrestadorPage() {
    const { id = "" } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [erroAcao, setErroAcao] = useState<string | null>(null);
    const [abrindo, setAbrindo] = useState(false);

    const { dados, erro, carregando } = useCarregar(async () => {
        const perfil = await buscarPerfil(id);
        const [media, categorias, usuario] = await Promise.all([
            mediaAvaliacao(id),
            categoriasDoPrestador(id),
            buscarUsuario(perfil.usuarioId),
        ]);
        return { perfil, media, categorias, usuario };
    }, [id]);

    async function conversar() {
        setAbrindo(true);
        try {
            const conversa = await iniciarConversa(id);
            navigate(`/conversas/${conversa.id}`);
        } catch (err) {
            setErroAcao(mensagemDeErro(err));
            setAbrindo(false);
        }
    }

    if (carregando) return <main className="pagina"><Carregando /></main>;
    if (erro || !dados) {
        return (
            <main className="pagina">
                <Link to="/" className="btn-voltar">← Voltar para Início</Link>
                <Erro mensagem={erro} />
            </main>
        );
    }

    const { perfil, media, categorias, usuario } = dados;
    const primeiroNome = perfil.usuarioNome.split(" ")[0];
    const telefone = usuario.telefone.replace(/\D/g, "");

    return (
        <main className="pagina">
            <div className="linha-topo">
                <Link to="/" className="btn-voltar">← Voltar para Home</Link>
                <button className="btn-denunciar" disabled title="Em breve">
                    ⚑ Denunciar Prestador
                </button>
            </div>

            <div className="perfil">
                <aside className="perfil-lado">
                    <Avatar nome={perfil.usuarioNome} tamanho="enorme" />
                    <h2>
                        {perfil.usuarioNome}
                        {perfil.verificadoAntecedentes && <span className="check"> ✔</span>}
                    </h2>
                    <p className="suave">{categorias.map((c) => c.categoriaNome).join(" e ")}</p>
                    <p className="nota-grande">
                        <span className="estrela">★</span> {media.media.toFixed(1)}/5 · {media.total} avaliações
                    </p>
                    <ul className="selos">
                        {perfil.verificadoTecnico && <li>🔷 Certificado de Qualificação Técnica</li>}
                        {perfil.verificadoAntecedentes && <li>🛡️ Antecedentes Criminais Verificados</li>}
                        <li>📍 Atende até {perfil.raioAtendimentoKm} km</li>
                    </ul>
                </aside>

                <section className="perfil-corpo">
                    <h2>Sobre {primeiroNome}</h2>
                    <p className="suave">
                        {perfil.biografia ?? "Este prestador ainda não escreveu uma apresentação."}
                    </p>
                    <Erro mensagem={erroAcao} />
                    <button className="btn-contorno largo" onClick={conversar} disabled={abrindo}>
                        💬 Conversar com {primeiroNome}
                    </button>
                    {telefone && (
                        <a className="btn-whats" href={`https://wa.me/55${telefone}`} target="_blank" rel="noreferrer">
                            Conversar via WhatsApp
                        </a>
                    )}
                    <Link to={`/prestadores/${perfil.id}/pedido`} className="btn-primario largo">
                        📅 Fazer pedido de agendamento
                    </Link>
                </section>
            </div>
        </main>
    );
}
