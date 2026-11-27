# Cadastro de usuários

CRUD de usuários com **Next.js 15 (App Router), React 19 e TypeScript**, usando os próprios Route Handlers do Next.js como API e **PostgreSQL com Prisma** para persistir os dados.

- **Aplicação no ar (Vercel):** https://iwof-crud-usuarios.vercel.app
- **Repositório:** https://github.com/Iury-Gabriel/iwof-crud-usuarios

| Lista | Cadastro |
| --- | --- |
| ![Lista de usuários](docs/screenshots/lista.jpg) | ![Formulário com máscara e validação](docs/screenshots/formulario.jpg) |

## Sumário

1. [O que a aplicação faz](#o-que-a-aplicação-faz)
2. [Stack](#stack)
3. [Como rodar localmente](#como-rodar-localmente)
4. [Scripts](#scripts)
5. [Arquitetura](#arquitetura)
6. [API](#api)
7. [Validação e máscaras](#validação-e-máscaras)
8. [Tratamento de erros](#tratamento-de-erros)
9. [Experiência de uso e acessibilidade](#experiência-de-uso-e-acessibilidade)
10. [Design](#design)
11. [Testes](#testes)
12. [Decisões e trade-offs](#decisões-e-trade-offs)
13. [Deploy na Vercel](#deploy-na-vercel)
14. [Melhorias futuras](#melhorias-futuras)

## O que a aplicação faz

- **Listar** usuários, com carregamento, estado vazio, erro com "Tentar novamente" e busca por nome ou e-mail (ignora acentos e maiúsculas).
- **Cadastrar** e **editar** usuários, com máscaras nos campos, validação em tempo real e uma prévia ao vivo de como a pessoa vai aparecer na lista.
- **Remover** com confirmação (o foco começa no botão seguro, "Cancelar").
- Mensagens de sucesso e de erro em todas as ações.

Cada usuário tem `id` (UUID gerado pelo sistema), `nome` e `e-mail` (único).

## Stack

| Camada | Tecnologia |
| --- | --- |
| Front-end | React 19, Next.js 15 (App Router), TypeScript em modo `strict` |
| Back-end | Route Handlers do Next.js (runtime Node.js) |
| Banco de dados | PostgreSQL 16 + Prisma 7 (com o adaptador `@prisma/adapter-pg`) |
| Testes | Vitest + Testing Library (unitários), Vitest + PostgreSQL real (integração), Playwright + axe (e2e e acessibilidade) |
| Qualidade | ESLint (`next/core-web-vitals` + `next/typescript`), `tsc --noEmit` |

Bibliotecas de interface: nenhuma. O CSS é próprio (variáveis CSS, sem framework), para manter o projeto pequeno e fácil de revisar.

## Como rodar localmente

Requisitos: **Node.js 20.9 ou superior** e um **PostgreSQL** acessível.

### 1. Instale as dependências

```bash
npm install
```

O `postinstall` gera o client do Prisma automaticamente.

### 2. Tenha um PostgreSQL

Use um PostgreSQL local ou um banco gratuito da [Neon](https://neon.tech). Crie dois bancos vazios: `iwof_users` (a aplicação) e `iwof_users_test` (só para os testes):

```bash
createdb iwof_users
createdb iwof_users_test
```

### 3. Configure as variáveis de ambiente

```bash
cp .env.example .env
```

Ajuste `DATABASE_URL` e `TEST_DATABASE_URL` se o seu PostgreSQL não estiver em `localhost:5432` com usuário e senha `postgres`.

### 4. Crie as tabelas e (opcionalmente) os dados de exemplo

```bash
npm run db:deploy   # aplica as migrações
npm run db:seed     # 3 usuários de exemplo (pode rodar mais de uma vez)
```

### 5. Rode

```bash
npm run dev
```

Abra http://localhost:3000.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Gera o client do Prisma, aplica as migrações e faz o build de produção |
| `npm start` | Sobe o build de produção |
| `npm run typecheck` | Verifica os tipos (TypeScript) |
| `npm run lint` | ESLint |
| `npm test` | Testes unitários (sem banco) |
| `npm run test:integration` | Testes de integração (PostgreSQL de testes) |
| `npm run test:e2e` | Testes end-to-end (Playwright, usa o Google Chrome instalado) |
| `npm run test:all` | Tudo acima, em sequência |
| `npm run db:migrate` | Cria uma nova migração a partir do `schema.prisma` (desenvolvimento) |
| `npm run db:studio` | Interface visual do Prisma para ver os dados |

## Arquitetura

O back-end segue uma **arquitetura em camadas inspirada em DDD**, organizada por módulo (`users`). A regra central: **as dependências apontam para dentro**. O domínio não conhece Next.js, Prisma nem HTTP; quem conhece o mundo externo são as camadas de fora.

```mermaid
flowchart LR
  subgraph Browser["Navegador (React)"]
    UI["Componentes"] --> Hooks["Hooks"] --> Client["Cliente da API"]
  end
  Client -- "HTTP / JSON" --> Routes["Route Handlers<br/>/api/users"]
  subgraph Server["Servidor (Next.js)"]
    Routes --> Presentation["Presentation<br/>payload + erros HTTP"]
    Presentation --> App["Application<br/>casos de uso"]
    App --> Domain["Domain<br/>entidade, regras, porta UserRepository"]
    Infra["Infrastructure<br/>PrismaUserRepository"] -. implementa .-> Domain
    App --> Infra
  end
  Infra --> DB[("PostgreSQL")]
```

### Estrutura de pastas

```
prisma/
  schema.prisma           Modelo de dados
  migrations/             Migrações versionadas (SQL)
  seed.ts                 Dados de exemplo
src/
  app/                    Rotas e telas do Next.js (finas: só montam e delegam)
    api/users/            Route Handlers: traduzem HTTP para casos de uso
  modules/users/
    domain/               Regras de negócio puras, sem dependências externas
      user.ts               Entidade User
      user-name.ts          Value object + validação do nome
      email.ts              Value object + validação do e-mail
      user-repository.ts    Porta (interface) de persistência
      errors.ts             Erros de domínio
    application/          Casos de uso: um arquivo por ação
      use-cases/            create-user, update-user, delete-user, get-user, list-users
      user-dto.ts           Formato público do usuário
    infrastructure/       Adaptadores para o mundo externo
      prisma-user-repository.ts   Implementa a porta com Prisma/PostgreSQL
      container.ts                Monta casos de uso + repositório
    presentation/http/    Camada HTTP: leitura do corpo e mapeamento de erros para status
    ui/                   Interface (componentes, hooks, cliente da API, máscaras)
  shared/
    infrastructure/       Cliente Prisma e tradução de erros do banco
    ui/                   Componentes reutilizáveis (Avatar, TextField, ConfirmDialog, ícones)
tests/
  unit/                   Domínio, casos de uso, HTTP, interface (sem banco)
  integration/            API e repositório contra PostgreSQL real
  e2e/                    Playwright: fluxos completos, acessibilidade, responsivo
  support/                Repositório em memória, helpers de banco de testes
```

### O caminho de uma requisição

`POST /api/users` percorre sempre as mesmas camadas:

1. **Route Handler** (`app/api/users/route.ts`): só delega. Tem 3 linhas de lógica.
2. **Presentation**: `readUserPayload` lê o JSON; `respond` garante que qualquer erro vire uma resposta padronizada.
3. **Application**: `CreateUser` cria a entidade, checa e-mail duplicado e manda gravar.
4. **Domain**: `User.create` valida nome e e-mail e só existe em estado válido.
5. **Infrastructure**: `PrismaUserRepository` grava no PostgreSQL e traduz erros do banco.

### Por que assim

- **Regras em um lugar só.** As validações de nome e e-mail vivem no domínio e são reaproveitadas pelo formulário (resposta imediata) e pela API (a fonte da verdade, já que o cliente pode ser contornado). As duas pontas nunca divergem.
- **Banco trocável e testável.** Os casos de uso só conhecem a interface `UserRepository`. Os testes unitários usam uma versão em memória, e os de integração usam o PostgreSQL de verdade.
- **Rotas finas.** Trocar o Next.js por outro servidor mexeria só na camada de apresentação.
- **Sem exagero.** Não há eventos, CQRS nem injeção de dependência por framework. Para um CRUD, isso seria complexidade sem ganho. A arquitetura mostra a separação de responsabilidades sem atrapalhar a leitura.

## API

| Método | Rota | Descrição | Respostas |
| --- | --- | --- | --- |
| GET | `/api/users` | Lista, em ordem alfabética | 200, 503 |
| POST | `/api/users` | Cria um usuário (header `Location` com o novo recurso) | 201, 400, 409, 503 |
| GET | `/api/users/:id` | Busca um usuário | 200, 404, 503 |
| PUT | `/api/users/:id` | Edita um usuário | 200, 400, 404, 409, 503 |
| DELETE | `/api/users/:id` | Remove um usuário | 204, 404, 503 |

Corpo de criação e edição:

```json
{ "name": "Maria Silva", "email": "maria@exemplo.com" }
```

Todo erro segue o mesmo formato, o que simplifica o tratamento no front-end:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Os dados enviados são inválidos.",
    "fieldErrors": { "email": "Falta o @ no e-mail (ex.: nome@exemplo.com)." }
  }
}
```

Códigos: `VALIDATION_ERROR` (400), `INVALID_REQUEST_BODY` (400), `USER_NOT_FOUND` (404), `EMAIL_ALREADY_IN_USE` (409), `DATABASE_UNAVAILABLE` (503), `INTERNAL_ERROR` (500).

## Validação e máscaras

A **máscara** limpa o que a pessoa digita ou cola, em tempo real. A **validação** diz exatamente o que corrigir. As duas existem no formulário, e a validação roda de novo no servidor.

| Campo | Máscara (enquanto digita) | Regras de validação |
| --- | --- | --- |
| **Nome** | Remove números e símbolos, não deixa começar com espaço ou símbolo, junta espaços repetidos, corta em 100 caracteres. Contador `n/100`. | Obrigatório, de 2 a 100 caracteres, começa com letra e aceita só letras (com acentos), espaço, apóstrofo, ponto e hífen. |
| **E-mail** | Tudo em minúsculas, remove qualquer espaço, corta em 254 caracteres. | Obrigatório, precisa de `@`, só um `@`, algo antes e depois dele, parte local até 64 caracteres, domínio com ponto e final válido (ex.: `.com.br`), único no sistema. |

O erro do e-mail é específico para cada caso: _"Falta o @ no e-mail"_, _"O domínio precisa de um ponto"_, _"O e-mail não pode ter espaços"_, entre outros. O erro só aparece depois que a pessoa sai do campo (ou tenta enviar) e some assim que ela corrige.

## Tratamento de erros

| Situação | O que acontece |
| --- | --- |
| Campo inválido | Erro no campo (`aria-invalid` + mensagem ligada ao campo), foco no primeiro inválido |
| E-mail já cadastrado | Erro no campo e-mail; a checagem acontece no caso de uso **e** na constraint única do banco |
| Duas requisições simultâneas com o mesmo e-mail | O banco barra uma delas, que recebe 409 (coberto por teste de integração) |
| Corpo da requisição ausente, malformado ou de tipo errado | 400 com mensagem clara, nunca 500 |
| `id` malformado ou inexistente | 404 (o `id` é validado como UUID antes de chegar ao banco) |
| Usuário removido por outra pessoa durante a edição ou remoção | Mensagem "Usuário não encontrado" com caminho de volta |
| Banco de dados fora do ar | 503 com mensagem amigável; detalhes técnicos só vão para o log do servidor |
| Erro inesperado | 500 genérico, sem vazar detalhes internos |
| Servidor sem resposta (timeout de 10 s) | "O servidor demorou demais para responder" |
| Sem rede ou sem internet | Mensagem específica, com "Tentar novamente" |
| Resposta inválida ou página de erro de proxy | Mensagem amigável em vez de erro técnico |
| Envio duplo (clique repetido) | Bloqueado: o botão fica desabilitado e a lógica ignora o segundo envio |
| Tela fechada durante o carregamento | A requisição é cancelada (`AbortController`) e nada é atualizado |
| Erro de renderização | `error.tsx` e página 404 com caminho de volta |

## Experiência de uso e acessibilidade

- **Estados**: carregamento (esqueleto), vazio, sem resultados na busca, erro e sucesso.
- **Teclado**: tudo funciona sem mouse, com link "pular para o conteúdo". O diálogo de confirmação prende o foco, fecha com `Esc` e devolve o foco a quem o abriu.
- **Leitores de tela**: `label` em todos os campos, erros e dicas ligados ao campo (`aria-describedby`), mensagens de sucesso em região `aria-live`, tabela com `caption` e botões com nome completo ("Remover Ana Souza"), elementos decorativos (avatares, prévia) ocultos.
- **Verificação automática**: os testes e2e rodam o **axe** (WCAG 2.1 A e AA) nas telas de lista, vazio, cadastro (limpo e com erros), edição e diálogo aberto, exigindo zero violações. Isso já pegou e corrigiu um problema real de contraste.
- **Preferências do sistema**: tema claro e escuro (`prefers-color-scheme`) e `prefers-reduced-motion` respeitado.
- **Celular**: a tabela vira cartões, sem rolagem horizontal, com botões de pelo menos 40 px de altura (coberto por teste).

## Design

A identidade visual segue a da empresa avaliadora, a partir do site público: fonte **Poppins**, grafite `#303129`, magenta `#D93E90`, verde-limão `#ADC90C` e botões em pílula com texto em maiúsculas. O magenta em textos pequenos usa uma versão mais escura (`#B02A72`) para manter o contraste mínimo AA.

## Testes

São **257 testes automatizados**, divididos em três níveis:

| Nível | Quantidade | O que cobre | Banco |
| --- | --- | --- | --- |
| **Unitários** | 185 | Domínio (regras de nome e e-mail, entidade), casos de uso, camada HTTP, tradução de erros do banco, cliente da API (timeout, rede, 4xx, 5xx), máscaras, componentes e telas | Nenhum (repositório em memória) |
| **Integração** | 38 | Rotas da API e repositório contra **PostgreSQL real**: CRUD completo, constraint única, corrida entre gravações simultâneas, injeção de SQL, banco fora do ar | `iwof_users_test` |
| **End-to-end** | 34 | Fluxos completos no Chrome: cadastro, edição, remoção, busca, máscaras, falhas de rede e de servidor, persistência após recarregar, teclado, celular e acessibilidade (axe) | `iwof_users_test` |

```bash
npm test                  # unitários (rápidos, sem banco)
npm run test:integration  # integração (precisa do PostgreSQL de testes)
npm run test:e2e          # e2e (faz o build e usa o Google Chrome instalado)
```

Cuidados com o banco de testes:

- O nome do banco precisa terminar em `_test`. Se não terminar, os testes recusam rodar. Assim é impossível apagar o banco de desenvolvimento por engano.
- As tabelas são limpas antes de cada teste, e a suíte roda em sequência para não competir pelo mesmo banco.
- O e2e usa o Chrome já instalado (`channel: "chrome"`), então nenhum navegador é baixado.

## Decisões e trade-offs

**PostgreSQL com Prisma em vez de memória ou arquivo.** Os dados realmente persistem e os testes de integração exercitam o banco de verdade. O custo é precisar de um PostgreSQL, mas há opção gratuita na Neon e o `.env.example` mostra a configuração.

**Domínio sem dependências.** Entidade e value objects só existem em estado válido (`User.create` lança `ValidationError` se algo estiver errado). Isso elimina uma classe inteira de bugs: nenhum código recebe um usuário "meio válido".

**Unicidade garantida em duas camadas.** O caso de uso checa o e-mail para devolver um erro amigável, e a constraint única do banco garante a regra mesmo em corridas. O repositório traduz a violação do banco no mesmo erro de domínio.

**O `id` é validado como UUID antes de chegar ao banco.** Um `id` malformado vira 404 em vez de um erro do banco, o que também fecha qualquer tentativa de injeção por essa porta.

**Máscaras limpam, validação explica.** A máscara remove o que é impossível ser válido (números no nome, espaços no e-mail). A validação cuida do resto e explica o problema. O erro só aparece depois que a pessoa sai do campo, para não gritar antes da hora.

**Sem biblioteca de formulário, de estado ou de UI.** Com dois campos, `useState` e dois hooks pequenos (`useUsers`, `useUser`) bastam e deixam o código fácil de seguir.

**Nomes só com letras.** É uma regra de negócio deliberada e simples de mudar (uma expressão regular em `user-name.ts`). Ela evita lixo no cadastro, mas rejeita nomes com números ou símbolos.

## Deploy na Vercel

1. Suba o repositório no GitHub e importe o projeto na Vercel (o Next.js é detectado sozinho).
2. Adicione um PostgreSQL: **Storage > Create Database > Neon** (Marketplace). A integração cria as variáveis de ambiente.
3. Confira estas variáveis em **Settings > Environment Variables** (a integração da Neon já cria as duas):
   - `DATABASE_URL`: a URL com pool (usada pela aplicação).
   - `DATABASE_URL_UNPOOLED`: a URL direta, sem pool (usada só nas migrações). Fora da Vercel, o mesmo papel é da variável `DIRECT_URL`.
4. Faça o deploy. O `npm run build` já gera o client do Prisma, aplica as migrações (`prisma migrate deploy`) e faz o build, então o banco fica pronto sozinho.
5. (Opcional) Para popular com dados de exemplo, rode `npm run db:seed` localmente apontando para o banco da Vercel.

## Melhorias futuras

- Paginação e ordenação por coluna na lista, para quando houver muitos usuários.
- Atualização otimista e cache de requisições (por exemplo, TanStack Query).
- Rate limiting e proteção contra abuso na API.
- Autenticação e autorização (fora do escopo deste teste).
- Pipeline de CI (GitHub Actions) rodando `test:all` com o PostgreSQL como serviço.
- Internacionalização das mensagens.
- Testes de regressão visual.
