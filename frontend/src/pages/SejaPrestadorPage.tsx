import { type FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Erro } from "../components/ui";
import { useCarregar } from "../hooks/useCarregar";
import { mensagemDeErro } from "../services/api";
import { criarPerfil, listarCategorias, vincularCategoria } from "../services/prestadorService";
import { getUsuarioId } from "../services/sessao";

interface Linha {
    categoriaId: number | "";
    preco: string;
}

export default function SejaPrestadorPage() {
    const navigate = useNavigate();
    const usuarioId = getUsuarioId() ?? "";
    const [biografia, setBiografia] = useState("");
    const [raio, setRaio] = useState("10");
    const [linhas, setLinhas] = useState<Linha[]>([{ categoriaId: "", preco: "" }]);
    const [erro, setErro] = useState<string | null>(null);
    const [enviando, setEnviando] = useState(false);

    const categorias = useCarregar(listarCategorias, []);
    const folhas = (categorias.dados ?? []).filter(
        (c) => !(categorias.dados ?? []).some((o) => o.categoriaPaiId === c.id),
    );
    const nomeCompleto = (id: number) => {
        const cat = (categorias.dados ?? []).find((c) => c.id === id);
        const pai = (categorias.dados ?? []).find((c) => c.id === cat?.categoriaPaiId);
        return pai ? `${pai.nome} › ${cat?.nome}` : cat?.nome;
    };

    function mudar(i: number, parcial: Partial<Linha>) {
        setLinhas((ls) => ls.map((l, j) => (j === i ? { ...l, ...parcial } : l)));
    }

    async function enviar(e: FormEvent) {
        e.preventDefault();
        const validas = linhas.filter((l) => l.categoriaId !== "");
        if (validas.length === 0) {
            setErro("Escolha ao menos uma categoria de atendimento.");
            return;
        }
        setEnviando(true);
        setErro(null);
        try {
            const perfil = await criarPerfil({
                usuarioId,
                biografia,
                raioAtendimentoKm: Number(raio),
            });
            for (const l of validas) {
                await vincularCategoria(perfil.id, Number(l.categoriaId), Number(l.preco || 0));
            }
            navigate("/prestador");
            window.location.reload(); // atualiza o botão "Área do Prestador" da navbar
        } catch (err) {
            setErro(mensagemDeErro(err));
            setEnviando(false);
        }
    }

    return (
        <main className="pagina estreita larga">
            <form className="cartao formulario" onSubmit={enviar}>
                <h1 className="titulo">Quero prestar serviços na 4HIRE</h1>
                <p className="suave">Preencha seu perfil profissional. Seu nome, CPF e telefone já vêm da sua conta.</p>

                <div className="grade-2">
                    <div>
                        <label className="rotulo">Biografia</label>
                        <textarea rows={3} value={biografia} onChange={(e) => setBiografia(e.target.value)}
                                  placeholder="Fale da sua experiência" />
                    </div>
                    <div>
                        <label className="rotulo">Raio de atendimento (km)</label>
                        <input type="number" min={1} value={raio} required onChange={(e) => setRaio(e.target.value)} />
                    </div>
                </div>

                <label className="rotulo">Categorias e preço base</label>
                {linhas.map((l, i) => (
                    <div className="linha-categoria" key={i}>
                        <select value={l.categoriaId}
                                onChange={(e) => mudar(i, { categoriaId: e.target.value ? Number(e.target.value) : "" })}>
                            <option value="">Selecione...</option>
                            {folhas.map((c) => <option key={c.id} value={c.id}>{nomeCompleto(c.id)}</option>)}
                        </select>
                        <input type="number" min={0} step="0.01" placeholder="Preço base (R$)" value={l.preco}
                               onChange={(e) => mudar(i, { preco: e.target.value })} />
                    </div>
                ))}
                <button type="button" className="btn-mini" onClick={() => setLinhas([...linhas, { categoriaId: "", preco: "" }])}>
                    + Adicionar categoria
                </button>

                <p className="aviso azul-claro">
                    Antecedentes e qualificação técnica são verificados pela equipe 4HIRE depois do cadastro.
                </p>
                <Erro mensagem={erro} />
                <button className="btn-primario largo" disabled={enviando}>
                    {enviando ? "Enviando..." : "Enviar Cadastro"}
                </button>
            </form>
        </main>
    );
}
