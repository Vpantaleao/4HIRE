import { Link } from "react-router-dom";
import { usePrestador } from "../../hooks/usePrestador";
import { Carregando, Erro, Selo, StatusBadge, Avatar } from "../../components/ui";
import { useCarregar } from "../../hooks/useCarregar";
import { dataTurno, moeda } from "../../lib/format";
import { mensagemDeErro } from "../../services/api";
import { carregarCadastros } from "../../services/cadastros";
import { orcamentosDoPrestador, transicionar } from "../../services/orcamentoService";
import { mediaAvaliacao } from "../../services/prestadorService";
import { useState } from "react";

export default function PainelPage() {
    const { perfil } = usePrestador();
    const [erroAcao, setErroAcao] = useState<string | null>(null);

    const { dados, erro, carregando, recarregar } = useCarregar(async () => {
        const [pedidos, media, cadastros] = await Promise.all([
            orcamentosDoPrestador(perfil.id),
            mediaAvaliacao(perfil.id),
            carregarCadastros(),
        ]);
        return { pedidos, media, cadastros };
    }, [perfil.id]);

    async function agir(id: string, acao: "iniciar" | "concluir") {
        setErroAcao(null);
        try {
            await transicionar(id, acao);
            recarregar();
        } catch (e) {
            setErroAcao(mensagemDeErro(e));
        }
    }

    if (carregando) return <main className="pagina"><Carregando /></main>;
    if (!dados) return <main className="pagina"><Erro mensagem={erro} /></main>;
    const { pedidos, media, cadastros } = dados;

    const novos = pedidos.filter((p) => p.statusAtual === "SOLICITADO");
    const agendados = pedidos.filter((p) => p.statusAtual === "AGENDADO");
    const proximos = pedidos.filter((p) => p.statusAtual === "AGENDADO" || p.statusAtual === "EM_ANDAMENTO");
    const concluidos = pedidos.filter((p) => p.statusAtual === "CONCLUIDO");
    const recebido = concluidos.reduce(
        (soma, p) => soma + (p.valorVisitaTecnica ?? 0) + (p.valorMaoDeObra ?? 0),
        0,
    );
    const cliente = (id: string) => cadastros.usuarios.get(id)?.nome ?? "Cliente";

    return (
        <main className="pagina">
            <div className="cabecalho">
                <div>
                    <h1 className="titulo">Olá, {perfil.usuarioNome.split(" ")[0]}</h1>
                    <p className="suave">Resumo da sua atividade como prestador.</p>
                </div>
                <div className="chips">
                    <Selo classe={perfil.verificadoAntecedentes ? "verde" : "amarelo"}>
                        {perfil.verificadoAntecedentes ? "Antecedentes verificados" : "Antecedentes em análise"}
                    </Selo>
                    <Selo classe={perfil.verificadoTecnico ? "verde" : "amarelo"}>
                        {perfil.verificadoTecnico ? "Qualificação técnica verificada" : "Qualificação técnica em análise"}
                    </Selo>
                </div>
            </div>

            <div className="grade-cards">
                <div className="indicador"><small>Novos pedidos</small><strong>{novos.length}</strong><span>aguardando seu orçamento</span></div>
                <div className="indicador"><small>Agendados</small><strong>{agendados.length}</strong><span>serviços marcados</span></div>
                <div className="indicador"><small>Recebido (concluídos)</small><strong>{moeda(recebido)}</strong><span>{concluidos.length} serviços concluídos</span></div>
                <div className="indicador"><small>Avaliação média</small><strong>{media.media.toFixed(1)}</strong><span>{media.total} avaliações</span></div>
            </div>

            <Erro mensagem={erroAcao} />
            <div className="duas-colunas iguais">
                <section className="cartao">
                    <h3>📅 Próximos serviços</h3>
                    {proximos.length === 0 && <p className="suave">Nenhum serviço agendado.</p>}
                    {proximos.map((p) => (
                        <div className="linha-servico" key={p.id}>
                            <div className="data-caixa">{dataTurno(p.dataAgendamento, p.turnoPreferencia)}</div>
                            <div className="grow">
                                <strong>{p.descricaoServico}</strong>
                                <p className="suave">{cliente(p.clienteId)} · {p.enderecoTexto}</p>
                            </div>
                            <StatusBadge status={p.statusAtual} />
                            {p.statusAtual === "AGENDADO"
                                ? <button className="btn-mini" onClick={() => agir(p.id, "iniciar")}>Iniciar</button>
                                : <button className="btn-verde mini" onClick={() => agir(p.id, "concluir")}>Concluir</button>}
                        </div>
                    ))}
                </section>

                <section className="cartao">
                    <h3>🔔 Pedidos aguardando orçamento</h3>
                    {novos.length === 0 && <p className="suave">Nenhum pedido novo.</p>}
                    {novos.slice(0, 4).map((p) => (
                        <div className="linha-servico" key={p.id}>
                            <Avatar nome={cliente(p.clienteId)} tamanho="pequeno" />
                            <div className="grow">
                                <strong>{p.descricaoServico}</strong>
                                <p className="suave">{cliente(p.clienteId)}</p>
                            </div>
                            <Link to={`/prestador/pedidos/${p.id}`} className="btn-azul">Orçar</Link>
                        </div>
                    ))}
                    <Link to="/prestador/pedidos" className="btn-contorno largo centro-texto">Ver todos os pedidos recebidos</Link>
                </section>
            </div>
        </main>
    );
}
