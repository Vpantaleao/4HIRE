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