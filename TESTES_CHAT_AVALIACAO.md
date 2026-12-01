# Testes Chat e Avaliação
Comandos para testar funcionalidades de Chat e Avaliação

## Chat

### Abrir PostgreSQL
```
sudo -u postgres psql -d 4hire_db
```
### SQL
```
INSERT INTO usuario (id_usuario, nome, email, senha_hash, telefone, cpf, criado_em) VALUES
('11111111-1111-1111-1111-111111111111', 'Cliente Teste',   'cliente@teste.com',   'hash', '87999990001', '00000000001', now()),
('22222222-2222-2222-2222-222222222222', 'Prestador Teste', 'prestador@teste.com', 'hash', '87999990002', '00000000002', now());

INSERT INTO perfil_prestador (id_perfil_prestador, id_usuario, ativo, verificado_antecedentes, verificado_tecnico, raio_atendimento_km) VALUES
('33333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', true, false, false, 20);
```


### Cliente enviando mensagem
```
curl -s -X POST localhost:8080/conversas/$CONVERSA/mensagens -H 'Content-Type: application/json' \
-d '{"remetenteId":"11111111-1111-1111-1111-111111111111","conteudoTexto":"Olá, pode ver uma tomada?"}'
```

### Prestador respondendo mensagem
```
curl -s -X POST localhost:8080/conversas/$CONVERSA/mensagens -H 'Content-Type: application/json' \
-d '{"remetenteId":"22222222-2222-2222-2222-222222222222","conteudoTexto":"Posso sim!"}'
```

### Listar tudo
```
curl -s localhost:8080/conversas/$CONVERSA/mensagens
```
---
## Avaliação

### Abrir PostgreSQL
```
sudo -u postgres psql -d 4hire_db
```

### SQL
```
INSERT INTO usuario (id_usuario, nome, email, senha_hash, telefone, cpf, criado_em) VALUES
('11111111-1111-1111-1111-111111111111', 'Cliente Teste',   'cliente@teste.com',   'hash', '87999990001', '00000000001', now()),
('22222222-2222-2222-2222-222222222222', 'Prestador Teste', 'prestador@teste.com', 'hash', '87999990002', '00000000002', now());

INSERT INTO perfil_prestador (id_perfil_prestador, id_usuario, ativo, verificado_antecedentes, verificado_tecnico, raio_atendimento_km) VALUES
('33333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', true, false, false, 20);
```
### Checagem de trabalho concluído
```
sudo -u postgres psql -d 4hire_db -c "
INSERT INTO categoria (nome) VALUES ('Eletricista') ON CONFLICT (nome) DO NOTHING;
INSERT INTO solicitacao_orcamento
(id_orcamento, id_cliente, id_perfil_prestador, id_categoria, id_conversa,
status_atual, descricao_servico, endereco_texto, data_solicitacao)
VALUES
('44444444-4444-4444-4444-444444444444',
'11111111-1111-1111-1111-111111111111',
'33333333-3333-3333-3333-333333333333',
(SELECT id_categoria FROM categoria WHERE nome = 'Eletricista'),
'$CONVERSA', 'CONCLUIDO', 'Trocar tomada', 'Rua Teste, 10', now())
ON CONFLICT (id_orcamento) DO UPDATE SET status_atual = 'CONCLUIDO';"
```

### Avaliar
```
curl -s -X POST localhost:8080/avaliacoes -H 'Content-Type: application/json' \
-d '{"orcamentoId":"44444444-4444-4444-4444-444444444444","avaliadorId":"11111111-1111-1111-1111-111111111111","nota":5,"comentario":"Ótimo serviço"}'

curl -s localhost:8080/avaliacoes/prestador/33333333-3333-3333-3333-333333333333/media
```