# 4HIRE

Plataforma que conecta clientes a prestadores de serviço (eletricista, encanador, pintor...), com chat, orçamento, pagamento e avaliação.

Stack: Java 21, Spring Boot, PostgreSQL 17, Maven.

## Como rodar

Requisitos: JDK 21, Docker e Docker Compose.

1. Banco de dados (na pasta `projeto-web`):

   ```bash
   cd projeto-web
   docker compose up -d
   ```

2. API:

   ```bash
   ./mvnw spring-boot:run -Dspring-boot.run.arguments=--server.port=8081
   ```

   A API sobe em `http://localhost:8081`. Se a porta 8080 estiver livre no seu computador, pode omitir o argumento.

3. Na primeira subida, a aplicação cria os dados de teste automaticamente (e não duplica nada nas seguintes).

## Usuários de teste

Senha de todos: `senha12345`

| Nome | E-mail | Papel |
|---|---|---|
| Administrador | admin@4hire.com | administrador |
| Diego Torres | diego@4hire.com | cliente |
| João Eletricista | joao@4hire.com | prestador (Eletricista) |
| Ana Encanadora | ana@4hire.com | prestador (Encanador) |

## Testar a API

A coleção do Bruno está em `bruno/4HIRE`. Abra a pasta no Bruno, escolha o ambiente `local` e ajuste os ids se necessário.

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