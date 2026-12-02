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