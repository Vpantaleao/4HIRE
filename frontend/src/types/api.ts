export interface ErroAPI {
    status: number;
    erro: string;
    mensagem: string;
    caminho: string;
    campos?: { campo: string; mensagem: string }[];
}

export interface UsuarioAPI {
    id: string;
    nome: string;
    email: string;
    telefone: string;
    criadoEm: string;
}

export interface PerfilPrestadorAPI {
    id: string;
    usuarioId: string;
    usuarioNome: string;
    biografia: string | null;
    ativo: boolean;
}

export interface ConversaAPI {
    id: string;
    clienteId: string;
    perfilPrestadorId: string;
    dataCriacao: string;
}

export interface MensagemAPI {
    id: string;
    conversaId: string;
    remetenteId: string;
    conteudoTexto: string;
    dataEnvio: string;
    lidaEm: string | null;
}
export type Perfil = "USUARIO" | "ADMINISTRADOR";

export interface LoginResponseAPI {
    token: string;
    usuarioId: string;
    nome: string;
    perfil: Perfil;
}

export interface CategoriaAPI {
    id: number;
    nome: string;
    descricao: string | null;
    categoriaPaiId: number | null;
}

export interface CategoriaArvoreAPI {
    id: number;
    nome: string;
    descricao: string | null;
    folha: boolean;
    subcategorias: CategoriaArvoreAPI[];
}

export interface PrestadorCategoriaAPI {
    perfilPrestadorId: string;
    categoriaId: number;
    categoriaNome: string;
    precoBaseCategoria: number | null;
}

export interface PrestadorBuscaAPI {
    id: string;
    usuarioId: string;
    usuarioNome: string;
    biografia: string | null;
    ativo: boolean;
    verificadoAntecedentes: boolean;
    verificadoTecnico: boolean;
    raioAtendimentoKm: number;
    mediaAvaliacao: number;
    totalAvaliacoes: number;
    precoBase: number | null;
    categorias: PrestadorCategoriaAPI[];
}

export interface PerfilPrestadorDetalheAPI extends PerfilPrestadorAPI {
    verificadoAntecedentes: boolean;
    verificadoTecnico: boolean;
    latitudeBase: number | null;
    longitudeBase: number | null;
    raioAtendimentoKm: number;
}

export interface MediaAvaliacaoAPI {
    perfilPrestadorId: string;
    media: number;
    total: number;
}

export type StatusOrcamento =
    | "SOLICITADO"
    | "ORCADO"
    | "ACEITO"
    | "AGENDADO"
    | "EM_ANDAMENTO"
    | "CONCLUIDO"
    | "CANCELADO";

export type Turno = "MANHA" | "TARDE" | "NOITE";

export interface OrcamentoAPI {
    id: string;
    clienteId: string;
    perfilPrestadorId: string;
    categoriaId: number;
    conversaId: string;
    statusAtual: StatusOrcamento;
    descricaoServico: string;
    enderecoTexto: string;
    dataAgendamento: string | null;
    turnoPreferencia: Turno | null;
    valorVisitaTecnica: number | null;
    valorMaoDeObra: number | null;
    taxaPlataforma: number | null;
    valorTotal: number | null;
    dataSolicitacao: string;
}

export interface HistoricoStatusAPI {
    id: string;
    orcamentoId: string;
    statusAnterior: StatusOrcamento | null;
    statusNovo: StatusOrcamento;
    alteradoPorId: string;
    observacao: string | null;
    dataAlteracao: string;
}

export type MetodoPagamento = "PIX" | "CARTAO_CREDITO" | "CARTAO_DEBITO" | "BOLETO";
export type StatusPagamento = "PENDENTE" | "PAGO" | "FALHOU" | "ESTORNADO";

export interface PagamentoAPI {
    id: string;
    orcamentoId: string;
    metodo: MetodoPagamento;
    status: StatusPagamento;
    valor: number;
    dataCriacao: string;
    dataVencimento: string | null;
    dataPagamento: string | null;
    transacaoGateway: string | null;
}

export interface AvaliacaoAPI {
    id: string;
    orcamentoId: string;
    avaliadorId: string;
    perfilPrestadorId: string;
    nota: number;
    comentario: string | null;
    dataAvaliacao: string;
}
