import type { ReactNode } from "react";
import { iniciais, STATUS } from "../lib/format";
import type { StatusOrcamento } from "../types/api";

const CORES = ["#2563eb", "#7c3aed", "#ea580c", "#0891b2", "#ca8a04", "#475569", "#16a34a"];

function corDe(nome: string) {
    let soma = 0;
    for (const letra of nome) soma += letra.charCodeAt(0);
    return CORES[soma % CORES.length];
}

export function Avatar({
    nome,
    tamanho = "",
}: {
    nome: string;
    tamanho?: "" | "pequeno" | "grande" | "enorme";
}) {
    return (
        <span className={`avatar ${tamanho}`} style={{ background: corDe(nome), color: "#fff" }}>
            {iniciais(nome)}
        </span>
    );
}

export function StatusBadge({ status }: { status: StatusOrcamento }) {
    const s = STATUS[status];
    return <span className={`selo-status ${s.classe}`}>● {s.rotulo}</span>;
}

export function Selo({ classe, children }: { classe: string; children: ReactNode }) {
    return <span className={`selo-status ${classe}`}>● {children}</span>;
}

export function Estrelas({ nota }: { nota: number }) {
    const cheias = Math.round(nota);
    return (
        <span className="estrelas" aria-label={`${nota} de 5`}>
            {"★".repeat(cheias)}
            <span className="vazia">{"★".repeat(5 - cheias)}</span>
        </span>
    );
}

export function Carregando() {
    return <p className="vazio">Carregando...</p>;
}

export function Erro({ mensagem }: { mensagem: string | null }) {
    return mensagem ? <p className="erro">{mensagem}</p> : null;
}

export function Cabecalho({
    titulo,
    subtitulo,
    acao,
}: {
    titulo: string;
    subtitulo?: string;
    acao?: ReactNode;
}) {
    return (
        <div className="cabecalho">
            <div>
                <h1 className="titulo">{titulo}</h1>
                {subtitulo && <p className="suave">{subtitulo}</p>}
            </div>
            {acao}
        </div>
    );
}
