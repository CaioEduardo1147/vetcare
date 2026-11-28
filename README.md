# VetCare

Sistema administrativo para clínica veterinária, com cadastro de tutores, animais e consultas.

**Polo:** Rosário do Sul
**Integrantes:** David Allan Saraiva, Maure Cristiane Rodrigues, Gelcimar Fagundes Neves

**Aplicação no Render:** (adicionar o link)

## Tecnologias
Node.js, Express, EJS, MongoDB (Mongoose) e Bootstrap 5.

## Funcionalidades
- Dashboard com totais e próximas consultas
- CRUD completo (cadastrar, listar, visualizar, editar e excluir)
- Pesquisa de tutores (nome, telefone, e-mail), animais (nome, espécie, tutor) e consultas (animal, veterinário, data, situação)
- Bloqueio de exclusão de registros com vínculos

## Estrutura
```
server.js        inicia a aplicação
src/config       conexão com o banco
src/models       Schemas
src/routes       rotas de cada entidade
src/utils        funções auxiliares
views            páginas EJS
public           CSS
```

## Como executar
1. Instale o Node.js 20 ou superior.
2. `npm install`
3. Copie `.env.example` para `.env` e informe a conexão do MongoDB.
4. `npm start` e acesse http://localhost:3000

## Publicação no Render
1. New > Web Service, conectando o repositório do GitHub.
2. Build Command: `npm install`; Start Command: `npm start`.
3. Em Environment, crie `MONGODB_URI` com a conexão do MongoDB Atlas.
4. No Atlas, em Network Access, libere o acesso do Render (`0.0.0.0/0` é a opção simples para trabalhos acadêmicos; use senha forte).
