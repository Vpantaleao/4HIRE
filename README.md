# 4HIRE

Plataforma que conecta clientes a prestadores de serviço (eletricista, encanador, pintor...), com chat, orçamento, pagamento e avaliação.

Stack:

- **API:** Java 21, Spring Boot, PostgreSQL 17, Maven (`projeto-web/`)
- **Front-end:** React 19, TypeScript, Vite (`frontend/`)
- **Testes de API:** coleção do Bruno (`bruno/`)

## Como rodar

Requisitos: JDK 21, Docker e Docker Compose, Node.js 20.19+ (ou 22.12+).

1. Banco de dados (na pasta `projeto-web`):

   ```bash
   cd projeto-web
   docker compose up -d
   ```

   Se a porta 5432 estiver ocupada por um PostgreSQL local, pare-o antes (`sudo systemctl stop postgresql`).

2. API. A aplicação exige a variável `JWT_SECRET` (use um texto longo e aleatório):

   ```bash
   export JWT_SECRET="troque-por-um-segredo-longo-com-mais-de-32-caracteres"   # fish: set -x JWT_SECRET ...
   ./mvnw spring-boot:run -Dspring-boot.run.arguments=--server.port=8081
   ```

   A API sobe em `http://localhost:8081`. Se a porta 8080 estiver livre no seu computador, pode omitir o argumento (e ajustar o proxy do front, veja abaixo). Para liberar outra origem de CORS além de `http://localhost:5173`, defina `CORS_ORIGEM`.

3. Na primeira subida, a aplicação cria os dados de teste automaticamente (e não duplica nada nas seguintes).

4. Front-end:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   Abre em `http://localhost:5173`. As chamadas a `/api` passam pelo proxy do Vite para `http://localhost:8081` (`vite.config.ts`). A URL base fica em `frontend/.env` (`VITE_API_URL=/api`).

## Usuários de teste

Senha de todos: `senha12345`

| Nome | E-mail | Papel |
|---|---|---|
| Administrador | admin@4hire.com | administrador |
| Diego Torres | diego@4hire.com | cliente |
| João Eletricista | joao@4hire.com | prestador (Eletricista) |
| Ana Encanadora | ana@4hire.com | prestador (Encanador) |

## Front-end

Telas por perfil, seguindo o Figma do projeto:

| Perfil | Rotas | O que faz |
|---|---|---|
| Cliente | `/`, `/categorias/:id`, `/prestadores/:id`, `/prestadores/:id/pedido`, `/pedidos`, `/pedidos/:id`, `/pedidos/:id/pagamento`, `/pedidos/:id/avaliar`, `/conversas`, `/conta` | busca prestadores, pede agendamento, acompanha o pedido, paga, avalia, conversa e edita a conta |
| Prestador | `/seja-prestador`, `/prestador` (Painel, Pedidos recebidos, Perfil profissional, Avaliações) | cria o perfil, envia orçamento, agenda, inicia e conclui serviços, gerencia categorias e preço, liga/desliga a visibilidade nas buscas |
| Administrador | `/admin` (Visão geral, Verificar prestadores, Categorias, Usuários, Pagamentos) | verifica prestadores, gerencia categorias e usuários, consulta e estorna pagamentos |

Qualquer usuário pode ser cliente e prestador ao mesmo tempo. Quem entra como administrador é levado direto para `/admin`.

Comandos úteis: `npm run dev`, `npm run build` (tsc + vite) e `npm run lint`.

### Limitações conhecidas

- Sem fotos/avatares (usa as iniciais), login com Google, "esqueci a senha" e troca de senha.
- "Denunciar" está desativado e o pedido não tem campo de observação (a API não tem endpoint).
- Painel do admin mostra só contagens; em Pagamentos a consulta é por id do orçamento (a API não lista todos).
- O valor "Recebido" do prestador é calculado no front a partir dos pedidos concluídos.
- O login não devolve o `usuarioId`; o front o descobre pelo e-mail em `GET /usuarios`.

## Testar a API

A coleção do Bruno está em `bruno/4HIRE`. Abra a pasta no Bruno e escolha o ambiente `local` (a variável é `baseUrl`, com U maiúsculo). Todas as rotas, exceto `POST /auth/login`, `POST /usuarios` e o Swagger, exigem token: faça o login primeiro e envie `Authorization: Bearer <token>`.

## Formato dos erros

Todos os erros saem no mesmo formato:

```json
{
  "timestamp": "2026-12-01T20:00:00",
  "status": 400,
  "erro": "Bad Request",
  "mensagem": "Dados inválidos",
  "caminho": "/usuarios",
  "campos": [{ "campo": "email", "mensagem": "deve ser um endereço de e-mail válido" }]
}
```

| Status | Quando |
|---|---|
| 400 | dado inválido ou JSON malformado |
| 403 | usuário sem permissão para a ação |
| 404 | recurso não encontrado |
| 409 | conflito (e-mail repetido, transição de status inválida) |
| 500 | erro inesperado, sem detalhes internos |

## Padrões de projeto

- **Observer** (eventos do Spring): quando o status de um orçamento muda, o `SolicitacaoOrcamentoService` publica um `OrcamentoStatusAlterado` e o `OrcamentoStatusListener` grava uma mensagem de sistema na conversa.