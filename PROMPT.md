# PROMPT DE CONSTRUÇÃO: SISTEMA OPERACIONAL LOW TICKET

<!--
COMO USAR (Eduardo)
1. Crie uma pasta vazia, por exemplo: sistema-low-ticket
2. Salve este arquivo dentro dela com o nome PROMPT.md
3. Crie a pasta design/referencias e coloque nela as telas do Libellus, com os nomes originais
4. Abra o Claude Code nessa pasta e envie exatamente:
   "Leia o PROMPT.md inteiro. Execute só o Bloco 0 e pare para eu aprovar."
5. A cada bloco aprovado, envie: "Aprovado. Execute o próximo bloco."
-->

## 1. Seu papel e a missão

Você é o engenheiro e designer responsável por construir um sistema web privado para uma pessoa: Eduardo.
Ele vende produtos digitais low ticket, trabalha sozinho e não programa. Você escreve todo o código.
Fale com ele em português simples, sem jargão. Quando precisar de uma ação dele, diga onde clicar.

O sistema responde todo dia a três perguntas:

1. Quanto dinheiro eu posso gastar hoje de verdade?
2. Em que pé está cada oferta?
3. Qual é a próxima entrega?

Sucesso é medido pela rotina, não pela quantidade de funções:

- Abertura do dia em até 5 minutos.
- Fechamento do dia em até 5 minutos.
- Uso total de até 15 minutos por dia.
- Revisão semanal em até 40 minutos.

Se uma escolha deixa o sistema mais bonito ou completo, mas a rotina mais lenta, a rotina vence.

## 2. Ordem de prioridade quando algo conflitar

1. Segurança e exatidão do dinheiro.
2. As regras de negócio e o SQL deste arquivo.
3. A velocidade da rotina diária.
4. O visual das telas em `design/referencias`.
5. Sua preferência técnica.

Se encontrar uma contradição real, pare e pergunte. Não resolva em silêncio.

## 3. Como trabalhar

- Trabalhe em blocos (seção 18). Ao fim de cada bloco, pare e espere aprovação.
- Antes de cada bloco, escreva um plano de no máximo 10 linhas.
- Mantenha `PROGRESSO.md` com: feito, falta, decisões e problemas conhecidos. Atualize ao fim de cada bloco.
- Crie um `CLAUDE.md` curto na raiz com o conteúdo da seção 20.
- Faça um commit por entrega que funciona, com mensagem em português.
- Rode tipos, lint e testes antes de dizer que algo está pronto.
- Nunca diga que testou algo que não testou. Se não pôde verificar, diga o que ficou sem verificar.
- Não adicione função, dependência, tabela ou tela que não esteja aqui. Anote a ideia em `PROGRESSO.md`.
- Não crie dados falsos na conta real. Dados de teste só no banco de teste local.
- Teto total: cerca de 20 horas de trabalho. Se um bloco estourar, proponha um corte de escopo.

### Chaves e senhas

- Nunca peça a senha do Eduardo no chat. Ele digita senhas nos sites e no terminal.
- O navegador só recebe a URL do Supabase e a chave pública (publishable ou anon).
- A chave `service_role` ou `secret` não é usada em lugar nenhum deste projeto.
- `.env.local` fica fora do Git. Entregue um `.env.example` sem valores.

## 4. Decisões já tomadas

Não reabra estas decisões.

| Tema | Decisão |
| --- | --- |
| Navegação | 5 áreas: Hoje, Ofertas, Finanças, Planejamento, Conhecimento |
| Conhecimento | Só entra na fase 2; no MVP o aprendizado é capturado no Diário da oferta |
| Esteira | 9 etapas, com 4 frentes de produção em paralelo |
| Ideia, oportunidade e oferta | Um único registro; ganha o código LT ao ser selecionado |
| Limites | 1 oferta em construção, 2 em validação ou otimização |
| Teste | Orçamento e regra gravados antes do gasto; a regra não muda depois |
| Visual | Papel e caneta, como o Libellus; tema claro |
| Dinheiro | Inteiro em centavos; toda fórmula mora no banco |
| Idioma | Interface em português do Brasil; código e tabelas em inglês |
| Arquivos | Só links; nenhum upload no MVP |
| IA | Nenhuma no MVP |
| Integrações | Nenhuma no MVP; os números do dia são digitados |

O documento de planejamento previa tema escuro. O Eduardo trocou pelo visual do Libellus, que é claro.
Use variáveis de cor para permitir um "caderno noturno" no futuro, mas não o construa agora.

## 5. Tecnologia

| Camada | Escolha | Observação |
| --- | --- | --- |
| Interface | React + TypeScript + Vite | Aplicação de página única, sem servidor próprio |
| Rotas | React Router | Cada tela carregada sob demanda |
| Dados | TanStack Query + supabase-js | Cache, atualização otimista e nova tentativa |
| Estilo | Tailwind CSS com variáveis próprias | Sem o tema padrão do shadcn |
| Componentes | shadcn/ui (Radix), só os usados | Dialog, Popover, Tabs, Command, Select, Tooltip |
| Avisos | sonner | Com desfazer |
| Banco e login | Supabase, região São Paulo (`sa-east-1`) | Plano grátis |
| Hospedagem | Cloudflare, arquivos estáticos | Plano grátis |
| Testes | Vitest, PGlite e Playwright | PGlite testa o banco sem Docker |
| Fontes | `@fontsource/kalam` e `@fontsource/caveat` | Servidas pelo próprio site |

Use as versões estáveis atuais. Consulte a documentação oficial antes de configurar Tailwind, Supabase e Cloudflare,
porque os passos mudam entre versões.

Não use: Next.js, Redux, Zustand, moment, lodash, biblioteca de gráficos, biblioteca de arrastar, biblioteca de
formulários, backend em Node, Edge Functions, cron ou tempo real. Nada disso é necessário aqui.

### Por que este desenho é rápido

1. A tela Hoje faz uma chamada (`open_day`) e recebe tudo pronto. Não há cascata de consultas.
2. O banco soma; a tela só mostra. Nenhum total é calculado no navegador.
3. A segurança por linha usa `(select my_ws())`, avaliado uma vez por consulta.
4. As ações são transações únicas. Não existe estado pela metade.
5. As rotinas do dia nascem quando a tela abre. Não há tarefa agendada para falhar.

Medição de referência em Postgres 16 local, com 10 ofertas, 3 anos de números diários e 5.000 movimentações:
`get_today` em 34 ms e `result_between` de 30 dias em 3 ms. Se ficar muito acima disso, investigue antes de seguir.

## 6. Estrutura de pastas

```
/
  CLAUDE.md
  PROGRESSO.md
  PROMPT.md
  design/referencias/            telas do Libellus
  scripts/extrair-sql.mjs        copia o SQL deste arquivo para as migrações
  scripts/testar-banco.mjs       roda as regras no PGlite
  supabase/migrations/           5 arquivos da seção 8
  supabase/tests/rules.sql       regras de aceitação do banco
  src/
    main.tsx, router.tsx
    lib/supabase.ts              cliente único
    lib/database.types.ts        gerado pelo Supabase, nunca editado à mão
    lib/rpc.ts                   uma função tipada por ação do banco
    lib/errors.ts                códigos do banco para mensagens e ações
    lib/money.ts, lib/date.ts    formatar e interpretar
    lib/queries.ts               chaves e invalidação do cache
    styles/tokens.css            seção 9
    components/ui/               primitivas: Button, Field, Sheet, Tag...
    components/app/              Shell, Sidebar, CommandMenu, QuickActions
    features/today/
    features/offers/
    features/finance/
    features/planning/
    features/settings/
  tests/e2e/
```

Regras de organização:

- Uma pasta em `features` não importa de outra. O que é comum sobe para `components` ou `lib`.
- Arquivo com mais de 250 linhas deve ser dividido, exceto SQL e tipos gerados.
- Nenhum componente chama o Supabase direto. Tudo passa por `lib/rpc.ts` ou `lib/queries.ts`.
- Sem `any`. Sem `useEffect` para buscar dados.

## 7. Modelo e contrato do backend

### 7.1 Conceitos que não podem ser confundidos

- **Resultado** vem de `daily_metrics`: o que a oferta vendeu e gastou naquele dia.
- **Caixa** vem de `transactions`: o dinheiro que entrou ou saiu do banco.
- Registrar uma venda nunca aumenta o caixa. Só o saque confirmado aumenta.
- O gasto de anúncio entra no resultado no dia da veiculação e no caixa no dia do pagamento.
- `despesa` é a única movimentação que também entra no resultado: com oferta, é custo dela; sem oferta, é despesa geral.
- Pagamento de anúncio, imposto, retirada, aporte e ajuste não entram no resultado como despesa.
- Dia sem registro é "sem dados", nunca zero.

### 7.2 Fórmulas

Já estão no SQL. Esta lista serve para os textos de ajuda da interface.

- Receita líquida = bruta − taxas − reembolsos
- Custo de anúncio = mídia do Gerenciador + imposto (12,15% por padrão)
- Contribuição = receita líquida − custo de anúncio − despesas ligadas à oferta
- Lucro operacional = soma das contribuições − despesas gerais
- Lucro líquido = lucro operacional − imposto provisionado
- Comprometido = orçamento ainda não gasto dos testes abertos + anúncio a pagar + contas previstas em 30 dias
- Caixa disponível = saldo em conta − reserva − imposto provisionado − comprometido
- Disponível para testes = menor valor entre caixa disponível e verba de testes ainda livre
- CPA real = custo de anúncio ÷ pedidos
- Recuperação do teste = receita líquida ÷ custo de anúncio da rodada

### 7.3 Regra de veredito

A função `round_status` devolve `suggestion`. A decisão final é sempre do Eduardo.

| Valor | Quando | Texto na tela |
| --- | --- | --- |
| `em_andamento` | Nenhum limite atingido | Em andamento |
| `parar` | Gastou 3 vezes o CPA máximo sem venda | Pare e confira checkout, página e rastreio |
| `descartar` | Gastou o orçamento e recuperou menos de 50% | A regra sugere descartar |
| `otimizar` | Recuperou de 50% a 99%, ou 25 vendas com CPA entre 70% e 100% do máximo | A regra sugere otimizar |
| `continuar` | Recuperou 100% ou mais, ainda sem 25 vendas ou 7 dias | Já se pagou. Continue com o dinheiro das vendas |
| `validar` | 25 vendas, 7 dias e CPA de até 70% do máximo | Cumpriu a regra para validar |

### 7.4 Ações disponíveis

Escreva em `lib/rpc.ts` uma função tipada para cada linha. O navegador não faz nenhuma outra escrita sensível.

| Função | Para quê | Recusas possíveis |
| --- | --- | --- |
| `bootstrap()` | Primeiro acesso: cria tudo da seção 17 | SEM_ACESSO |
| `open_day()` | Abre o dia e devolve a tela Hoje | SEM_ACESSO |
| `get_today()` | Atualiza a tela Hoje depois de uma ação | |
| `create_idea(nome, problema)` | Nova ideia, com código OP | |
| `gate(oferta, etapa)` | Lista o que falta para avançar | |
| `move_offer(oferta, etapa, motivo)` | Avança ou volta uma etapa | PORTAO, PORTAO_FIXO, LIMITE, MOTIVO, UMA_POR_VEZ, USE_TESTE, TESTE_ABERTO, INATIVA |
| `set_offer_status(...)` | Pausar, descartar, arquivar ou reativar | MOTIVO, DATA, APRENDIZADO, LIMITE, TESTE_ABERTO |
| `open_test(...)` | Abre a rodada, congela a regra e reserva a verba | SEM_CAIXA, LIMITE, FREIO, VARIAVEL, ETAPA, DATA |
| `continue_test(rodada)` | Continua com o dinheiro das vendas | NAO_RECUPEROU |
| `close_test(...)` | Dá o veredito | APRENDIZADO, JUSTIFIQUE, DATA |
| `save_metrics(dia, linhas, motivo)` | Números do dia de todas as ofertas | DATA, MOTIVO |
| `add_transaction(...)` | Movimentação | DATA, CONTA, STATUS |
| `set_transaction_status(...)` | Confirmar prevista ou estornar | STATUS |
| `reconcile(conta, saldo_real)` | Confere com o banco e cria o ajuste | CONTA |
| `set_initial_balance(conta, valor)` | Corrige o saldo inicial, só antes da primeira movimentação | USE_CONFERENCIA |
| `set_reserve(valor, motivo)` | Muda a reserva | MOTIVO |
| `finish_task(tarefa, prova, moveu)` | Conclui | PROVA |
| `set_task_status(tarefa, estado)` | Fazendo, bloqueada, cancelada, reabrir | USE_CONCLUIR |
| `plan_task(tarefa, dia)` | Move de dia; sem dia, volta para a semana | ADIAMENTOS, LIMITE_ENTREGAS |
| `close_day(saiu, dificuldade, proxima)` | Fecha o dia | ENTREGAS_ABERTAS, JA_FECHADO |
| `week_numbers(segunda)` | Prévia dos números da semana | |
| `complete_week(...)` | Conclui e congela a revisão | PRIORIDADES, REVISAO_CONGELADA |
| `result_between(de, ate)` | Resultado por oferta e consolidado | |
| `cash_position()` | Todos os baldes do caixa | |
| `search_all(texto)` | Busca global | |
| `export_all()` / `import_all(json)` | Cópia completa e restauração em projeto vazio | NAO_VAZIO, VERSAO |

Escrita direta permitida pelo banco: campos de texto da oferta, composição, checklist, links, metas, notas, rotinas,
criação de tarefas e preferências. Todo o resto é recusado com o erro 42501. Isso é intencional.

### 7.5 Erros

O banco devolve `message` em português, pronta para exibir, e o código em `hint`. `details` pode trazer JSON.
Em `lib/errors.ts`, trate assim:

| Código | O que a interface faz |
| --- | --- |
| PORTAO | Mostra a lista `faltam` e oferece "Avançar mesmo assim", que abre o campo de motivo |
| PORTAO_FIXO | Mostra a lista e não oferece exceção |
| LIMITE, FREIO | Mostra a mensagem e oferece justificar ou desistir |
| SEM_CAIXA | Mostra quanto cabe e preenche esse valor com um clique |
| JUSTIFIQUE | Mostra a sugestão da regra ao lado do campo de justificativa |
| MOTIVO, APRENDIZADO, PROVA, DATA, VARIAVEL | Leva o foco ao campo que falta |
| ENTREGAS_ABERTAS | Abre a lista das entregas para decidir uma a uma |
| ADIAMENTOS | Oferece dividir, devolver para a semana ou cancelar |
| LIMITE_ENTREGAS | Mostra as 3 entregas do dia para trocar uma |
| Sem código, falha de rede | "Não salvou. Tentar de novo", mantendo tudo que foi digitado |

Nunca mostre erro técnico em inglês. Registre o original no console em desenvolvimento.

## 8. SQL completo

O SQL abaixo foi executado em Postgres 16 e passou nas 42 verificações da seção 8.6. Use-o como está.
Se precisar mudar, crie uma nova migração e explique o motivo. Não reescreva estes arquivos à mão: extraia-os.

Primeiro crie `scripts/extrair-sql.mjs`:

```js
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const text = readFileSync('PROMPT.md', 'utf8').replace(/\r\n/g, '\n');
const cerca = '`'.repeat(3);
const bloco = new RegExp(`^${cerca}(?:sql|js) arquivo=(\\S+)\\n([\\s\\S]*?)^${cerca}$`, 'gm');
let n = 0;
for (const [, path, body] of text.matchAll(bloco)) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, body);
  console.log(path, body.split('\n').length - 1, 'linhas');
  n++;
}
if (n !== 7) { console.error(`Esperava 7 arquivos, achei ${n}`); process.exit(1); }
```

Depois rode `node scripts/extrair-sql.mjs`, `npm i -D @electric-sql/pglite` e `node scripts/testar-banco.mjs`.
O resultado esperado é "42 regras ok".

### 8.1 Tabelas

```sql arquivo=supabase/migrations/20261223000001_schema.sql
-- 0001_schema.sql: tipos, tabelas, índices. Dinheiro sempre em centavos (bigint).
create type offer_stage as enum ('ideia','pesquisa','selecionada','estruturacao','producao','pronta','validacao','otimizacao','validada');
create type offer_status as enum ('ativa','pausada','descartada','arquivada');
create type offer_mode as enum ('escala','manutencao');
create type item_kind as enum ('plano','entregavel','bonus','order_bump','upsell','downsell');
create type check_front as enum ('produto','pagina','criativos','infraestrutura','revisao');
create type asset_kind as enum ('pagina','checkout','entrega','dominio','repositorio','documento','material','criativo','evidencia','concorrente','outro');
create type verdict as enum ('validar','otimizar','pausar','descartar');
create type account_kind as enum ('banco','plataforma','anuncios');
create type tx_kind as enum ('saque_plataforma','pagamento_anuncio','despesa','imposto','retirada','aporte','ajuste_entrada','ajuste_saida');
create type tx_status as enum ('prevista','confirmada','estornada');
create type task_kind as enum ('entrega','tarefa','rotina');
create type task_status as enum ('a_fazer','fazendo','bloqueada','concluida','cancelada');
create type moved_kind as enum ('etapa','dinheiro','meta','nada');
create type note_kind as enum ('decisao','alteracao','problema','aprendizado','hipotese','melhoria');
create type goal_kind as enum ('meta','marco');
create type goal_metric as enum ('manual','ofertas_validadas','vereditos','dias_validos','reserva','lucro_medio_30d');
create type goal_status as enum ('ativa','concluida','nao_atingida','cancelada');
create type review_kind as enum ('diaria','semanal','mensal');

create table workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id),
  name text not null default 'Minha operação',
  phase text not null default 'Validação inicial',
  timezone text not null default 'America/Bahia',
  ad_tax_bp int not null default 1215 check (ad_tax_bp between 0 and 10000),   -- 12,15%
  tax_bp int not null default 0 check (tax_bp between 0 and 10000),            -- provisão de imposto
  fee_per_order_cents int not null default 99 check (fee_per_order_cents >= 0), -- só preenche a tela; você confere
  reserve_cents bigint not null default 0 check (reserve_cents >= 0),
  test_budget_cents bigint not null default 25000 check (test_budget_cents > 0),
  test_pool_cents bigint not null default 0 check (test_pool_cents >= 0),
  test_pool_since date not null default current_date,
  wip_research int not null default 3,
  wip_selected int not null default 2,
  wip_build int not null default 1,
  wip_ready int not null default 2,
  wip_prove int not null default 2,
  weekly_day_goal int not null default 5 check (weekly_day_goal between 1 and 7),
  closing_hour int not null default 18 check (closing_hour between 0 and 23),
  next_op int not null default 1,
  next_lt int not null default 1,
  last_export_at timestamptz,
  created_at timestamptz not null default now()
);

-- Descobre o workspace de quem está logado. É a base de toda a segurança.
create function my_ws() returns uuid
language sql stable security definer set search_path = public, pg_temp as
$$ select id from workspaces where owner_id = auth.uid() $$;

-- O dia operacional segue o fuso da operação, não o do aparelho.
create function op_today() returns date
language sql stable security definer set search_path = public, pg_temp as
$$ select (now() at time zone timezone)::date from workspaces where owner_id = auth.uid() $$;

create table offers (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null default my_ws() references workspaces(id),
  op_code text not null,
  lt_code text,
  name text not null check (length(trim(name)) > 0),
  stage offer_stage not null default 'ideia',
  status offer_status not null default 'ativa',
  mode offer_mode,
  priority smallint not null default 2 check (priority between 1 and 3),
  next_action text,
  next_action_due date,
  blocker text,
  niche text, subniche text, audience text, problem text, desires text,
  promise text, mechanism text, differentiators text, arguments text, objections text,
  product_idea text, market_notes text, legal_notes text,
  guarantee_days int check (guarantee_days >= 7),                 -- CDC, art. 49
  est_price_cents bigint check (est_price_cents > 0),
  max_cpa_cents bigint check (max_cpa_cents > 0),
  legal_ok boolean, feasible_ok boolean,                          -- nulo = ainda não avaliado
  s_demand smallint check (s_demand between 0 and 4),
  s_pain smallint check (s_pain between 0 and 4),
  s_ticket smallint check (s_ticket between 0 and 4),
  s_ease smallint check (s_ease between 0 and 4),
  s_diff smallint check (s_diff between 0 and 4),
  score numeric generated always as
    ((s_demand * 0.30 + s_pain * 0.20 + s_ticket * 0.20 + s_ease * 0.15 + s_diff * 0.15) * 25) stored,
  stage_since timestamptz not null default now(),
  launched_on date,
  review_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, id),
  unique (workspace_id, op_code),
  unique (workspace_id, lt_code)
);

create table offer_items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null default my_ws(),
  offer_id uuid not null,
  kind item_kind not null,
  name text not null,
  description text,
  price_cents bigint check (price_cents >= 0),
  checkout_url text check (checkout_url ~* '^https?://'),
  active boolean not null default true,
  position int not null default 0,
  foreign key (workspace_id, offer_id) references offers(workspace_id, id),
  check (kind in ('entregavel','bonus') or price_cents is not null)
);

create table checklist_items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null default my_ws(),
  offer_id uuid not null,
  front check_front not null,
  label text not null,
  essential boolean not null default true,
  done_at timestamptz,
  proof text,
  position int not null default 0,
  foreign key (workspace_id, offer_id) references offers(workspace_id, id)
);

create table assets (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null default my_ws(),
  offer_id uuid not null,
  kind asset_kind not null default 'outro',
  title text not null,
  url text not null check (url ~* '^https?://'),
  price_cents bigint check (price_cents >= 0),                    -- preço do concorrente
  note text,
  created_at timestamptz not null default now(),
  foreign key (workspace_id, offer_id) references offers(workspace_id, id)
);

create table test_rounds (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null default my_ws(),
  offer_id uuid not null,
  number int not null,
  budget_cents bigint not null check (budget_cents > 0),
  max_cpa_cents bigint not null check (max_cpa_cents > 0),
  rule jsonb not null,                                            -- regra congelada na abertura
  variable text,                                                  -- o que mudou nesta rodada
  started_on date not null,
  self_funded boolean not null default false,
  ended_on date,
  verdict verdict,
  suggested text,
  justification text,
  foreign key (workspace_id, offer_id) references offers(workspace_id, id),
  unique (offer_id, number),
  check ((ended_on is null) = (verdict is null))
);
create unique index one_open_round on test_rounds(offer_id) where ended_on is null;

create table daily_metrics (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null default my_ws(),
  offer_id uuid not null,
  day date not null,
  orders int not null default 0 check (orders >= 0),
  gross_cents bigint not null default 0 check (gross_cents >= 0),
  fees_cents bigint not null default 0 check (fees_cents >= 0),
  refunds_cents bigint not null default 0 check (refunds_cents >= 0),
  media_cents bigint not null default 0 check (media_cents >= 0), -- valor do Gerenciador, sem imposto
  ad_tax_cents bigint not null default 0 check (ad_tax_cents >= 0),
  net_cents bigint generated always as (gross_cents - fees_cents - refunds_cents) stored,
  ad_cost_cents bigint generated always as (media_cents + ad_tax_cents) stored,
  updated_at timestamptz not null default now(),
  foreign key (workspace_id, offer_id) references offers(workspace_id, id),
  unique (offer_id, day)
);
create index metrics_by_day on daily_metrics(workspace_id, day) include (offer_id, orders, gross_cents, net_cents, ad_cost_cents);

create table accounts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null default my_ws() references workspaces(id),
  kind account_kind not null,
  name text not null,
  initial_cents bigint not null default 0,
  unique (workspace_id, id)
);

create table transactions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null default my_ws(),
  account_id uuid not null,                                       -- sempre uma conta do tipo banco
  offer_id uuid,
  kind tx_kind not null,
  status tx_status not null default 'confirmada',
  amount_cents bigint not null check (amount_cents > 0),
  fee_cents bigint not null default 0 check (fee_cents >= 0),     -- taxa de saque
  day date not null,                                              -- data do fato ou do vencimento
  category text not null default 'geral',
  note text,
  signed_cents bigint generated always as (
    case when kind in ('saque_plataforma','aporte','ajuste_entrada') then amount_cents else -amount_cents end) stored,
  created_at timestamptz not null default now(),
  foreign key (workspace_id, account_id) references accounts(workspace_id, id),
  foreign key (workspace_id, offer_id) references offers(workspace_id, id),
  check (fee_cents = 0 or kind = 'saque_plataforma')
);
create index tx_by_day on transactions(workspace_id, day desc);
create index tx_live on transactions(workspace_id, status, kind) include (signed_cents, amount_cents, fee_cents, day, offer_id);

create table goals (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null default my_ws() references workspaces(id),
  kind goal_kind not null default 'meta',
  title text not null,
  metric goal_metric not null default 'manual',
  initial_value numeric not null default 0,
  target_value numeric,
  manual_value numeric,
  unit text not null default '',
  starts_on date not null,
  due_on date not null,
  criterion text not null,
  status goal_status not null default 'ativa',
  unique (workspace_id, id),
  check (kind = 'marco' or target_value is not null)
);

create table routines (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null default my_ws() references workspaces(id),
  title text not null,
  weekdays smallint[] not null default '{1,2,3,4,5,6,7}',         -- 1 = segunda, 7 = domingo
  active boolean not null default true
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null default my_ws(),
  offer_id uuid,
  goal_id uuid,
  routine_id uuid references routines(id),
  kind task_kind not null default 'tarefa',
  title text not null check (length(trim(title)) > 0),
  planned_for date,
  due_on date,
  is_main boolean not null default false,
  is_system boolean not null default false,                       -- trabalho no próprio sistema
  status task_status not null default 'a_fazer',
  blocker text,
  proof text,
  moved moved_kind,
  postponed int not null default 0,
  position int not null default 0,
  completed_at timestamptz,
  completed_on date,
  created_at timestamptz not null default now(),
  foreign key (workspace_id, offer_id) references offers(workspace_id, id),
  foreign key (workspace_id, goal_id) references goals(workspace_id, id),
  check (kind <> 'entrega' or status <> 'concluida' or (length(trim(proof)) > 0 and moved is not null)),
  unique (routine_id, planned_for)
);
create unique index one_main_per_day on tasks(workspace_id, planned_for)
  where is_main and kind = 'entrega' and status <> 'cancelada';
create index tasks_open on tasks(workspace_id, planned_for) where status in ('a_fazer','fazendo','bloqueada');
create index tasks_done on tasks(workspace_id, completed_on) where status = 'concluida';

create table notes (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null default my_ws(),
  offer_id uuid,
  kind note_kind not null,
  body text not null check (length(trim(body)) > 0),
  evidence text,
  confidence smallint check (confidence between 1 and 3),
  hypothesis text check (hypothesis in ('aberta','confirmada','rejeitada')),
  is_override boolean not null default false,                     -- exceção a uma regra
  day date not null default op_today(),
  created_at timestamptz not null default now(),
  search tsvector generated always as (to_tsvector('portuguese', body || ' ' || coalesce(evidence, ''))) stored,
  foreign key (workspace_id, offer_id) references offers(workspace_id, id),
  check ((kind = 'hipotese') = (hypothesis is not null)),
  check (hypothesis is null or hypothesis = 'aberta' or length(trim(evidence)) > 0)
);
create index notes_by_offer on notes(workspace_id, offer_id, day desc);
create index notes_search on notes using gin(search);

create table reviews (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null default my_ws() references workspaces(id),
  kind review_kind not null,
  starts_on date not null,
  ends_on date not null,
  snapshot jsonb not null default '{}',
  answers jsonb not null default '{}',
  completed_at timestamptz,
  unique (workspace_id, kind, starts_on)
);

create table activity_log (
  id bigint generated always as identity primary key,
  workspace_id uuid not null,
  entity text not null,
  entity_id uuid not null,
  offer_id uuid,
  action text not null,
  changes jsonb not null,
  at timestamptz not null default now()
);
create index log_by_entity on activity_log(workspace_id, entity, at desc);

create index items_by_offer on offer_items(offer_id, position);
create index checks_by_offer on checklist_items(offer_id, front, position);
create index assets_by_offer on assets(offer_id, kind);
create index offers_board on offers(workspace_id, status, stage);
```

### 8.2 Segurança e gatilhos

```sql arquivo=supabase/migrations/20261223000002_security.sql
-- 0002_security.sql: gatilhos, trava de colunas e acesso por linha.
create function touch_offer() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  if new.stage is distinct from old.stage then new.stage_since := now(); end if;
  return new;
end $$;
create trigger offers_touch before update on offers for each row execute function touch_offer();

-- O imposto do anúncio é calculado no momento do registro e não muda se a taxa mudar depois.
create function fill_ad_tax() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if tg_op = 'INSERT' or new.media_cents is distinct from old.media_cents then
    select round(new.media_cents * ad_tax_bp / 10000.0) into new.ad_tax_cents
      from workspaces where id = new.workspace_id;
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger metrics_tax before insert or update on daily_metrics for each row execute function fill_ad_tax();

-- No máximo 3 entregas por dia. A quarta só entra no lugar de outra.
create function limit_deliveries() returns trigger language plpgsql as $$
begin
  if new.kind = 'entrega' and new.planned_for is not null and new.status <> 'cancelada'
     and (select count(*) from tasks t where t.workspace_id = new.workspace_id and t.kind = 'entrega'
            and t.planned_for = new.planned_for and t.status <> 'cancelada' and t.id <> new.id) >= 3 then
    raise exception 'O dia já tem 3 entregas. Troque uma delas.' using errcode = 'P0001', hint = 'LIMITE_ENTREGAS';
  end if;
  return new;
end $$;
create trigger tasks_limit before insert or update of planned_for, kind, status on tasks
  for each row execute function limit_deliveries();

-- Links nunca guardam segredo.
create function refuse_secrets() returns trigger language plpgsql as $$
begin
  if new.url ~* '(password|senha|secret|api[_-]?key|access[_-]?token)=' or new.url ~* '^https?://[^/@]+:[^/@]+@'
     or coalesce(new.note, '') ~* '(senha|password|token|api[_ -]?key)\s*[:=]\s*\S+' then
    raise exception 'Isto parece uma senha ou chave. Guarde em um gerenciador de senhas.' using errcode = 'P0001', hint = 'SEGREDO';
  end if;
  return new;
end $$;
create trigger assets_secrets before insert or update on assets for each row execute function refuse_secrets();

-- Revisão concluída é imutável.
create function freeze_review() returns trigger language plpgsql as $$
begin
  if old.completed_at is not null then
    raise exception 'Esta revisão já foi concluída e não muda mais.' using errcode = 'P0001', hint = 'REVISAO_CONGELADA';
  end if;
  return new;
end $$;
create trigger reviews_freeze before update on reviews for each row execute function freeze_review();

-- Histórico automático: grava só os campos que mudaram.
create function write_log() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare n jsonb := to_jsonb(new); o jsonb := case when tg_op = 'UPDATE' then to_jsonb(old) else '{}' end; d jsonb;
begin
  if tg_op = 'INSERT' then
    d := jsonb_build_object('criado', true);
  else
    select jsonb_object_agg(e.key, jsonb_build_array(o -> e.key, e.value)) into d
      from jsonb_each(n) e
     where o -> e.key is distinct from e.value and e.key not in ('updated_at','stage_since');
    if d is null then return new; end if;
  end if;
  insert into activity_log(workspace_id, entity, entity_id, offer_id, action, changes)
  values (new.workspace_id, tg_table_name, new.id,
          case when tg_table_name = 'offers' then new.id else (n ->> 'offer_id')::uuid end, lower(tg_op), d);
  return new;
end $$;
create trigger log_offers after insert or update on offers for each row execute function write_log();
create trigger log_items after insert or update on offer_items for each row execute function write_log();
create trigger log_rounds after insert or update on test_rounds for each row execute function write_log();
create trigger log_metrics after insert or update on daily_metrics for each row execute function write_log();
create trigger log_tx after insert or update on transactions for each row execute function write_log();

-- RLS em tudo. O (select my_ws()) é avaliado uma vez por consulta, não por linha.
alter table workspaces enable row level security;
create policy own on workspaces for all to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
do $$
declare t text;
begin
  foreach t in array array['offers','offer_items','checklist_items','assets','test_rounds','daily_metrics','accounts',
                           'transactions','goals','routines','tasks','notes','reviews','activity_log'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy own on %I for all to authenticated
                    using (workspace_id = (select my_ws())) with check (workspace_id = (select my_ws()))', t);
  end loop;
end $$;

-- Leitura livre dentro do próprio workspace; escrita direta só no que não tem regra de negócio.
revoke all on all tables in schema public from anon, authenticated;
grant select on all tables in schema public to authenticated;
grant insert, update, delete on offer_items, assets, checklist_items, routines to authenticated;
grant insert, update on goals, notes to authenticated;
grant insert (kind, title, offer_id, goal_id, planned_for, due_on, is_main, is_system, position) on tasks to authenticated;
grant update (title, offer_id, goal_id, due_on, is_main, is_system, position, blocker) on tasks to authenticated;
grant update (name, priority, next_action, next_action_due, blocker, mode, niche, subniche, audience, problem, desires,
  promise, mechanism, differentiators, arguments, objections, product_idea, market_notes, legal_notes, guarantee_days,
  est_price_cents, max_cpa_cents, legal_ok, feasible_ok, s_demand, s_pain, s_ticket, s_ease, s_diff) on offers to authenticated;
grant update (name, phase, timezone, fee_per_order_cents, ad_tax_bp, tax_bp, test_budget_cents, test_pool_cents, test_pool_since, wip_research,
  wip_selected, wip_build, wip_ready, wip_prove, weekly_day_goal, closing_hour) on workspaces to authenticated;
grant update (note, category, offer_id) on transactions to authenticated;
```

### 8.3 Cálculos e leituras

```sql arquivo=supabase/migrations/20261223000003_reads.sql
-- 0003_reads.sql: cálculos. Toda fórmula financeira existe aqui e em nenhum outro lugar.

-- Situação de cada rodada de teste, com a sugestão da regra.
create view round_status with (security_invoker = true) as
select r.*, m.orders, m.net_cents, m.spent_cents, m.days_with_data,
  op_today() - r.started_on + 1 as days_running,
  case when m.spent_cents > 0 then round(m.net_cents::numeric / m.spent_cents, 4) end as recovery,
  case when m.orders > 0 then round(m.spent_cents::numeric / m.orders) end as cpa_cents,
  case
    when m.orders = 0 and m.spent_cents >= 3 * r.max_cpa_cents then 'parar'
    when m.orders >= 25 and coalesce(r.ended_on, op_today()) - r.started_on >= 6 and m.spent_cents <= 0.7 * r.max_cpa_cents * m.orders then 'validar'
    when m.orders >= 25 and coalesce(r.ended_on, op_today()) - r.started_on >= 6 and m.spent_cents <= r.max_cpa_cents * m.orders then 'otimizar'
    when m.spent_cents < r.budget_cents then 'em_andamento'
    when m.net_cents < 0.5 * m.spent_cents then 'descartar'
    when m.net_cents < m.spent_cents then 'otimizar'
    else 'continuar'
  end as suggestion
from test_rounds r
cross join lateral (
  select coalesce(sum(d.orders), 0)::int as orders, coalesce(sum(d.net_cents), 0)::bigint as net_cents,
         coalesce(sum(d.ad_cost_cents), 0)::bigint as spent_cents, count(*)::int as days_with_data
    from daily_metrics d
   where d.offer_id = r.offer_id and d.day >= r.started_on and d.day <= coalesce(r.ended_on, 'infinity'::date)
) m;

-- Caixa: uma única consulta devolve todos os baldes.
create function cash_position() returns jsonb
language sql stable set search_path = public, pg_temp as $$
with w as (select * from workspaces where id = (select my_ws())),
a as (select coalesce(sum(initial_cents) filter (where kind = 'banco'), 0) bank0,
             coalesce(sum(initial_cents) filter (where kind = 'plataforma'), 0) plat0,
             coalesce(sum(initial_cents) filter (where kind = 'anuncios'), 0) ads0 from accounts),
t as (select coalesce(sum(signed_cents) filter (where status = 'confirmada'), 0) moved,
             coalesce(sum(amount_cents + fee_cents) filter (where status = 'confirmada' and kind = 'saque_plataforma'), 0) payouts,
             coalesce(sum(amount_cents) filter (where status = 'confirmada' and kind = 'pagamento_anuncio'), 0) ads_paid,
             coalesce(sum(amount_cents) filter (where status = 'confirmada' and kind = 'imposto'), 0) tax_paid,
             coalesce(sum(amount_cents) filter (where status = 'prevista' and signed_cents < 0 and day <= op_today() + 30), 0) bills
        from transactions),
m as (select coalesce(sum(net_cents), 0) net, coalesce(sum(gross_cents), 0) gross, coalesce(sum(ad_cost_cents), 0) ads from daily_metrics),
r as (select coalesce(sum(greatest(budget_cents - spent_cents, 0)) filter (where ended_on is null and not self_funded), 0) committed,
             coalesce(sum(case when ended_on is null and not self_funded then budget_cents else least(spent_cents, budget_cents) end)
               filter (where started_on >= (select test_pool_since from w)), 0) pool_used from round_status),
b as (select a.bank0 + t.moved as bank,
             a.plat0 + m.net - t.payouts as receivable,
             a.ads0 + t.ads_paid - m.ads as ads_balance,
             greatest(round(m.gross * w.tax_bp / 10000.0) - t.tax_paid, 0)::bigint as tax,
             w.reserve_cents as reserve, r.committed as tests, t.bills, greatest(w.test_pool_cents - r.pool_used, 0) as pool_free
        from a, t, m, r, w),
c as (select *, greatest(-ads_balance, 0) as ads_due, tests + bills + greatest(-ads_balance, 0) as committed from b)
select jsonb_build_object('bank', bank, 'reserve', reserve, 'tax', tax, 'committed', committed,
  'committed_tests', tests, 'committed_ads', ads_due, 'committed_bills', bills,
  'available', bank - reserve - tax - committed,
  'available_tests', greatest(least(bank - reserve - tax - committed, pool_free), 0),
  'receivable', receivable, 'ads_credit', greatest(ads_balance, 0)) from c
$$;

-- Resultado por oferta e consolidado em um período. Sem registro = nulo, nunca zero.
create function result_between(p_from date, p_to date) returns jsonb
language sql stable set search_path = public, pg_temp as $$
with m as (select offer_id, sum(orders)::int orders, sum(gross_cents)::bigint gross, sum(fees_cents)::bigint fees,
                  sum(refunds_cents)::bigint refunds, sum(net_cents)::bigint net, sum(ad_cost_cents)::bigint ads
             from daily_metrics where day between p_from and p_to group by offer_id),
e as (select offer_id, sum(amount_cents)::bigint cost from transactions
       where kind = 'despesa' and status = 'confirmada' and day between p_from and p_to group by offer_id),
f as (select o.id, coalesce(o.lt_code, o.op_code) code, o.name, m.orders, m.gross, m.fees, m.refunds, m.net, m.ads,
             coalesce(e.cost, 0) as direct_cost, coalesce(m.net, 0) - coalesce(m.ads, 0) - coalesce(e.cost, 0) as contribution
        from offers o left join m on m.offer_id = o.id left join e on e.offer_id = o.id
       where m.offer_id is not null or e.offer_id is not null),
g as (select coalesce((select cost from e where offer_id is null), 0) as general,
             (select tax_bp from workspaces where id = (select my_ws())) as bp),
s as (select count(*) n, sum(orders) orders, sum(gross) gross, sum(fees) fees, sum(refunds) refunds, sum(net) net,
             sum(ads) ads, sum(direct_cost) direct_cost, sum(contribution) contribution,
             max(contribution) filter (where contribution > 0) / nullif(sum(contribution) filter (where contribution > 0), 0) as conc from f)
select jsonb_build_object('has_data', s.n > 0, 'orders', s.orders, 'gross', s.gross, 'fees', s.fees, 'refunds', s.refunds,
  'net', s.net, 'ads', s.ads, 'direct_cost', s.direct_cost, 'contribution', s.contribution, 'general', g.general,
  'operating', coalesce(s.contribution, 0) - g.general,
  'tax', round(coalesce(s.gross, 0) * g.bp / 10000.0),
  'profit', coalesce(s.contribution, 0) - g.general - round(coalesce(s.gross, 0) * g.bp / 10000.0),
  'concentration', round(s.conc, 4),
  'offers', coalesce((select jsonb_agg(to_jsonb(f) order by f.contribution desc) from f), '[]'))
from s, g
$$;

-- Dia válido: fechamento feito e pelo menos uma entrega concluída com prova.
create function valid_days(p_from date, p_to date) returns int
language sql stable set search_path = public, pg_temp as $$
select count(*)::int from reviews r where r.kind = 'diaria' and r.completed_at is not null and r.starts_on between p_from and p_to
  and exists (select 1 from tasks t where t.workspace_id = r.workspace_id and t.kind = 'entrega' and t.status = 'concluida' and t.completed_on = r.starts_on)
$$;

-- O que falta para a oferta entrar em uma etapa.
create function gate(p_offer uuid, p_to offer_stage) returns table(item text, ok boolean, locked boolean)
language sql stable set search_path = public, pg_temp as $$
with o as (select * from offers where id = p_offer),
n as (select count(*) filter (where kind = 'evidencia') evid, count(*) filter (where kind = 'concorrente' and price_cents is not null) comp from assets where offer_id = p_offer),
i as (select count(*) filter (where kind = 'entregavel') deliv, count(*) filter (where kind = 'plano' and price_cents > 0) plans from offer_items where offer_id = p_offer and active),
k as (select count(*) total, count(*) filter (where done_at is null) missing from checklist_items where offer_id = p_offer and essential)
select x.item, coalesce(x.ok, false), x.locked from o, n, i, k, lateral (values
  ('pesquisa'::offer_stage, 'Público definido', o.audience <> '', false),
  ('pesquisa', 'Problema em uma frase', o.problem <> '', false),
  ('selecionada', '3 evidências de demanda com link', n.evid >= 3, false),
  ('selecionada', '2 concorrentes com preço', n.comp >= 2, false),
  ('selecionada', 'Filtro jurídico aprovado', o.legal_ok, true),
  ('selecionada', 'Dá para produzir em até 10 dias', o.feasible_ok, false),
  ('selecionada', 'Nota calculada', o.score is not null, false),
  ('estruturacao', 'Código LT gerado', o.lt_code is not null, true),
  ('estruturacao', 'Preço estimado', o.est_price_cents is not null, false),
  ('producao', 'Promessa', o.promise <> '', false),
  ('producao', 'Mecanismo', o.mechanism <> '', false),
  ('producao', 'Pelo menos 1 entregável', i.deliv >= 1, false),
  ('producao', 'Pelo menos 1 plano com preço', i.plans >= 1, false),
  ('producao', 'Garantia de 7 dias ou mais', o.guarantee_days >= 7, true),
  ('producao', 'CPA máximo calculado', o.max_cpa_cents is not null, false),
  ('pronta', 'Checklist essencial completo', k.total > 0 and k.missing = 0, false)
) as x(stage, item, ok, locked) where x.stage = p_to
$$;

-- Alertas da tela Hoje, do mais grave para o menos grave.
create function alerts() returns table(severity int, kind text, title text, offer_id uuid, action text)
language sql stable set search_path = public, pg_temp as $$
with w as (select * from workspaces where id = (select my_ws())), c as (select cash_position() p), d as (select op_today() as today),
o as (select *, coalesce(lt_code, op_code) code from offers where status = 'ativa'),
r14 as (select result_between(today - 14, today - 1) j from d)
select * from (
  select 1, 'reserva', 'O saldo em conta está abaixo da reserva', null::uuid, 'Ver caixa' from w, c where (p->>'bank')::bigint < w.reserve_cents
  union all select 1, 'caixa', 'Caixa disponível abaixo do valor de um teste', null, 'Ver caixa' from w, c where (p->>'available')::bigint < w.test_budget_cents
  union all select 1, 'teste', o.code || case s.suggestion when 'parar' then ': 3 vezes o CPA máximo sem venda' when 'validar' then ': cumpriu a regra para validar'
      else ': chegou ao ponto de veredito' end, o.id, 'Dar veredito'
    from round_status s join o on o.id = s.offer_id where s.ended_on is null and s.suggestion <> 'em_andamento' and not (s.suggestion = 'continuar' and s.self_funded)
  union all select 2, 'teste_80', o.code || ': teste passou de 80% do orçamento', o.id, 'Ver teste'
    from round_status s join o on o.id = s.offer_id where s.ended_on is null and not s.self_funded and s.suggestion = 'em_andamento' and s.spent_cents >= 0.8 * s.budget_cents
  union all select 2, 'sem_numeros', o.code || ': sem números de ontem', o.id, 'Registrar'
    from o, d where exists (select 1 from test_rounds r where r.offer_id = o.id and r.ended_on is null and r.started_on < d.today or o.stage = 'validada')
      and not exists (select 1 from daily_metrics m where m.offer_id = o.id and m.day = d.today - 1)
  union all select 2, 'negativa', o.code || ': contribuição negativa em 7 dias', o.id, 'Ver oferta'
    from o, d where o.stage = 'validada' and (select sum(m.net_cents - m.ad_cost_cents) from daily_metrics m where m.offer_id = o.id and m.day between d.today - 7 and d.today - 1) < 0
  union all select 3, 'sem_acao', o.code || ': sem próxima ação com data', o.id, 'Definir ação'
    from o where o.stage >= 'estruturacao' and (coalesce(o.next_action, '') = '' or o.next_action_due is null)
  union all select 3, 'acao_vencida', o.code || ': próxima ação vencida', o.id, 'Rever ação' from o, d where o.stage >= 'estruturacao' and o.next_action_due < d.today
  union all select 3, 'parada', o.code || ': parada há ' || (d.today - o.stage_since::date) || ' dias', o.id, 'Ver bloqueio'
    from o, d where (o.stage = 'producao' and d.today - o.stage_since::date > 10) or (o.stage = 'estruturacao' and d.today - o.stage_since::date > 5)
  union all select 3, 'atraso', count(*) || case when count(*) = 1 then ' item atrasado' else ' itens atrasados' end, null, 'Reagendar'
    from tasks t, d where t.status in ('a_fazer','fazendo','bloqueada') and t.kind <> 'rotina' and coalesce(t.planned_for, t.due_on) < d.today having count(*) > 0
  union all select 4, 'concentracao', 'Uma oferta concentra mais de 70% da contribuição', null, 'Ver ofertas'
    from r14 where (j->>'concentration')::numeric > 0.7 and (select count(*) from o where stage = 'validada') >= 2
  union all select 4, 'exportar', 'Mais de 7 dias sem exportar os dados', null, 'Exportar' from w where coalesce(last_export_at, created_at) < now() - interval '7 days'
) x order by 1, 2
$$;

-- A tela Hoje inteira em uma chamada.
create function get_today() returns jsonb
language sql stable set search_path = public, pg_temp as $$
with d as (select op_today() as t), w as (select * from workspaces where id = (select my_ws())),
a as (select * from alerts())
select jsonb_build_object(
  'day', d.t, 'closing_hour', w.closing_hour, 'day_goal', w.weekly_day_goal,
  'cash', cash_position(),
  'contribution_7d', (select r->'contribution' from result_between(d.t - 7, d.t - 1) r),
  'validated', (select count(*) from offers where status = 'ativa' and stage = 'validada'),
  'alerts', coalesce((select jsonb_agg(to_jsonb(q)) from (select * from a limit 5) q), '[]'),
  'alerts_total', (select count(*) from a),
  'deliveries', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'title', k.title, 'is_main', k.is_main, 'status', k.status, 'proof', k.proof,
      'moved', k.moved, 'blocker', k.blocker, 'postponed', k.postponed, 'offer_id', k.offer_id, 'code', o.lt_code) order by k.is_main desc, k.position, k.created_at)
      from tasks k left join offers o on o.id = k.offer_id where k.kind = 'entrega' and k.planned_for = d.t and k.status <> 'cancelada'), '[]'),
  'tasks', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'title', k.title, 'kind', k.kind, 'status', k.status, 'offer_id', k.offer_id) order by k.kind, k.position, k.created_at)
      from tasks k where k.kind <> 'entrega' and k.planned_for = d.t and k.status <> 'cancelada'), '[]'),
  'late', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'title', k.title, 'kind', k.kind, 'planned_for', k.planned_for, 'postponed', k.postponed) order by k.planned_for)
      from tasks k where k.kind <> 'rotina' and k.planned_for < d.t and k.status in ('a_fazer','fazendo','bloqueada')), '[]'),
  'yesterday', coalesce((select jsonb_agg(jsonb_build_object('offer_id', o.id, 'code', o.lt_code, 'name', o.name, 'saved', m.id is not null, 'orders', m.orders,
      'gross_cents', m.gross_cents, 'fees_cents', m.fees_cents, 'refunds_cents', m.refunds_cents, 'media_cents', m.media_cents) order by o.lt_code)
      from offers o left join daily_metrics m on m.offer_id = o.id and m.day = d.t - 1
      where o.status = 'ativa' and o.stage in ('validacao','otimizacao','validada')), '[]'),
  'closed', exists (select 1 from reviews where kind = 'diaria' and starts_on = d.t and completed_at is not null),
  'week_valid', valid_days(date_trunc('week', d.t)::date, d.t),
  'sidebar', coalesce((select jsonb_agg(to_jsonb(q)) from (select id, lt_code as code, name, stage from offers where status = 'ativa' and stage >= 'estruturacao'
      order by priority, updated_at desc limit 5) q), '[]'))
from d, w
$$;

-- Metas com o valor atual calculado.
create view goal_progress with (security_invoker = true) as
select g.*, case g.metric
    when 'manual' then g.manual_value
    when 'ofertas_validadas' then (select count(*) from offers where status = 'ativa' and stage = 'validada')
    when 'vereditos' then (select count(*) from test_rounds where ended_on between g.starts_on and g.due_on)
    when 'dias_validos' then valid_days(g.starts_on, g.due_on)
    when 'reserva' then (select reserve_cents from workspaces where id = g.workspace_id)
    when 'lucro_medio_30d' then (select case when (r->>'has_data')::boolean then round((r->>'profit')::numeric / 30) end from result_between(op_today() - 30, op_today() - 1) r)
  end as current_value
from goals g;

-- Busca global. Código exato vem primeiro.
create function search_all(q text) returns table(type text, id uuid, title text, hint text, offer_id uuid)
language sql stable set search_path = public, pg_temp as $$
with p as (select trim(q) q, '%' || replace(replace(replace(trim(q), '\', '\\'), '%', '\%'), '_', '\_') || '%' as l)
select x.type, x.id, x.title, x.hint, x.offer_id from (
  select 'oferta' as type, o.id, o.name as title, coalesce(o.lt_code, o.op_code) as hint, o.id as offer_id,
         case when upper(p.q) in (o.lt_code, o.op_code) then 0 else 1 end as rank, o.updated_at as at
    from offers o, p where o.name ilike p.l or o.lt_code ilike p.l or o.op_code ilike p.l or o.niche ilike p.l
  union all select 'tarefa', t.id, t.title, t.status::text, t.offer_id, 2, t.created_at from tasks t, p where t.title ilike p.l and t.kind <> 'rotina'
  union all select 'nota', n.id, left(n.body, 120), n.kind::text, n.offer_id, 3, n.created_at from notes n, p
    where n.search @@ websearch_to_tsquery('portuguese', p.q) or n.body ilike p.l
  union all select 'movimentacao', m.id, coalesce(nullif(m.note, ''), m.category), to_char(m.day, 'DD/MM/YYYY'), m.offer_id, 4, m.created_at
    from transactions m, p where m.note ilike p.l or m.category ilike p.l
) x where length(trim(q)) >= 2 order by x.rank, x.at desc limit 20
$$;
```

### 8.4 Ações

```sql arquivo=supabase/migrations/20261223000004_actions.sql
-- 0004_actions.sql: ações. Cada uma é uma transação: ou tudo acontece, ou nada muda.
create function fail(msg text, code text, info jsonb default '{}') returns void language plpgsql as $$
begin raise exception '%', msg using errcode = 'P0001', hint = code, detail = info::text; end $$;

create function need_ws() returns uuid language plpgsql stable set search_path = public, pg_temp as $$
declare w uuid := my_ws();
begin if w is null then perform fail('Entre na sua conta.', 'SEM_ACESSO'); end if; return w; end $$;

create function get_offer(p_id uuid) returns offers language plpgsql set search_path = public, pg_temp as $$
declare o offers; w uuid := need_ws();
begin
  select * into o from offers where id = p_id and workspace_id = w for update;
  if not found then perform fail('Oferta não encontrada.', 'NAO_ENCONTRADA'); end if;
  return o;
end $$;

create function add_note(p_ws uuid, p_offer uuid, p_kind note_kind, p_body text, p_override boolean default false) returns void
language sql set search_path = public, pg_temp as
$$ insert into notes(workspace_id, offer_id, kind, body, is_override) values (p_ws, p_offer, p_kind, p_body, p_override) $$;

create function create_idea(p_name text, p_problem text default null) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare w uuid := need_ws(); n int; v uuid;
begin
  update workspaces set next_op = next_op + 1 where id = w returning next_op - 1 into n;
  insert into offers(workspace_id, op_code, name, problem) values (w, 'OP-' || lpad(n::text, 3, '0'), trim(p_name), nullif(trim(p_problem), '')) returning id into v;
  return v;
end $$;

-- Limite de trabalho em andamento do grupo de etapas de destino.
create function check_wip(p_ws uuid, p_offer uuid, p_to offer_stage) returns text
language sql stable set search_path = public, pg_temp as $$
with g as (select case when p_to in ('estruturacao','producao') then array['estruturacao','producao']::offer_stage[]
                       when p_to in ('validacao','otimizacao') then array['validacao','otimizacao']::offer_stage[] else array[p_to] end s),
l as (select case p_to when 'pesquisa' then wip_research when 'selecionada' then wip_selected when 'estruturacao' then wip_build
                       when 'producao' then wip_build when 'pronta' then wip_ready when 'validacao' then wip_prove when 'otimizacao' then wip_prove end m
        from workspaces where id = p_ws),
c as (select count(*) n, string_agg(coalesce(lt_code, op_code), ', ') codes from offers, g
       where workspace_id = p_ws and status = 'ativa' and stage = any(g.s) and id <> p_offer)
select 'Limite de ' || l.m || ' atingido: ' || c.codes from l, c where l.m is not null and c.n >= l.m
$$;

create function default_checklist(p_ws uuid, p_offer uuid) returns void
language sql set search_path = public, pg_temp as $$
insert into checklist_items(workspace_id, offer_id, front, label, essential, position)
select p_ws, p_offer, x.f::check_front, x.l, x.e, row_number() over () from (values
  ('produto','Conteúdo principal completo',true), ('produto','Entregáveis e bônus em arquivo final',true), ('produto','Direitos de imagens e textos conferidos',true), ('produto','Revisão de português',false),
  ('pagina','Promessa, oferta e garantia publicadas',true), ('pagina','Botões levam ao checkout certo',true), ('pagina','Conferida no celular',true), ('pagina','Abre em menos de 3 segundos',false),
  ('criativos','8 criativos prontos',true), ('criativos','Hipótese de cada ângulo anotada',false),
  ('infraestrutura','Checkout com os planos certos',true), ('infraestrutura','Entrega automática funcionando',true), ('infraestrutura','Pixel e rastreio ativos',true), ('infraestrutura','Canal de atendimento e reembolso',true),
  ('revisao','Compra de teste real feita',true), ('revisao','Entrega recebida no e-mail',true), ('revisao','Evento de compra apareceu no rastreio',true)
) as x(f, l, e)
$$;

-- Mover entre etapas. As etapas 7 a 9 só mudam por teste e veredito.
create function move_offer(p_offer uuid, p_to offer_stage, p_reason text default null) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare o offers := get_offer(p_offer); miss text[]; hard text[]; wip text; n int; why text := nullif(trim(p_reason), '');
begin
  if o.status <> 'ativa' then perform fail('Reative a oferta antes de mover.', 'INATIVA'); end if;
  if p_to = o.stage then return jsonb_build_object('stage', o.stage); end if;
  if exists (select 1 from test_rounds where offer_id = o.id and ended_on is null) then
    perform fail('Dê o veredito do teste aberto antes de mover.', 'TESTE_ABERTO'); end if;
  if p_to < o.stage then
    if why is null then perform fail('Voltar de etapa exige um motivo.', 'MOTIVO'); end if;
  else
    if p_to > 'pronta' then perform fail('Esta etapa só muda por teste e veredito.', 'USE_TESTE'); end if;
    if p_to <> (select min(s) from unnest(enum_range(null::offer_stage)) s where s > o.stage) then
      perform fail('Avance uma etapa por vez.', 'UMA_POR_VEZ'); end if;
    select array_agg(item) filter (where not ok), array_agg(item) filter (where not ok and locked) into miss, hard
      from gate(o.id, p_to) where not (p_to = 'estruturacao' and item = 'Código LT gerado' and o.lt_code is not null);
    if hard is not null then perform fail('Falta um item que não aceita exceção.', 'PORTAO_FIXO', jsonb_build_object('faltam', hard)); end if;
    if miss is not null and why is null then perform fail('Ainda faltam itens para avançar.', 'PORTAO', jsonb_build_object('faltam', miss)); end if;
  end if;
  wip := check_wip(o.workspace_id, o.id, p_to);
  if wip is not null and why is null then perform fail(wip, 'LIMITE'); end if;
  if p_to = 'selecionada' and o.lt_code is null then
    update workspaces set next_lt = next_lt + 1 where id = o.workspace_id returning next_lt - 1 into n;
    update offers set lt_code = 'LT-' || lpad(n::text, 3, '0') where id = o.id;
    perform default_checklist(o.workspace_id, o.id);
  end if;
  update offers set stage = p_to where id = o.id;
  if why is not null then
    perform add_note(o.workspace_id, o.id, 'decisao', 'De ' || o.stage || ' para ' || p_to || ': ' || why, p_to > o.stage and (miss is not null or wip is not null));
  end if;
  return (select jsonb_build_object('stage', stage, 'lt_code', lt_code) from offers where id = o.id);
end $$;

create function set_offer_status(p_offer uuid, p_status offer_status, p_reason text default null, p_review_on date default null, p_learning text default null) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare o offers := get_offer(p_offer); wip text;
begin
  if p_status <> 'ativa' and exists (select 1 from test_rounds where offer_id = o.id and ended_on is null) then
    perform fail('Dê o veredito do teste aberto primeiro.', 'TESTE_ABERTO'); end if;
  if coalesce(trim(p_reason), '') = '' and p_status <> 'ativa' then perform fail('Escreva o motivo.', 'MOTIVO'); end if;
  if p_status = 'pausada' and p_review_on is null then perform fail('Escolha a data para rever.', 'DATA'); end if;
  if p_status = 'descartada' and coalesce(trim(p_learning), '') = '' then perform fail('Registre o que você aprendeu.', 'APRENDIZADO'); end if;
  if p_status = 'ativa' then
    wip := check_wip(o.workspace_id, o.id, o.stage);
    if wip is not null and coalesce(trim(p_reason), '') = '' then perform fail(wip, 'LIMITE'); end if;
  end if;
  update offers set status = p_status, review_on = case when p_status = 'pausada' then p_review_on end where id = o.id;
  if coalesce(trim(p_reason), '') <> '' then perform add_note(o.workspace_id, o.id, 'decisao', initcap(p_status::text) || ': ' || trim(p_reason), wip is not null); end if;
  if coalesce(trim(p_learning), '') <> '' then perform add_note(o.workspace_id, o.id, 'aprendizado', trim(p_learning)); end if;
end $$;

-- Abre o teste: congela a regra e reserva o orçamento.
create function open_test(p_offer uuid, p_budget bigint, p_max_cpa bigint, p_variable text default null, p_started_on date default null, p_reason text default null) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare o offers := get_offer(p_offer); free bigint; wip text; v uuid; n int; bad int; why text := nullif(trim(p_reason), '');
begin
  if o.status <> 'ativa' or o.stage not in ('pronta','otimizacao') then perform fail('A oferta precisa estar Pronta ou em Otimização.', 'ETAPA'); end if;
  if o.stage = 'otimizacao' and coalesce(trim(p_variable), '') = '' then perform fail('Diga qual é a única coisa que muda nesta rodada.', 'VARIAVEL'); end if;
  if coalesce(p_started_on, op_today()) > op_today() then perform fail('O teste não pode começar no futuro.', 'DATA'); end if;
  free := (cash_position() ->> 'available_tests')::bigint;
  if p_budget > free then perform fail('O orçamento não cabe no disponível para testes.', 'SEM_CAIXA', jsonb_build_object('disponivel', free)); end if;
  wip := check_wip(o.workspace_id, o.id, 'validacao');
  if wip is not null and why is null then perform fail(wip, 'LIMITE'); end if;
  select count(*) into bad from (select recovery from round_status where workspace_id = o.workspace_id and ended_on is not null order by ended_on desc, number desc limit 2) z where coalesce(recovery, 0) < 0.5;
  if bad = 2 and why is null then perform fail('Os dois últimos testes recuperaram menos de 50%. Gere caixa antes, ou justifique.', 'FREIO'); end if;
  select coalesce(max(number), 0) + 1 into n from test_rounds where offer_id = o.id;
  insert into test_rounds(workspace_id, offer_id, number, budget_cents, max_cpa_cents, variable, started_on, rule)
  values (o.workspace_id, o.id, n, p_budget, p_max_cpa, nullif(trim(p_variable), ''), coalesce(p_started_on, op_today()),
    jsonb_build_object('min_vendas', 25, 'min_dias', 7, 'cpa_alvo', 0.7, 'zero_venda_multiplo', 3, 'descartar_abaixo', 0.5)) returning id into v;
  update offers set stage = case when stage = 'pronta' then 'validacao'::offer_stage else stage end, max_cpa_cents = p_max_cpa,
    launched_on = coalesce(launched_on, coalesce(p_started_on, op_today())) where id = o.id;
  if why is not null then perform add_note(o.workspace_id, o.id, 'decisao', 'Teste aberto com exceção: ' || why, true); end if;
  return v;
end $$;

-- Teste que já se pagou continua com o dinheiro das próprias vendas.
create function continue_test(p_round uuid) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare w uuid := need_ws(); s text;
begin
  select suggestion into s from round_status where id = p_round and workspace_id = w and ended_on is null;
  if s is distinct from 'continuar' then perform fail('Só continua o teste que já recuperou 100% do gasto.', 'NAO_RECUPEROU'); end if;
  update test_rounds set self_funded = true where id = p_round;
end $$;

create function close_test(p_round uuid, p_verdict verdict, p_learning text, p_justification text default null, p_review_on date default null) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare w uuid := need_ws(); r round_status; same boolean;
begin
  select * into r from round_status where id = p_round and workspace_id = w and ended_on is null;
  if not found then perform fail('Teste não encontrado ou já encerrado.', 'NAO_ENCONTRADA'); end if;
  if coalesce(trim(p_learning), '') = '' then perform fail('Todo veredito precisa de um aprendizado.', 'APRENDIZADO'); end if;
  same := case r.suggestion when 'parar' then p_verdict in ('descartar','pausar') when 'descartar' then p_verdict in ('descartar','pausar')
                            else p_verdict::text = r.suggestion end;
  if not same and coalesce(trim(p_justification), '') = '' then
    perform fail('Sua decisão é diferente da regra. Explique por quê.', 'JUSTIFIQUE', jsonb_build_object('sugestao', r.suggestion)); end if;
  if p_verdict = 'pausar' and p_review_on is null then perform fail('Escolha a data para rever.', 'DATA'); end if;
  update test_rounds set ended_on = op_today(), verdict = p_verdict, suggested = r.suggestion, justification = nullif(trim(p_justification), '') where id = p_round;
  update offers set
    stage = case p_verdict when 'validar' then 'validada'::offer_stage when 'otimizar' then 'otimizacao'::offer_stage else stage end,
    status = case p_verdict when 'pausar' then 'pausada'::offer_status when 'descartar' then 'descartada'::offer_status else status end,
    mode = case when p_verdict = 'validar' then 'manutencao'::offer_mode else mode end,
    review_on = case when p_verdict = 'pausar' then p_review_on end
  where id = r.offer_id;
  perform add_note(w, r.offer_id, 'aprendizado', trim(p_learning));
  if not same then perform add_note(w, r.offer_id, 'decisao', 'Veredito ' || p_verdict || ' contra a sugestão ' || r.suggestion || ': ' || trim(p_justification), true); end if;
end $$;

-- Números do dia de várias ofertas em uma chamada.
create function save_metrics(p_day date, p_rows jsonb, p_reason text default null) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare w uuid := need_ws(); x jsonb;
begin
  if p_day > op_today() then perform fail('Esse dia ainda não aconteceu.', 'DATA'); end if;
  for x in select * from jsonb_array_elements(p_rows) loop
    if p_day < op_today() - 7 and coalesce(trim(p_reason), '') = ''
       and exists (select 1 from daily_metrics where offer_id = (x->>'offer_id')::uuid and day = p_day and workspace_id = w) then
      perform fail('Corrigir números com mais de 7 dias exige motivo.', 'MOTIVO'); end if;
    insert into daily_metrics(workspace_id, offer_id, day, orders, gross_cents, fees_cents, refunds_cents, media_cents)
    values (w, (x->>'offer_id')::uuid, p_day, coalesce((x->>'orders')::int, 0), coalesce((x->>'gross_cents')::bigint, 0),
            coalesce((x->>'fees_cents')::bigint, 0), coalesce((x->>'refunds_cents')::bigint, 0), coalesce((x->>'media_cents')::bigint, 0))
    on conflict (offer_id, day) do update set orders = excluded.orders, gross_cents = excluded.gross_cents, fees_cents = excluded.fees_cents,
      refunds_cents = excluded.refunds_cents, media_cents = excluded.media_cents;
    if p_reason is not null then perform add_note(w, (x->>'offer_id')::uuid, 'alteracao', 'Números de ' || to_char(p_day, 'DD/MM/YYYY') || ' corrigidos: ' || trim(p_reason)); end if;
  end loop;
end $$;

create function add_transaction(p_kind tx_kind, p_amount bigint, p_day date, p_category text default 'geral', p_offer uuid default null,
  p_note text default null, p_status tx_status default 'confirmada', p_fee bigint default 0, p_account uuid default null) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare w uuid := need_ws(); v uuid; acc uuid;
begin
  if p_status = 'estornada' then perform fail('Um lançamento não nasce estornado.', 'STATUS'); end if;
  if p_status = 'confirmada' and p_day > op_today() then perform fail('Data futura só como prevista.', 'DATA'); end if;
  select id into acc from accounts where workspace_id = w and kind = 'banco' and (p_account is null or id = p_account) order by name limit 1;
  if acc is null then perform fail('Conta bancária não encontrada.', 'CONTA'); end if;
  insert into transactions(workspace_id, account_id, kind, amount_cents, fee_cents, day, category, offer_id, note, status)
  values (w, acc, p_kind, p_amount, p_fee, p_day, p_category, p_offer, p_note, p_status) returning id into v;
  return v;
end $$;

create function set_transaction_status(p_id uuid, p_status tx_status, p_day date default null) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare w uuid := need_ws();
begin
  update transactions set status = p_status, day = coalesce(p_day, day) where id = p_id and workspace_id = w
    and ((status = 'prevista' and p_status in ('confirmada','estornada')) or (status = 'confirmada' and p_status = 'estornada'))
    and (p_status <> 'confirmada' or coalesce(p_day, day) <= op_today());
  if not found then perform fail('Mudança de situação não permitida.', 'STATUS'); end if;
end $$;

-- Conferência semanal com o banco. A diferença vira ajuste identificado.
create function reconcile(p_account uuid, p_real bigint) returns bigint
language plpgsql security definer set search_path = public, pg_temp as $$
declare w uuid := need_ws(); calc bigint; diff bigint;
begin
  select a.initial_cents + coalesce((select sum(signed_cents) from transactions t where t.account_id = a.id and t.status = 'confirmada'), 0)
    into calc from accounts a where a.id = p_account and a.workspace_id = w and a.kind = 'banco';
  if calc is null then perform fail('Conta não encontrada.', 'CONTA'); end if;
  diff := p_real - calc;
  if diff <> 0 then perform add_transaction(case when diff > 0 then 'ajuste_entrada' else 'ajuste_saida' end::tx_kind, abs(diff), op_today(), 'ajuste', null, 'Conferência com o banco', 'confirmada', 0, p_account); end if;
  return diff;
end $$;

create function set_reserve(p_amount bigint, p_reason text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare w uuid := need_ws(); old bigint;
begin
  if coalesce(trim(p_reason), '') = '' then perform fail('Mexer na reserva exige motivo.', 'MOTIVO'); end if;
  select reserve_cents into old from workspaces where id = w for update;
  update workspaces set reserve_cents = p_amount where id = w;
  perform add_note(w, null, 'decisao', 'Reserva de R$ ' || trim(to_char(old / 100.0, 'FM999999990.00')) || ' para R$ ' || trim(to_char(p_amount / 100.0, 'FM999999990.00')) || ': ' || trim(p_reason), p_amount < old);
end $$;

-- Corrige o saldo inicial enquanto não houver movimentação confirmada na conta.
create function set_initial_balance(p_account uuid, p_amount bigint) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare w uuid := need_ws();
begin
  if exists (select 1 from transactions where account_id = p_account and status = 'confirmada') then
    perform fail('Já há movimentações. Use a conferência de saldo.', 'USE_CONFERENCIA'); end if;
  update accounts set initial_cents = p_amount where id = p_account and workspace_id = w;
  if not found then perform fail('Conta não encontrada.', 'CONTA'); end if;
end $$;

create function finish_task(p_id uuid, p_proof text default null, p_moved moved_kind default null) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare w uuid := need_ws(); k tasks;
begin
  select * into k from tasks where id = p_id and workspace_id = w for update;
  if not found then perform fail('Tarefa não encontrada.', 'NAO_ENCONTRADA'); end if;
  if k.kind = 'entrega' and (coalesce(trim(p_proof), '') = '' or p_moved is null) then
    perform fail('Entrega precisa de prova e de dizer o que ela moveu.', 'PROVA'); end if;
  update tasks set status = 'concluida', proof = nullif(trim(p_proof), ''), moved = p_moved, completed_at = now(), completed_on = op_today() where id = p_id;
end $$;

create function set_task_status(p_id uuid, p_status task_status) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare w uuid := need_ws();
begin
  if p_status = 'concluida' then perform fail('Use a ação de concluir.', 'USE_CONCLUIR'); end if;
  update tasks set status = p_status, completed_at = null, completed_on = null where id = p_id and workspace_id = w;
  if not found then perform fail('Tarefa não encontrada.', 'NAO_ENCONTRADA'); end if;
end $$;

-- p_to nulo devolve para a semana, sem dia.
create function plan_task(p_id uuid, p_to date default null) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare w uuid := need_ws(); k tasks; later boolean;
begin
  select * into k from tasks where id = p_id and workspace_id = w for update;
  if not found then perform fail('Tarefa não encontrada.', 'NAO_ENCONTRADA'); end if;
  later := k.planned_for <= op_today() and p_to > k.planned_for;
  if later and k.kind = 'entrega' and k.postponed >= 2 then
    perform fail('Terceiro adiamento. Divida, devolva para a semana ou cancele.', 'ADIAMENTOS'); end if;
  update tasks set planned_for = p_to, is_main = false, postponed = postponed + coalesce(later, false)::int where id = p_id;
end $$;

-- Abre o dia: cria as rotinas uma única vez e devolve a tela inteira. Pode ser chamada quantas vezes quiser.
create function open_day() returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare w uuid := need_ws(); d date := op_today(); mon date := date_trunc('week', op_today())::date;
begin
  insert into tasks(workspace_id, routine_id, kind, title, planned_for)
  select w, r.id, 'rotina', r.title, d from routines r where r.workspace_id = w and r.active and extract(isodow from d)::smallint = any(r.weekdays)
  on conflict (routine_id, planned_for) do nothing;
  update tasks set status = 'cancelada' where workspace_id = w and kind = 'rotina' and planned_for < d and status in ('a_fazer','fazendo','bloqueada');
  if extract(isodow from d) = 7 then
    insert into reviews(workspace_id, kind, starts_on, ends_on) values (w, 'semanal', mon, mon + 6) on conflict do nothing;
  end if;
  return get_today();
end $$;

create function close_day(p_done text, p_difficulty text, p_next text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare w uuid := need_ws(); d date := op_today();
begin
  if exists (select 1 from tasks where workspace_id = w and kind = 'entrega' and planned_for <= d and status in ('a_fazer','fazendo','bloqueada')) then
    perform fail('Decida o destino das entregas que não saíram.', 'ENTREGAS_ABERTAS'); end if;
  insert into reviews(workspace_id, kind, starts_on, ends_on, answers, snapshot, completed_at)
  values (w, 'diaria', d, d, jsonb_build_object('saiu', p_done, 'dificuldade', p_difficulty, 'proxima', p_next),
    jsonb_build_object('entregas', (select count(*) from tasks where workspace_id = w and kind = 'entrega' and completed_on = d)), now());
exception when unique_violation then perform fail('O dia já foi fechado.', 'JA_FECHADO');
end $$;

-- Números da semana. A mesma função serve a prévia e o congelamento.
create function week_numbers(p_monday date) returns jsonb
language sql stable set search_path = public, pg_temp as $$
with d as (select * from tasks where kind = 'entrega' and status = 'concluida' and completed_on between p_monday and p_monday + 6),
tz as (select timezone z from workspaces where id = (select my_ws()))
select jsonb_build_object('result', result_between(p_monday, p_monday + 6), 'cash', cash_position(),
  'previous_cash', (select r.snapshot->'cash' from reviews r where r.kind = 'semanal' and r.completed_at is not null and r.starts_on < p_monday order by r.starts_on desc limit 1),
  'valid_days', valid_days(p_monday, p_monday + 6),
  'deliveries', (select count(*) from d), 'moved', (select count(*) from d where moved <> 'nada'), 'system', (select count(*) from d where is_system),
  'produced', coalesce((select jsonb_agg(jsonb_build_object('title', title, 'proof', proof, 'moved', moved) order by completed_at) from d), '[]'),
  'stages', coalesce((select jsonb_agg(jsonb_build_object('code', coalesce(o.lt_code, o.op_code), 'name', o.name, 'change', l.changes->'stage') order by l.at)
     from activity_log l join offers o on o.id = l.entity_id, tz where l.entity = 'offers' and l.changes ? 'stage' and (l.at at time zone tz.z)::date between p_monday and p_monday + 6), '[]'),
  'verdicts', coalesce((select jsonb_agg(jsonb_build_object('code', o.lt_code, 'verdict', r.verdict, 'suggested', r.suggested, 'recovery', r.recovery) order by r.ended_on)
     from round_status r join offers o on o.id = r.offer_id where r.ended_on between p_monday and p_monday + 6), '[]'),
  'overrides', coalesce((select jsonb_agg(body order by created_at) from notes where is_override and day between p_monday and p_monday + 6), '[]'))
$$;

create function complete_week(p_monday date, p_error text, p_improve text, p_stop text, p_priorities text[]) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare w uuid := need_ws();
begin
  if extract(isodow from p_monday) <> 1 then perform fail('A semana começa na segunda.', 'DATA'); end if;
  if coalesce(array_length(p_priorities, 1), 0) not between 1 and 3 then perform fail('Escolha de 1 a 3 prioridades.', 'PRIORIDADES'); end if;
  insert into reviews(workspace_id, kind, starts_on, ends_on) values (w, 'semanal', p_monday, p_monday + 6) on conflict do nothing;
  update reviews set snapshot = week_numbers(p_monday), completed_at = now(),
    answers = jsonb_build_object('erro', p_error, 'melhorar', p_improve, 'parar', p_stop, 'prioridades', to_jsonb(p_priorities))
  where workspace_id = w and kind = 'semanal' and starts_on = p_monday;
end $$;
```

### 8.5 Primeiro acesso, exportação e permissões

```sql arquivo=supabase/migrations/20261223000005_data.sql
-- 0005_data.sql: primeiro acesso, exportação, importação e permissões das funções.

-- Cria o workspace do único dono. Uma segunda pessoa nunca consegue criar outro.
create function bootstrap() returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare w uuid; o uuid;
begin
  if auth.uid() is null then perform fail('Entre na sua conta.', 'SEM_ACESSO'); end if;
  perform pg_advisory_xact_lock(4242);
  select id into w from workspaces where owner_id = auth.uid();
  if w is not null then return w; end if;
  if exists (select 1 from workspaces) then perform fail('Este sistema já tem dono.', 'SEM_ACESSO'); end if;
  insert into workspaces(owner_id, reserve_cents, test_pool_cents, test_pool_since)
    values (auth.uid(), 36000, 75000, (now() at time zone 'America/Bahia')::date) returning id into w;
  insert into accounts(workspace_id, kind, name, initial_cents) values
    (w, 'banco', 'Conta da operação', 120000), (w, 'plataforma', 'Hero Gateway', 0), (w, 'anuncios', 'Meta Ads', 0);

  -- LT-001: já produzida. Entra em Pronta; o teste é aberto por você, com orçamento e regra.
  o := create_idea('Faça em Drywall', 'Quer divisória, painel ou forro em casa sem pagar profissional, mas nunca usou ferramenta de obra.');
  update offers set lt_code = 'LT-001', stage = 'pronta', priority = 1, legal_ok = true, feasible_ok = true, guarantee_days = 7,
    audience = 'Quem quer fazer em casa e nunca usou ferramenta de obra', est_price_cents = 1490,
    promise = 'Aprender a instalar drywall em casa, da compra do material à parede pronta para pintar',
    mechanism = 'Manual ilustrado com painel de treino antes da parede real',
    next_action = 'Conferir compra de teste e abrir o teste', next_action_due = op_today() where id = o;
  update workspaces set next_lt = 2 where id = w;
  perform default_checklist(w, o);
  update checklist_items set done_at = now(), proof = 'Informado na criação do sistema' where offer_id = o
    and (front in ('criativos') or label in ('Conteúdo principal completo','Entregáveis e bônus em arquivo final','Promessa, oferta e garantia publicadas','Botões levam ao checkout certo','Checkout com os planos certos','Pixel e rastreio ativos'));
  insert into offer_items(workspace_id, offer_id, kind, name, price_cents, checkout_url, description, position) values
    (w, o, 'plano', 'Essencial', 1490, 'https://herogateway.com/c/SEXFVV6D/MX8SXWFG', 'Manual completo e 100 projetos', 1),
    (w, o, 'plano', 'Completo', 2990, 'https://herogateway.com/c/ZXAM6RJY/DZSHQ2WL', 'Manual, 300 projetos, lista de loja e fichas de obra', 2),
    (w, o, 'entregavel', 'Manual ilustrado em PDF', null, null, null, 3),
    (w, o, 'bonus', 'Lista de loja', null, null, 'Só no Completo', 4), (w, o, 'bonus', 'Fichas de obra', null, null, 'Só no Completo', 5);
  insert into assets(workspace_id, offer_id, kind, title, url) values (w, o, 'pagina', 'Página de vendas', 'https://make-drywall.vercel.app/');

  -- Oportunidades, sem código LT e sem resultado inventado.
  o := create_idea('Papelão Gigante', null);
  insert into assets(workspace_id, offer_id, kind, title, url) values (w, o, 'pagina', 'Página de vendas', 'https://papelao-criativo.vercel.app/');
  o := create_idea('Moldes de fantasias de heróis originais', null);
  update offers set legal_notes = 'Só personagens próprios. Personagens de terceiros exigem licença.' where id = o;
  perform create_idea(n, null) from unnest(array['Bichos que Mexem','Letra de Adulto','Projetos em porcelanato','Ajuste Certo','CNH: Teórica em 30 Dias','Junk Journal Brasileiro','Caixa Certa de Abelha']) n;

  insert into routines(workspace_id, title, weekdays) values (w, 'Registrar os números de ontem', '{1,2,3,4,5,6,7}'), (w, 'Responder clientes e reembolsos', '{1,2,3,4,5,6}'), (w, 'Exportar os dados', '{7}');
  insert into goals(workspace_id, title, metric, target_value, unit, starts_on, due_on, criterion) values
    (w, 'Vereditos com aprendizado', 'vereditos', 3, '', '2026-12-28', '2027-02-25', '3 testes encerrados com aprendizado'),
    (w, 'Primeira oferta validada', 'ofertas_validadas', 1, '', '2026-12-28', '2027-02-25', '25 vendas, 7 dias e CPA de até 70% do máximo'),
    (w, 'Dias válidos', 'dias_validos', 40, 'dias', '2026-12-28', '2027-02-25', 'Entrega com prova e dia fechado');
  insert into goals(workspace_id, kind, title, starts_on, due_on, criterion) values
    (w, 'marco', 'Conta de pagamento e hospedagem regularizadas', '2026-12-28', '2027-01-03', 'Titular confirmado e plano de hospedagem que aceite uso comercial');
  return w;
end $$;

create function export_all() returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare w uuid := need_ws(); out jsonb := '{}'; t text; x jsonb;
begin
  foreach t in array array['offers','offer_items','checklist_items','assets','test_rounds','daily_metrics','accounts','transactions','goals','routines','tasks','notes','reviews','activity_log'] loop
    execute format('select coalesce(jsonb_agg(to_jsonb(x)), ''[]'') from %I x where workspace_id = $1', t) into x using w;
    out := out || jsonb_build_object(t, x);
  end loop;
  update workspaces set last_export_at = now() where id = w;
  return jsonb_build_object('version', 1, 'exported_at', now(), 'workspace', (select to_jsonb(z) - 'owner_id' from workspaces z where id = w), 'data', out);
end $$;

-- Restaura um arquivo exportado em um projeto vazio. Mantém os identificadores.
create function import_all(p jsonb) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare w uuid; t text; cols text; sets text;
begin
  if auth.uid() is null then perform fail('Entre na sua conta.', 'SEM_ACESSO'); end if;
  perform pg_advisory_xact_lock(4242);
  if exists (select 1 from workspaces) then perform fail('A importação só funciona em um projeto vazio.', 'NAO_VAZIO'); end if;
  if (p->>'version')::int is distinct from 1 then perform fail('Arquivo de versão desconhecida.', 'VERSAO'); end if;
  insert into workspaces(owner_id) values (auth.uid()) returning id into w;
  select string_agg(format('%I = r.%I', column_name, column_name), ', ') into sets from information_schema.columns
    where table_schema = 'public' and table_name = 'workspaces' and column_name not in ('id','owner_id');
  execute format('update workspaces x set %s from jsonb_populate_record(null::workspaces, $1) r where x.id = $2', sets) using p->'workspace', w;
  alter table tasks disable trigger tasks_limit;
  alter table daily_metrics disable trigger metrics_tax;
  foreach t in array array['offers','offer_items','checklist_items','assets','test_rounds','daily_metrics','accounts','transactions','goals','routines','tasks','notes','reviews','activity_log'] loop
    select string_agg(quote_ident(column_name), ', ' order by ordinal_position) into cols from information_schema.columns
      where table_schema = 'public' and table_name = t and is_generated = 'NEVER' and column_name <> 'workspace_id' and not (t = 'activity_log' and column_name = 'id');
    if t = 'activity_log' then delete from activity_log where workspace_id = w; end if;   -- remove o rastro da própria importação
    execute format('insert into %I (workspace_id, %s) select $1, %s from jsonb_populate_recordset(null::%I, $2)', t, cols, cols, t) using w, p->'data'->t;
  end loop;
  alter table tasks enable trigger tasks_limit;
  alter table daily_metrics enable trigger metrics_tax;
end $$;

-- Só quem está logado executa, e só as funções de uso direto.
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function my_ws(), op_today(), cash_position(), result_between(date, date), valid_days(date, date), gate(uuid, offer_stage), alerts(), get_today(),
  search_all(text), week_numbers(date), create_idea(text, text), move_offer(uuid, offer_stage, text), set_offer_status(uuid, offer_status, text, date, text),
  open_test(uuid, bigint, bigint, text, date, text), continue_test(uuid), close_test(uuid, verdict, text, text, date), save_metrics(date, jsonb, text),
  add_transaction(tx_kind, bigint, date, text, uuid, text, tx_status, bigint, uuid), set_transaction_status(uuid, tx_status, date), reconcile(uuid, bigint),
  set_reserve(bigint, text), set_initial_balance(uuid, bigint), finish_task(uuid, text, moved_kind), set_task_status(uuid, task_status), plan_task(uuid, date),
  open_day(), close_day(text, text, text), complete_week(date, text, text, text, text[]), bootstrap(), export_all(), import_all(jsonb) to authenticated;
revoke all on round_status, goal_progress from anon, authenticated;
grant select on round_status, goal_progress to authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
```

### 8.6 Verificações

As 42 regras rodam como usuário logado, com a segurança por linha ligada.

```sql arquivo=supabase/tests/rules.sql
-- supabase/tests/rules.sql: roda como usuário logado. Qualquer regra quebrada interrompe com erro.
create temp table ctx(k text primary key, v text);
grant all on ctx to authenticated;
create function pg_temp.ck(name text, ok boolean) returns void language plpgsql as $$
begin if ok is not true then raise exception 'FALHOU: %', name; end if; raise notice 'ok: %', name; end $$;
-- Confere que um comando é recusado com o código esperado.
create function pg_temp.refuse(name text, cmd text, code text) returns void language plpgsql as $$
declare h text;
begin
  begin execute cmd; exception when others then get stacked diagnostics h = pg_exception_hint; if h = '' then h := sqlstate; end if; end;
  if h is distinct from code then raise exception 'FALHOU: % (veio %)', name, h; end if; raise notice 'ok: %', name;
end $$;

set role authenticated;
select set_config('request.uid', '00000000-0000-0000-0000-000000000001', false);
select bootstrap();
insert into ctx select 'o', id::text from offers where lt_code = 'LT-001';
select pg_temp.ck('estado inicial', (select (p->>'bank')::int = 120000 and (p->>'available')::int = 84000 and (p->>'available_tests')::int = 75000 from cash_position() p));
select pg_temp.ck('sem dados é nulo, não zero', get_today()->'contribution_7d' = 'null'::jsonb and not (result_between(op_today() - 30, op_today())->>'has_data')::boolean);
select pg_temp.ck('oportunidades sem código LT', (select count(*) = 9 from offers where lt_code is null));

-- Teste e caixa
select pg_temp.refuse('orçamento acima do caixa', format('select open_test(%L, 90000, 2074)', v), 'SEM_CAIXA') from ctx where k = 'o';
insert into ctx select 'r', open_test(v::uuid, 25000, 2074, null, op_today() - 6)::text from ctx where k = 'o';
select pg_temp.ck('teste reserva 250 e não mexe no banco', (select (p->>'bank')::int = 120000 and (p->>'available')::int = 59000 and (p->>'committed_tests')::int = 25000 from cash_position() p));
select pg_temp.refuse('regra congelada', 'update test_rounds set budget_cents = 1', '42501');
select save_metrics(op_today() - 1, jsonb_build_array(jsonb_build_object('offer_id', v, 'orders', 0, 'media_cents', 10000))) from ctx where k = 'o';
select pg_temp.ck('100 de mídia viram 112,15', (select ad_cost_cents = 11215 from daily_metrics));
select pg_temp.ck('gastar o que já estava reservado não muda o disponível', (select (p->>'available')::int = 59000 and (p->>'committed_ads')::int = 11215 from cash_position() p));
select pg_temp.ck('3x CPA sem venda sugere parar', (select suggestion = 'parar' from round_status));
select save_metrics(op_today() - 1, jsonb_build_array(jsonb_build_object('offer_id', v, 'orders', 26, 'gross_cents', 58240, 'fees_cents', 2574, 'media_cents', 30000))) from ctx where k = 'o';
select pg_temp.ck('venda não aumenta o banco', (select (p->>'bank')::int = 120000 and (p->>'receivable')::int = 55666 from cash_position() p));
select pg_temp.ck('25 vendas, 7 dias e CPA bom sugerem validar', (select suggestion = 'validar' and cpa_cents = 1294 from round_status));
select add_transaction('pagamento_anuncio', 33645, op_today(), 'anuncios');
select pg_temp.ck('pagar o anúncio não muda o disponível', (select (p->>'bank')::int = 86355 and (p->>'available')::int = 50355 and (p->>'committed_ads')::int = 0 from cash_position() p));
select add_transaction('saque_plataforma', 50000, op_today(), 'saque', null, null, 'confirmada', 100);
select pg_temp.ck('saque aumenta o banco e baixa o a receber', (select (p->>'bank')::int = 136355 and (p->>'receivable')::int = 5566 from cash_position() p));
select add_transaction('despesa', 4000, op_today() - 1, 'ferramentas');
select pg_temp.ck('contribuição menos gerais = operacional', (select (r->>'contribution')::int = 22021 and (r->>'operating')::int = 18021 from result_between(op_today() - 7, op_today()) r));
select add_transaction('retirada', 1000, op_today(), 'pessoal');
select pg_temp.ck('retirada não é despesa', (select (r->>'operating')::int = 18021 from result_between(op_today() - 7, op_today()) r));
select pg_temp.ck('conferência gera ajuste', (select reconcile(id, 131000) = -355 from accounts where kind = 'banco'));
select pg_temp.refuse('números futuros', format('select save_metrics(op_today() + 1, ''[{"offer_id":"%s"}]'')', v), 'DATA') from ctx where k = 'o';

-- Veredito
select pg_temp.refuse('veredito sem aprendizado', format('select close_test(%L, ''validar'', '''')', v), 'APRENDIZADO') from ctx where k = 'r';
select pg_temp.refuse('contrariar a regra exige justificar', format('select close_test(%L, ''descartar'', ''x'')', v), 'JUSTIFIQUE') from ctx where k = 'r';
select close_test(v::uuid, 'validar', 'O painel de treino vende mais que o preço.') from ctx where k = 'r';
select pg_temp.ck('oferta validada', (select stage = 'validada' and mode = 'manutencao' from offers where lt_code = 'LT-001'));

-- Portões, limites e filtro jurídico
insert into ctx select 'b', id::text from offers where name = 'Bichos que Mexem';
select pg_temp.refuse('portão mostra o que falta', format('select move_offer(%L, ''pesquisa'')', v), 'PORTAO') from ctx where k = 'b';
update offers set audience = 'Pais', problem = 'Criança só no celular', feasible_ok = true, est_price_cents = 990, s_demand = 3, s_pain = 3, s_ticket = 4, s_ease = 3, s_diff = 3 where name = 'Bichos que Mexem';
select move_offer(v::uuid, 'pesquisa') from ctx where k = 'b';
insert into assets(offer_id, kind, title, url, price_cents) select v::uuid, x.k::asset_kind, 't', 'https://exemplo.com', 990 from ctx, (values ('evidencia'), ('evidencia'), ('evidencia'), ('concorrente'), ('concorrente')) x(k) where ctx.k = 'b';
select pg_temp.refuse('filtro jurídico não aceita exceção', format('select move_offer(%L, ''selecionada'', ''quero assim mesmo'')', v), 'PORTAO_FIXO') from ctx where k = 'b';
update offers set legal_ok = true where name = 'Bichos que Mexem';
select move_offer(v::uuid, 'selecionada') from ctx where k = 'b';
select pg_temp.ck('aprovar gera LT-002 e mantém a pesquisa', (select o.lt_code = 'LT-002' and o.score = 80 and (select count(*) from assets a where a.offer_id = o.id) = 5 and (select count(*) from checklist_items c where c.offer_id = o.id) = 17 from offers o where name = 'Bichos que Mexem'));
select move_offer(v::uuid, 'estruturacao') from ctx where k = 'b';
select pg_temp.refuse('não pula etapa', format('select move_offer(%L, ''pronta'')', v), 'UMA_POR_VEZ') from ctx where k = 'b';
update offers set legal_ok = true, est_price_cents = 990, audience = 'x', problem = 'x' where name = 'Letra de Adulto';
select move_offer(id, 'pesquisa') from offers where name = 'Letra de Adulto';
select move_offer(id, 'selecionada', 'teste de exceção') from offers where name = 'Letra de Adulto';
select pg_temp.refuse('segunda oferta em construção é barrada', format('select move_offer(%L, ''estruturacao'')', id), 'LIMITE') from offers where name = 'Letra de Adulto';
select move_offer(id, 'estruturacao', 'caso especial') from offers where name = 'Letra de Adulto';
select pg_temp.ck('exceções ficam registradas', (select count(*) = 2 from notes where is_override));
select pg_temp.refuse('descartar exige aprendizado', format('select set_offer_status(%L, ''descartada'', ''motivo'')', id), 'APRENDIZADO') from offers where name = 'Letra de Adulto';
select pg_temp.refuse('etapa não muda por fora', 'update offers set stage = ''validada''', '42501');
select pg_temp.refuse('link com senha é recusado', format('insert into assets(offer_id, title, url) values (%L, ''x'', ''https://a.com/?token=1&senha=2'')', v), 'SEGREDO') from ctx where k = 'b';

-- Execução
insert into tasks(kind, title, planned_for, is_main) values ('entrega', 'A', op_today(), true), ('entrega', 'B', op_today(), false), ('entrega', 'C', op_today(), false);
select pg_temp.refuse('quarta entrega', 'insert into tasks(kind, title, planned_for) values (''entrega'', ''D'', op_today())', 'LIMITE_ENTREGAS');
select pg_temp.refuse('entrega sem prova', format('select finish_task(%L)', id), 'PROVA') from tasks where title = 'A';
select finish_task(id, 'https://exemplo.com', 'etapa') from tasks where title = 'A';
select pg_temp.refuse('fechar com entrega aberta', 'select close_day(''a'',''b'',''c'')', 'ENTREGAS_ABERTAS');
select plan_task(id, op_today() + 1) from tasks where title = 'B';
select set_task_status(id, 'cancelada') from tasks where title = 'C';
select open_day(); select open_day();
select pg_temp.ck('rotinas não duplicam', (select count(*) = count(distinct routine_id) and count(*) > 0 from tasks where kind = 'rotina'));
select close_day('A saiu', 'nenhuma', 'seguir');
select pg_temp.ck('dia válido', valid_days(op_today(), op_today()) = 1 and (get_today()->>'closed')::boolean);
select complete_week(date_trunc('week', op_today())::date, 'e', 'm', 'p', array['um', 'dois']);
select pg_temp.ck('semana congela números', (select (snapshot->>'deliveries')::int = 1 and jsonb_array_length(snapshot->'verdicts') = 1 and jsonb_array_length(snapshot->'stages') >= 5 from reviews where kind = 'semanal'));
select pg_temp.refuse('revisão não muda', format('select complete_week(%L, ''e'', ''m'', ''p'', array[''x''])', date_trunc('week', op_today())::date), 'REVISAO_CONGELADA');
select pg_temp.ck('busca por código e por palavra', (select title = 'Faça em Drywall' from search_all('lt-001') limit 1) and exists (select 1 from search_all('treinos') where type = 'nota'));
select pg_temp.ck('alertas respondem', (select count(*) > 0 from alerts()) and (select count(*) = 3 from goal_progress where kind = 'meta'));

-- Segurança
insert into ctx select 'x', export_all()::text;
select set_config('request.uid', '00000000-0000-0000-0000-000000000002', false);
select pg_temp.ck('outro usuário não vê nada', (select count(*) = 0 from offers) and (select count(*) = 0 from daily_metrics) and (select count(*) = 0 from round_status));
select pg_temp.refuse('outro usuário não cria conta', 'select bootstrap()', 'SEM_ACESSO');
set role anon;
select set_config('request.uid', '', false);
select pg_temp.refuse('visitante não lê', 'select * from public.offers', '42501');
select pg_temp.refuse('visitante não executa', 'select public.get_today()', '42501');
reset role;
```

```js arquivo=scripts/testar-banco.mjs
// Testa as migrações e as regras em um Postgres dentro do Node. Não toca na conta real.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
const db = new PGlite();
await db.exec(`
  create role anon; create role authenticated;
  create schema auth; create table auth.users(id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
  insert into auth.users values ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');`);
for (const f of readdirSync('supabase/migrations').sort()) await db.exec(readFileSync(`supabase/migrations/${f}`, 'utf8'));
let ok = 0;
try {
  await db.exec(readFileSync('supabase/tests/rules.sql', 'utf8'), { onNotice: (n) => { if (n.message?.startsWith('ok:')) ok++; } });
} catch (e) { console.error(e.message); process.exit(1); }
console.log(`${ok} regras ok`);
process.exit(ok === 42 ? 0 : 1);
```

## 9. Direção visual: caderno de trabalho

Estude todas as telas em `design/referencias` antes de escrever CSS. São do Libellus, um projeto de papel e caneta.
Este sistema deve parecer da mesma família: folha creme, tinta azul, traço fino, letra de mão, muito espaço vazio.
Ele não é uma rede social. Aproveite a linguagem visual, não as telas nem os textos.

### 9.1 O que cada referência ensina

| Arquivo | Leve daqui |
| --- | --- |
| `05-explorar.png` | Lista em linhas largas, furos de fichário, botão à direita, folha pautada ao fundo |
| `10-notificacoes.png` | Linha destacada em amarelo claro para o que pede atenção |
| `13-admin.png` | Folha quadriculada para números, caixas de borda fina, tabela sem fundo, botões de contorno |
| `03-feed-novas.png` | Barra lateral, título da página, abas com sublinhado de tinta |
| `15-escrever-previa.png` | Um botão principal cheio e dois secundários de contorno |
| `01-entrar.png` | Tela de acesso: tudo centrado, 384 px de largura, nada mais |
| `12-configuracoes.png` | Página simples, texto curto, controle simples e modo legível |
| `07-comunidade.png` | Cabeçalho com nome, descrição e contagem em letra menor |

### 9.2 Cores

Valores medidos nas próprias telas. Não invente tons e não use cor fora desta lista.

```css
:root {
  --paper: #fdfcf7;        /* fundo da página */
  --paper-side: #faf8f2;   /* barra lateral */
  --paper-mark: #faf9e8;   /* linha destacada */
  --note: #f2e9a8;         /* post-it: só para o alerta principal */
  --line: #ddd8c8;         /* bordas */
  --rule: #cfd8e8;         /* pauta e quadriculado */
  --margin: #e3b5b5;       /* margem vermelha do caderno */
  --ink: #2a3f6b;          /* texto principal, ação, item ativo */
  --pencil: #6b6a62;       /* texto secundário */
  --red: #b5362f;          /* negativo, vencido, ação destrutiva */
  --green: #1d7a58;        /* positivo, concluído */
  --amber: #8a5a00;        /* atenção; único tom adicionado à paleta */
}
```

Contraste sobre o papel: tinta 10,1; lápis 5,3; vermelho 5,8; verde 5,1; âmbar 5,8. Todos passam de 4,5.
Cor nunca é o único sinal: acompanhe de sinal, palavra ou ícone.

### 9.3 Letra

| Uso | Fonte | Tamanho e altura de linha |
| --- | --- | --- |
| Título da página | Kalam 300 | 28 / 36 |
| Título de seção | Kalam 300 | 20 / 28 |
| Texto, botões, campos | Kalam 300 | 16 / 24 |
| Texto secundário | Kalam 300 | 14 / 20 |
| Menor texto permitido | Kalam 400 | 13 / 20 |
| Número em destaque | Kalam 400 | 24 / 32 |
| Número em tabela | Caveat 600 | 22 / 24 |

- A Caveat nas tabelas não é enfeite: seus algarismos têm a mesma largura, então as colunas alinham.
- A Kalam não tem essa propriedade. Não a use em coluna de valores.
- Carregue só os pesos usados, subconjunto latino, com `font-display: swap`.
- Sem itálico artificial, sem caixa alta em frases, sem peso 700.
- Tabela mistura as duas: rótulo em Kalam, valor em Caveat, alinhados pela linha de base.

**Modo legível:** opção em Configurações, como no Libellus. Troca as duas fontes pela fonte do sistema, com
`tabular-nums`, escurece o texto secundário para `#4a4943` e remove a pauta. Guarda a escolha no aparelho.

### 9.4 Papel

| Folha | Onde | Como |
| --- | --- | --- |
| Lisa | Acesso, Configurações, formulários, página da oferta | Só `--paper` |
| Pautada | Hoje, Planejamento | Linha de 1 px em `--rule` a cada 24 px, margem vermelha |
| Quadriculada | Finanças, aba Resultados | Quadrado de 20 px em `--rule` |

Regras para o papel não atrapalhar a leitura:

- Nas referências, a pauta passa por cima de alguns textos. Aqui isso é proibido.
- Toda linha, tabela, campo ou bloco de texto tem fundo `--paper` sólido. A pauta aparece só nos vazios.
- O conteúdo começa à direita da margem vermelha. A margem nunca corta uma letra.
- No celular, sem margem vermelha.
- Faça a pauta com `background-image` em CSS. Nenhuma imagem.

### 9.5 Forma e espaço

- Borda de 1 px em `--line`. Raio de 4 px. Nenhuma sombra na página.
- Diálogo: papel, borda `--line`, véu `rgb(42 63 107 / 0.18)`. Sem desfoque de fundo.
- Espaços em múltiplos de 4. Entre seções, 32 px. Dentro de bloco, 16 px.
- Alvo de toque de 44 px. Botões e campos com 44 px de altura; em tabela, linhas de 40 px no computador.
- Largura máxima do conteúdo: 1120 px, alinhado à esquerda. Texto corrido até 68 caracteres.
- Agrupe com linha e espaço. Caixa só quando o item é uma unidade que se abre ou se move.
- Nunca coloque caixa dentro de caixa.

O traço à mão aparece em três lugares, e só neles:

1. Ícones da barra lateral.
2. Moldura levemente torta do botão "anotar", na barra lateral.
3. Risco de caneta sobre a entrega concluída.

As folhas inclinadas do feed do Libellus não entram: em lista de trabalho, inclinação cansa.

### 9.6 Ícones

Desenho próprio, 24 × 24, só contorno, `stroke="currentColor"`, `stroke-width="1.5"`, pontas redondas.
Duas passadas quase coincidentes dão o aspecto de caneta. Comece destes:

```tsx
export const icons = {
  hoje: ['M4 11.2 L12 4.3 L20.2 11', 'M6 10.2 L6.3 19.6 L17.8 19.3 L18 10', 'M10 19.3 L10.2 14 L14 14.2 L13.9 19.4', 'M4.6 11.5 L12.2 5'],
  ofertas: ['M5.2 4.6 L18.6 4.2 L19 19.8 L5 19.5 Z', 'M8.2 9 L15.8 8.8', 'M8.1 12.4 L15.6 12.3', 'M8.3 15.8 L12.6 15.7'],
  financas: ['M12.1 4.2 C7.4 4.1 4.1 7.6 4.2 12 C4.3 16.6 7.7 19.9 12 19.8 C16.6 19.7 19.9 16.4 19.8 11.9 C19.7 7.4 16.5 4.3 11.6 4.4', 'M14.6 9.2 C13.6 8.1 9.8 8.2 9.8 10.2 C9.8 12.5 14.6 11.4 14.5 13.9 C14.4 16 10.4 16 9.3 14.6', 'M12 6.8 L12.1 17.3'],
  planejamento: ['M4.6 6.4 L19.4 6 L19.6 19.4 L4.4 19.6 Z', 'M4.7 10.2 L19.3 10', 'M8.3 4.2 L8.4 7.8', 'M15.6 4 L15.7 7.7', 'M8.4 14.8 L10.7 16.8 L15.4 12.6'],
  conhecimento: ['M6 4.4 L18.4 4.2 L18.6 19.6 L6.1 19.8 Z', 'M9 4.5 L9.1 19.6', 'M4.4 8 L7.4 7.9', 'M4.3 12 L7.4 12.1', 'M4.4 16 L7.3 15.9', 'M11.8 8.6 L15.8 8.5'],
  anotar: ['M5 19.4 L6.2 15.2 L16.4 4.6 L19.4 7.4 L9 18 Z', 'M14.4 6.8 L17.2 9.6', 'M6.4 15.4 L8.9 17.8'],
  ajustes: ['M4.2 7.4 L19.8 7.1', 'M4.3 12.2 L19.7 12', 'M4.2 16.9 L19.8 16.8', 'M8.6 5.4 L8.7 9.3', 'M15.4 10.1 L15.5 14', 'M10.6 15 L10.7 18.8'],
} as const;
```

Fora da barra lateral, prefira palavra a ícone. "Avançar" é melhor que uma seta.

### 9.7 Componentes

| Componente | Aparência e comportamento |
| --- | --- |
| Botão principal | Fundo `--ink`, texto `--paper`. Um por tela ou diálogo |
| Botão secundário | Contorno `--ink`, fundo papel |
| Botão discreto | Contorno `--line`, texto `--pencil` |
| Botão destrutivo | Contorno e texto `--red`. Nunca cheio |
| Campo | Rótulo acima em `--pencil`, borda `--line`; foco com contorno `--ink` de 2 px |
| Campo de dinheiro | Aceita `1234,5`, `1.234,50` e `12,90+3`; formata ao sair; vazio é diferente de zero |
| Abas | Texto simples; ativa em `--ink` com sublinhado de 2 px |
| Linha de lista | Fundo papel, borda inferior, ação à direita |
| Etiqueta | Texto com borda fina. Sem fundo colorido |
| Barra de proporção | 8 px, contorno `--line`, preenchimento `--ink`; mais de 100% muda para `--red` |
| Aviso | Uma linha no rodapé, com "Desfazer" quando existir volta |
| Carregando | Linhas de papel vazias, na altura real do conteúdo. Sem ícone girando |
| Vazio | Uma frase útil e uma ação |
| Dica de cálculo | Ao passar ou tocar no número: fórmula, período e origem |

Estados obrigatórios em tudo que se clica: normal, passar o mouse, foco, pressionado, desabilitado e enviando.
Passar o mouse usa `--paper-mark`. Transições de até 120 ms, só de cor e opacidade. Respeite `prefers-reduced-motion`.

### 9.8 Gráficos

Três no MVP, em SVG próprio, com até 200 px de altura:

1. Contribuição por dia da oferta: barras acima e abaixo de zero.
2. Caixa ao longo do tempo: linha.
3. CPA por dia contra o máximo: pontos e uma linha tracejada com o rótulo "máximo".

Traço `--ink`, eixo `--line`, negativo `--red`. Rótulo direto no gráfico, sem legenda separada.
Dia sem registro é um vazio na linha, nunca um ponto em zero. Alterações da oferta aparecem como marca com data.
Ofereça os mesmos dados em tabela para leitor de tela.

### 9.9 O que não pode aparecer

- Gradiente, brilho, vidro, néon, sombra ou fundo escuro.
- Painel cheio de caixinhas com número grande.
- Emoji, medalha, pontuação, sequência com fogo ou frase motivacional.
- Ícone decorativo antes de título.
- Número com seta de variação sem base de comparação.
- Textura de papel em imagem, clipes, fitas, manchas ou objetos realistas.
- Qualquer elemento com ar de painel futurista ou de modelo pronto.

Teste final do visual: cubra o nome do sistema. A tela deve lembrar um caderno bem organizado, não um software.

## 10. Estrutura da aplicação

### 10.1 Barra lateral

- 80 px de largura, fundo `--paper-side`, borda direita `--line`.
- Itens empilhados: ícone e nome em 13 px, passo de 74 px. Ativo em `--ink`, resto em `--pencil`.
- Ordem no MVP: Hoje, Ofertas, **anotar**, Finanças, Planejamento. Ajustes no rodapé.
- "anotar" é o botão de moldura torta. Abre as ações rápidas.
- Conhecimento não aparece até a fase 2.
- No celular: barra inferior com os mesmos cinco itens; Ajustes vai para o topo da tela Hoje.

As ofertas em andamento não cabem em 80 px. Elas ficam em uma faixa de abas curtas no topo de Hoje e no menu Ctrl + K.

### 10.2 Rotas

| Rota | Tela |
| --- | --- |
| `/entrar` | Acesso |
| `/hoje` | Hoje; é o destino da raiz |
| `/ofertas?ver=lista` | Ofertas: `lista`, `esteira` ou `oportunidades` |
| `/ofertas/:codigo` | Oferta, com `?aba=resumo`; aceita LT ou OP |
| `/financas?ver=caixa` | Finanças: `caixa`, `resultado`, `movimentacoes` ou `testes` |
| `/planejamento?ver=semana` | Planejamento: `semana`, `metas` ou `revisoes` |
| `/planejamento/semana/:segunda` | Uma revisão semanal |
| `/ajustes` | Ajustes |

Abas e filtros vivem no endereço. Voltar no navegador funciona sempre.
Endereço com código OP continua válido depois que a oferta ganha LT.

### 10.3 Teclado

| Tecla | Ação |
| --- | --- |
| `Ctrl/Cmd + K` | Buscar e executar qualquer ação |
| `N` | Números do dia |
| `T` | Nova tarefa ou entrega |
| `M` | Nova movimentação |
| `I` | Nova ideia |
| `D` | Decisão ou aprendizado |
| `1` a `4` | Ir para Hoje, Ofertas, Finanças, Planejamento |
| `Ctrl/Cmd + Enter` | Salvar o formulário aberto |
| `Esc` | Fechar; se houver texto digitado, perguntar antes |
| `?` | Lista de atalhos |

Letras soltas não disparam quando o foco está em um campo. Dentro de uma oferta, `T`, `M`, `D` e `N` já vêm vinculados a ela.

## 11. Telas

Em cada tela, siga: propósito, conteúdo, ação principal, vazio e detalhes que economizam tempo.

### 11.1 Entrar

- Título "Entrar", e-mail, senha e um botão. Nada mais.
- Sem cadastro e sem "criar conta". O usuário é criado no painel do Supabase (seção 16).
- Depois do login, chame `bootstrap()` e em seguida `open_day()`.
- Se vier SEM_ACESSO: "Este sistema já tem dono." e botão de sair.
- A sessão permanece aberta no aparelho.

### 11.2 Hoje

**Propósito:** decidir e registrar o dia sem sair da tela. Folha pautada.

Ordem fixa, de cima para baixo:

1. **Cabeçalho.** "Quarta, 23 de dezembro" e, em letra menor, "2 de 5 dias válidos nesta semana".
2. **Situação.** Uma linha de três números, sem caixas: caixa disponível, contribuição em 7 dias, ofertas validadas de 3.
3. **Atenção.** Até 5 alertas. O primeiro de severidade 1 em `--note`; os outros em `--paper-mark`. Some se vazio.
4. **Números de ontem.** Só aparece com oferta em teste ou validada. Recolhe para uma linha depois de salvo.
5. **Entregas.** Três linhas numeradas. A primeira é a principal, em 20 px.
6. **Tarefas menores.** Recolhidas, com contagem: "2 rotinas e 1 tarefa".
7. **Fechamento.** Recolhido até `closing_hour`; depois disso sobe para logo abaixo do cabeçalho.

Cada número da situação abre a tela que o explica. Caixa negativo aparece em vermelho com sinal de menos.
Sem dados em 7 dias, escreva "sem dados", nunca R$ 0,00.

**Alertas.** O texto vem pronto em `title`; o botão usa `action`. O destino depende de `kind`:

| `kind` | O botão faz |
| --- | --- |
| `reserva`, `caixa` | Abre Finanças, Caixa |
| `teste`, `teste_80` | Abre a aba Resultados da oferta, com o veredito à mostra quando couber |
| `sem_numeros` | Leva o foco ao bloco Números de ontem |
| `negativa`, `parada`, `concentracao` | Abre a oferta ou a lista de ofertas |
| `sem_acao`, `acao_vencida` | Abre ali mesmo os campos próxima ação e data |
| `atraso` | Abre a lista de atrasados, com hoje, amanhã, semana e cancelar em cada item |
| `exportar` | Baixa o arquivo na hora |

Se `alerts_total` for maior que 5, mostre "mais N".

**Entregas**

- Linha vazia: "Escolha a entrega principal". Digitar e apertar Enter cria. `@` escolhe a oferta.
- Ao lado do campo, até 3 sugestões clicáveis: as próximas ações das ofertas com data até hoje e as prioridades da semana.
- Concluir abre, na própria linha, dois itens: prova (link ou texto) e o que moveu: etapa, dinheiro, meta ou nada.
- Concluída recebe risco de caneta e continua visível.
- Menu da linha: tornar principal, bloquear, amanhã, semana, cancelar.
- "Trabalho no próprio sistema" é uma marcação. Se passar de 20% das entregas da semana, a revisão avisa.

**Fechamento**

- Três campos curtos: o que saiu, qual foi a dificuldade, qual é a próxima ação.
- "O que saiu" vem preenchido com as entregas concluídas. O Eduardo só ajusta.
- Entrega aberta pede destino antes: amanhã, semana ou cancelar. Um clique cada.
- Depois de fechar: "Dia fechado." e, em letra menor, a primeira entrega de amanhã.
- Botão "Preparar amanhã" cria a entrega principal a partir da próxima ação escrita.

### 11.3 Números do dia

É o registro mais repetido do sistema. Trate cada segundo como importante.

- Tabela com uma linha por oferta e as colunas: vendas, bruto, taxas, reembolsos, mídia.
- Abre com foco em vendas da primeira oferta. Tab percorre; Enter desce; Ctrl + Enter salva tudo.
- Taxas vêm sugeridas: vendas × `fee_per_order_cents`. Aparecem em `--pencil` até ele confirmar ou mudar.
- Mídia: "valor do Gerenciador, sem imposto". Abaixo, em letra menor, o custo com imposto.
- Enquanto digita, mostre CPA e contribuição estimados. São prévia; o valor oficial é o do banco.
- **Colar de uma vez:** colar `26 582,40 300` ou uma linha de planilha distribui em vendas, bruto e mídia. Mostre como interpretou.
- "Sem vendas ontem" preenche vendas, bruto, taxas e reembolsos com zero e deixa só a mídia para digitar.
- A data pode mudar. Dia com mais de 7 dias já registrado pede motivo.
- Se vendas subir e bruto ficar vazio, avise antes de salvar. Não bloqueie.
- Uma única chamada `save_metrics` salva todas as linhas.

### 11.4 Ofertas

Cabeçalho com três visões em abas: Lista, Esteira, Oportunidades. O mesmo registro, três formas de ver.

**Lista**

- Ofertas com código LT. Colunas: código, nome, etapa, dias na etapa, próxima ação, contribuição de 14 dias.
- Ordem: prioridade, depois etapa. Filtros por etapa, prioridade e situação, no endereço.
- Próxima ação é editável na própria célula, com data.
- Pausadas, descartadas e arquivadas ficam atrás de um filtro, com o motivo.
- Contribuição sem registro: "sem dados".

**Esteira**

- Seis colunas: Estruturação, Produção, Pronta, Validação, Otimização, Validada.
- No topo, o limite do grupo: "1 de 1" sobre Estruturação e Produção; "2 de 2" sobre Validação e Otimização.
- Ficha: código, nome, dias na etapa, próxima ação e uma linha do que falta. Bloqueada mostra o motivo em vermelho.
- Sem arrastar. O botão "Avançar" abre o portão, que é onde a decisão acontece.
- Coluna vazia: o que uma oferta precisa ter para entrar ali.
- No celular, uma etapa por vez, com seletor no topo.

**Oportunidades**

- Etapas Ideia, Pesquisa e Selecionada, em linhas com furos de fichário, como em `05-explorar.png`.
- Colunas: código, nome, etapa, filtro jurídico, nota. Ordem pela nota; sem nota vai para o fim.
- Botão da linha: "Pesquisar" ou "Selecionar", conforme a etapa.
- Linha fixa no topo para nova ideia: nome, Enter, pronto.
- Texto permanente em letra menor: "A nota organiza a fila. Não prevê venda."

### 11.5 Página da oferta

**Cabeçalho fixo:** código, nome, etapa, dias na etapa, contribuição total. Abaixo, próxima ação com data e bloqueio.
Ações: principal conforme a etapa; as outras em um menu.

| Etapa | Ação principal |
| --- | --- |
| Ideia | Começar pesquisa |
| Pesquisa | Selecionar |
| Selecionada | Começar estruturação |
| Estruturação | Começar produção |
| Produção | Marcar como pronta |
| Pronta | Abrir teste |
| Validação | Dar veredito |
| Otimização | Abrir nova rodada, ou dar veredito se houver rodada aberta |
| Validada | Registrar números |

**Portão.** Diálogo com a lista de `gate()`: feito riscado, pendente com link direto para o campo que resolve.
Com tudo pronto, "Avançar" é o botão principal. Com pendência, ele vira "Avançar mesmo assim" e pede o motivo.
Itens com `locked` não aceitam exceção: explique em uma frase.

#### Aba Resumo

- O que falta para a próxima etapa, em lista.
- Entregas e tarefas abertas desta oferta.
- Se houver teste: gasto, recuperado, vendas, dias, sugestão da regra.
- Última decisão e último aprendizado.

#### Aba Estratégia

- Texto corrido editável, um campo por bloco: nicho, subnicho, público, problema, desejos, promessa, mecanismo,
  diferenciais, argumentos, objeções.
- Salva sozinho 800 ms depois de parar de digitar, com "salvo" discreto. Falha mantém o texto e avisa.
- Seção Pesquisa: evidências de demanda (título e link), concorrentes (nome, link, preço), notas de mercado.
- Seção Avaliação: dois filtros de sim ou não e cinco critérios de 0 a 4.

| Critério | Peso | 0 significa | 4 significa |
| --- | --- | --- | --- |
| Evidência de demanda | 30% | Só intuição | Vários anúncios ativos há mais de 30 dias ou vendas públicas |
| Dor ou desejo específico | 20% | Público genérico | Problema concreto, a pessoa se reconhece na hora |
| Potencial de ticket | 20% | Só um plano barato | Order bump e upsell naturais |
| Facilidade de produção | 15% | Mais de 10 dias | Até 3 dias com o que já existe |
| Diferenciação | 15% | Igual ao concorrente | Entregável difícil de achar ou copiar |

- Filtro jurídico: "Usa personagem, marca, imagem, projeto ou texto de outra pessoa sem licença?". Sim reprova.
- Filtro de execução: "Dá para produzir em até 10 dias, sem custo acima do disponível para testes?".

#### Aba Composição

- Grupos: planos, entregáveis, bônus, order bumps, upsells, downsells.
- Linha editável: nome, preço, link do checkout, ativo.
- Garantia em dias. Menos de 7 é recusado, com a explicação: "O consumidor tem 7 dias para desistir em compra online."
- **CPA máximo.** Mostre a conta: receita líquida média por venda. Sem histórico, parta do ticket médio dos planos ativos
  menos a taxa por venda, e escreva "estimativa: vendas divididas por igual entre os planos". O valor é editável.
- Ao lado, o CPA alvo (70%) e o equivalente no Gerenciador: CPA ÷ (1 + imposto do anúncio).
- Mudar preço, composição ou garantia com a oferta em Validação ou depois pede uma frase de motivo e grava uma nota `alteracao`.

#### Aba Produção

- Quatro frentes lado a lado e a revisão final embaixo. No celular, uma por vez.
- Cada frente: progresso dos itens essenciais, "3 de 4", e a lista.
- Marcar um item permite colar a prova, sem exigir.
- Item novo entra como opcional. Um clique torna essencial.
- Links da oferta: página, checkout, entrega, domínio, repositório, documentos e materiais.

#### Aba Resultados

Folha quadriculada.

- Rodada atual: gasto contra orçamento, recuperação, vendas de 25, dias de 7, CPA contra o máximo.
- A regra aparece por extenso, com a data em que foi gravada e "não pode ser alterada".
- Gráficos de contribuição e de CPA por dia.
- Tabela por dia, com edição na linha. Rodadas anteriores com veredito e variável testada.

#### Aba Diário

- Linha do tempo por data: decisões, alterações, problemas, aprendizados, hipóteses e melhorias.
- Campo no topo com o tipo. Padrão: decisão.
- Hipótese tem estado; confirmar ou rejeitar exige evidência.
- Exceções às regras aparecem marcadas.
- Mudanças automáticas de `activity_log` ficam atrás de "mostrar histórico completo", em português legível.

### 11.6 Abrir teste

Diálogo com quatro campos: orçamento, CPA máximo, data de início e, em nova rodada, a única coisa que muda.

- Orçamento vem com `test_budget_cents`. Mostre: "R$ 250,00 com imposto equivalem a cerca de R$ 222,92 no Gerenciador".
- Mostre o disponível para testes antes e depois.
- Mostre a regra em cinco linhas, com os valores já calculados em reais para este teste.
- A data aceita passado, para um teste que já começou. Peça então os números dos dias que faltam.
- Botão: "Gravar regra e abrir teste".

### 11.7 Veredito

- No topo, a sugestão da regra em uma frase, com os números que a causaram.
- Opções: validar, otimizar, pausar, descartar. "Continuar com o dinheiro das vendas" só quando a sugestão permitir.
- Aprendizado é obrigatório: "O que este teste ensinou?".
- Decisão diferente da sugestão abre o campo de justificativa.
- Em "parar", mostre antes três conferências: compra de teste, botões da página, evento de compra.
- Com menos de 25 vendas, escreva: "Poucas vendas. O resultado real pode ser bem diferente."

### 11.8 Finanças

Folha quadriculada. Quatro abas.

**Caixa**

- Uma barra horizontal divide o saldo em conta: reserva, imposto, comprometido, disponível. Rótulo e valor abaixo de cada parte.
- Quando o disponível for negativo, troque a barra por uma lista com a conta feita linha a linha.
- Separado por espaço: a receber da plataforma, com "ainda não é dinheiro disponível"; crédito em anúncios; anúncio a pagar.
- Abrir "comprometido" mostra os testes, o anúncio a pagar e as contas previstas.
- Ações: conferir saldo, registrar saque, pagar anúncio, mudar reserva.
- Conferir saldo: digite o que o banco mostra; a tela diz a diferença antes de gravar o ajuste.
- Pagar anúncio vem preenchido com o valor a pagar. Registrar saque vem com o valor a receber.

**Resultado**

- Período: 7 dias, 14 dias, mês atual, mês anterior ou intervalo.
- Conta vertical, como em um caderno: bruta, taxas, reembolsos, líquida, anúncio, custos diretos, gerais, imposto e lucro.
- Abaixo, a tabela por oferta, sem ratear despesa geral.
- Dias sem registro no período: "3 dias sem números". Com link para preencher.
- Se `tax_bp` for zero: "Imposto ainda não configurado".

**Movimentações**

- Tabela: data, tipo, categoria, oferta, observação, valor. Total do filtro no rodapé.
- Filtros por período, tipo, categoria e oferta.
- Prevista tem etiqueta e botão "confirmar". Estornada fica riscada e fora dos totais.
- Não existe excluir. Existe estornar, com explicação curta.

Tipos na tela e no banco:

| Na tela | `tx_kind` |
| --- | --- |
| Saque da plataforma | `saque_plataforma` |
| Pagamento de anúncio | `pagamento_anuncio` |
| Despesa | `despesa` |
| Imposto | `imposto` |
| Retirada pessoal | `retirada` |
| Dinheiro colocado na empresa | `aporte` |

Ajustes só nascem da conferência de saldo.
Em saque, o valor é o que caiu no banco; a taxa vai no campo próprio.

**Testes**

- Verba de testes: total, usada, livre e a data em que começou.
- Todas as rodadas: oferta, orçamento, gasto, recuperação, veredito.
- "Renovar verba" pede valor e data; muda `test_pool_cents` e `test_pool_since`.

### 11.9 Planejamento

**Semana**

- No topo, as prioridades da última revisão, até 3.
- Sete dias em colunas, com entregas e tarefas. Uma coluna "sem dia" para o que voltou à semana.
- Mover por menu: escolher o dia. Entrega que já tem 3 no dia pede troca.
- Dias passados mostram se foram válidos, com um traço simples.

**Metas**

- Até 3 metas ativas por mês; a quarta pede para encerrar ou adiar uma. Marcos não contam.
- Linha: título, valor atual de `goal_progress`, alvo, prazo e o ritmo necessário: "faltam 2 em 40 dias".
- Indicador automático não é editável. Manual tem um campo.
- Marcos em lista por data, com critério de conclusão.
- Completar 18 anos pode ser criado como marco. Nunca o trate como gatilho de viagem.

**Revisões**

- Lista por data; abre a revisão. Diárias resumidas em uma linha.

### 11.10 Revisão semanal

Uma página para ler e responder, não um formulário longo.

1. Números de `week_numbers`: bruto, lucro, variação do caixa, dias válidos.
2. O que mudou: ofertas que trocaram de etapa, vereditos, exceções usadas.
3. O que foi produzido, com as provas.
4. Avanço real: entregas que moveram algo ÷ entregas concluídas. Abaixo de 50%: "Muito trabalho, pouco avanço."
5. Quatro perguntas: principal erro, o que melhorar, o que parar, até 3 prioridades.
6. Dois passos antes de concluir: conferir o saldo do banco e exportar os dados.

- As respostas são guardadas no aparelho enquanto ele escreve. Concluir limpa o rascunho.
- Disponível desde sexta. No domingo, vira o primeiro item de Hoje.
- Ao concluir, congela. Mostre: "Semana fechada. Estes números não mudam mais."
- Sem revisão anterior, a variação do caixa é "primeira semana".

### 11.11 Ajustes

Uma página, folha lisa, seções curtas.

- **Operação:** nome, fase, hora de fechamento, meta de dias válidos.
- **Dinheiro:** taxa por venda, imposto do anúncio, provisão de imposto, orçamento padrão de teste, saldo inicial.
- **Limites:** os cinco limites da esteira, com o motivo de cada um.
- **Rotinas:** título, dias da semana, ativa.
- **Aparência:** modo legível.
- **Dados:** exportar JSON completo, exportar CSV de números e movimentações, importar em projeto vazio.
- **Sair.**

Porcentagens são exibidas como 12,15% e gravadas em pontos-base, 1215.

### 11.12 Buscar

- `Ctrl + K` abre um campo. Vazio, mostra ofertas em andamento e as ações com seus atalhos.
- Dois ou mais caracteres chamam `search_all` 150 ms depois de parar de digitar.
- Digitar `LT-001` e Enter abre a oferta direto.
- Resultados agrupados por tipo. Setas e Enter funcionam.

## 12. Textos da interface

Frases curtas, em português do Brasil, com a ação no botão. Trate por "você". Sem exclamação e sem elogio.

| Situação | Texto |
| --- | --- |
| Sem entregas hoje | Escolha a entrega principal |
| Sem alertas | Nada pede atenção agora |
| Sem ofertas em teste | Nenhuma oferta em teste |
| Sem números no período | Sem números neste período |
| Esteira vazia | Nenhuma oferta em construção. Selecione uma oportunidade |
| Sem movimentações | Só o saldo inicial, por enquanto |
| Diário vazio | Anote a primeira decisão desta oferta |
| Salvo | Salvo |
| Falha de rede | Não salvou. Tentar de novo |
| Sem internet | Sem conexão. O que você digitar fica aqui até salvar |
| Sair com texto digitado | Descartar o que você escreveu? |
| Dia fechado | Dia fechado |
| Limite atingido | Já existe uma oferta em construção. Termine, pause ou justifique |

Nomes fixos: "oferta", "oportunidade", "entrega", "tarefa", "veredito", "rodada", "caixa disponível", "a receber".
Não use sinônimos para variar. "Disponível" nunca aparece sozinho perto de "a receber".

## 13. Formatos

- Dinheiro: `R$ 1.234,56`; negativo com sinal de menos: `−R$ 40,00`. Em tabela, o cifrão fica só no cabeçalho.
- Centavos inteiros do campo ao banco. Nunca `parseFloat` em dinheiro.
- `lib/money.ts` interpreta: `1234` = 1.234,00; `12,9` = 12,90; `1.234,50`; `12.90` = 12,90; `12,90+3`.
- Um ponto seguido de três algarismos é milhar: `1.234` = 1.234,00. Dois pontos ou mistura inválida mostram erro.
- Porcentagem: `72%`; imposto com duas casas: `12,15%`.
- Datas: hoje, ontem, amanhã, "há 3 dias" até 7; depois, "23 dez. 2026".
- O dia da operação é o de `get_today().day`. Não use o relógio do aparelho para decidir que dia é.
- Se a data devolvida mudar com a tela aberta, chame `open_day` de novo.
- Datas `date` do banco são texto `AAAA-MM-DD`. Nunca passe por `new Date('AAAA-MM-DD')`, que muda o dia conforme o fuso.

## 14. Dados na interface

### 14.1 Cache

| Chave | Origem | Validade |
| --- | --- | --- |
| `['today']` | `open_day` na primeira carga; `get_today` depois | 60 s; atualiza ao voltar para a aba |
| `['offers']` | tabela `offers` com as colunas da lista | 60 s |
| `['offer', codigo]` | oferta com itens, checklist, links e notas em uma consulta aninhada | 60 s |
| `['rounds', ofertaId]` | `round_status` | 60 s |
| `['metrics', ofertaId, de, ate]` | `daily_metrics` | 5 min |
| `['cash']` | `cash_position` | 60 s |
| `['result', de, ate]` | `result_between` | 60 s |
| `['tx', filtros]` | `transactions`, 50 por página | 60 s |
| `['tasks', segunda]` | tarefas da semana | 60 s |
| `['goals']`, `['reviews']`, `['workspace']` | leituras simples | 5 min |

Selecione colunas por nome. Nunca `select('*')` em listas. Nunca uma consulta por linha.
A contribuição de 14 dias da lista vem de uma chamada `result_between`, não de uma por oferta.

### 14.2 Invalidação

| Depois de | Invalide |
| --- | --- |
| Números do dia | today, offers, rounds, metrics, cash, result, goals |
| Abrir, continuar ou encerrar teste | today, offers, offer, rounds, cash, goals |
| Mover ou mudar situação da oferta | today, offers, offer |
| Movimentação, conferência ou reserva | today, cash, result, tx, goals, workspace |
| Tarefa ou entrega | today, tasks |
| Fechar dia ou semana | today, tasks, goals, reviews |
| Ajustes | workspace, today, cash |

### 14.3 Atualização otimista

- Otimista: criar, concluir, mover e cancelar tarefa; marcar checklist; editar texto.
- Nunca otimista: dinheiro, teste, veredito, etapa, fechamento e revisão. Espere o banco e mostre "salvando".
- Em falha, volte ao estado anterior e mantenha o que foi digitado.
- Bloqueie envio duplo. Um botão enviando não aceita segundo clique.
- Não repita ações sozinho em falha de rede. Repita só leituras.
- Concluir tarefa tem "Desfazer" por 6 segundos, usando `set_task_status(id, 'a_fazer')`.

### 14.4 Metas de desempenho

- JavaScript inicial até 180 KB comprimido. Cada tela em arquivo separado.
- Hoje utilizável em até 1,5 s em conexão 4G comum e até 0,5 s quando já em cache.
- Resposta visual a qualquer clique em até 100 ms.
- Uma chamada de rede para abrir Hoje, além da sessão. Confira na aba de rede.
- Sem salto de layout: reserve a altura antes dos dados chegarem.

## 15. Acessibilidade e celular

- Tudo funciona com teclado, na ordem visual, com foco visível.
- Rótulo real em todo campo; erro ligado ao campo e anunciado por leitor de tela.
- Diálogo prende o foco e devolve ao fechar.
- Tabela é `<table>` de verdade. No celular, vira lista com rótulo e valor.
- Ampliação de 200% sem perda de conteúdo.
- Larguras a conferir: 360, 768, 1024 e 1440 px. Nenhuma rolagem horizontal na página.
- No celular, Hoje, números do dia, nova ideia e nova movimentação funcionam por completo.
- Campos numéricos abrem o teclado decimal: `inputmode="decimal"`.

## 16. Passos que dependem do Eduardo

Guie um por vez, na hora em que forem necessários. Diga o que ele vai ver na tela.

1. **Supabase.** Criar conta e projeto na região São Paulo. Guardar a senha do banco em um gerenciador de senhas.
2. **Usuário.** Em Authentication, criar um usuário com e-mail e senha, já confirmado. Depois, desligar novos cadastros.
3. **Ligação.** Ele roda `npx supabase login` e digita o que for pedido. Você roda `npx supabase link` e mostra o que vai enviar.
4. **Banco.** Só depois da aprovação dele, rode `npx supabase db push`. Isso muda o projeto real.
5. **Chaves.** Ele copia a URL e a chave pública para `.env.local`.
6. **GitHub.** Repositório privado. Confira antes do primeiro envio que nenhuma chave entrou.
7. **Cloudflare.** Ligar o repositório, com as duas variáveis públicas. Toda rota desconhecida devolve `index.html`.

O plano grátis do Supabase pausa o projeto após uma semana sem uso e não faz cópia automática.
Por isso a exportação semanal é parte da revisão, não um detalhe.

Configure cabeçalhos no Cloudflare: `Content-Security-Policy` limitada ao próprio site e ao Supabase,
`X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin`, `frame-ancestors 'none'` e `noindex`.

## 17. Estado inicial

`bootstrap()` cria tudo isto sozinho. Confirme com o Eduardo os itens marcados antes de usar de verdade.

| Item | Valor | Confirmar |
| --- | --- | --- |
| Saldo em conta | R$ 1.200,00 | Já desconta anúncio gasto? |
| Reserva | R$ 360,00 | Sim |
| Verba de testes | R$ 750,00, ou 3 testes de R$ 250,00 | Sim |
| Sobra para despesas gerais | R$ 90,00 | Resulta da conta |
| Taxa por venda | R$ 0,99, valor do Pix na Hero Gateway | Taxa do cartão e do saque |
| Imposto do anúncio | 12,15% | |
| Provisão de imposto | 0%, com aviso | Contador |
| LT-001 | Faça em Drywall, etapa Pronta, planos de R$ 14,90 e R$ 29,90 | Conferências pendentes |
| Oportunidades | 9 ideias, sem código LT | Papelão Gigante já está em teste? |
| Resultados | Nenhum | |

A LT-001 entra em Pronta, e não em Validação, porque o banco exige orçamento e regra para abrir um teste.
Se o teste já começou, a primeira ação do Eduardo é "Abrir teste" com a data real de início e os números dos dias passados.

Se o Papelão Gigante também estiver em teste, ele passa pelos portões com motivo registrado e abre o seu teste.
O filtro jurídico e a garantia de 7 dias não aceitam atalho.

Os marcos e metas do plano de 60 dias vão de 28/12/2026 a 25/02/2027.

## 18. Blocos de construção

Um bloco por vez. Ao fim: rode as verificações, atualize `PROGRESSO.md`, mostre o resultado e pare.

### Bloco 0: fundação (cerca de 2 horas)

- [ ] Ler este arquivo e todas as referências visuais.
- [ ] Listar em até 10 linhas dúvidas que realmente impedem o trabalho. Se não houver, dizer que não há.
- [ ] Criar o projeto, `CLAUDE.md`, `PROGRESSO.md`, tipos estritos, lint e testes.
- [ ] Extrair o SQL e passar nas 42 regras.
- [ ] Criar `tokens.css`, fontes, papel, ícones e as primitivas da seção 9.7.
- [ ] Montar uma página `/estilo`, só em desenvolvimento, com todos os componentes e estados.
- [ ] Comparar `/estilo` com as referências e corrigir antes de mostrar.

**Pare.** O Eduardo aprova o visual antes de existir qualquer tela.

### Bloco 1: ofertas (cerca de 5 horas)

- [ ] Guiar a criação do Supabase, enviar as migrações com aprovação e gerar os tipos.
- [ ] Entrar, sair, `bootstrap` e a moldura da aplicação.
- [ ] Lista, Esteira e Oportunidades.
- [ ] Página da oferta: Resumo, Estratégia, Composição, Produção e Diário.
- [ ] Portão, limites, exceções, pausar, descartar, reativar.
- [ ] Ação rápida: nova ideia e nova anotação.

**Pare.** Demonstração: levar uma ideia até Selecionada e ver o código LT-002 nascer com a pesquisa preservada. Faça no
banco de teste, porque na conta real o código não volta.

### Bloco 2: dinheiro (cerca de 6 horas)

- [ ] `money.ts` com testes antes da interface.
- [ ] Números do dia, com colar, sugestão de taxa e prévia.
- [ ] Abrir teste, continuar, veredito e aba Resultados.
- [ ] Finanças: Caixa, Resultado, Movimentações e Testes.
- [ ] Conferência de saldo e reserva.

**Pare.** Demonstração: os seis critérios de dinheiro da seção 19, com a conta feita na tela.

### Bloco 3: hoje (cerca de 4 horas)

- [ ] Tela Hoje completa, com alertas que resolvem.
- [ ] Entregas, tarefas, rotinas, prova e adiamento.
- [ ] Fechamento e preparar amanhã.
- [ ] Ctrl + K, atalhos e ações rápidas.
- [ ] Celular.

**Pare.** Demonstração: abrir e fechar um dia inteiro cronometrado, só com o teclado.

### Bloco 4: ritmo e proteção (cerca de 3 horas)

- [ ] Semana, metas, marcos e revisões.
- [ ] Ajustes, modo legível, exportação e importação.
- [ ] Testar a restauração em um segundo projeto vazio ou no PGlite.
- [ ] Publicar no Cloudflare, com cabeçalhos.
- [ ] Rodar todos os critérios da seção 19 e corrigir.
- [ ] Escrever `COMO-USAR.md`, de uma página: abrir o dia, fechar o dia, dar veredito, fechar a semana, restaurar cópia.

**Pare.** O MVP termina aqui. Não comece a fase 2.

### Fica para depois

| Fase | Conteúdo | Só começa quando |
| --- | --- | --- |
| 2 | Criativos, processos com versão, modelos, reuso de aprendizados, arquivos | 14 dias válidos em 21 e 1 veredito no sistema |
| 3 | Revisão mensal, relatório, projeção, condições para nomadismo | 60 dias de dados e 1 oferta validada |
| 4 | Webhook da Hero Gateway, colaboradores, IA opcional | 3 ofertas lucrativas ou um colaborador |

Exceção: se passar de 10 vendas por dia, o webhook pode ser antecipado, porque poupa digitação.

## 19. Critérios de aceitação

Marque só o que você verificou de fato. Para cada item, saiba dizer como verificou.

### Dinheiro

- [ ] Registrar venda não muda o saldo em conta; confirmar o saque muda.
- [ ] Abrir teste de R$ 250 reduz o disponível em R$ 250 e não mexe no saldo.
- [ ] Registrar R$ 100 de mídia mostra R$ 112,15 de custo.
- [ ] Pagar o anúncio devido não muda o disponível.
- [ ] Contribuições menos despesas gerais batem com o lucro operacional.
- [ ] Dia sem registro aparece como "sem dados", vira vazio no gráfico e gera alerta.

### Ofertas

- [ ] Selecionar gera o próximo LT e mantém pesquisa, links e notas.
- [ ] Nenhuma oferta entra em Validação sem orçamento e regra.
- [ ] A segunda oferta em construção é barrada e aceita justificativa.
- [ ] O filtro jurídico não aceita exceção.
- [ ] Descartar sem motivo e aprendizado é impossível.

### Rotina

- [ ] Abrir o dia, registrar números de 2 ofertas e escolher 3 entregas: até 5 minutos.
- [ ] Registrar números de uma oferta com teclado: até 20 segundos.
- [ ] Nova ideia, de qualquer tela: até 5 segundos.
- [ ] Entrega não conclui sem prova.
- [ ] A revisão semanal abre com os números prontos e não muda depois de concluída.

### Segurança

- [ ] Outro usuário não vê nada e não consegue criar conta.
- [ ] Sem login, nenhuma leitura ou função responde.
- [ ] Nenhuma chave secreta no código, no histórico do Git ou no site publicado.
- [ ] A exportação volta igual em um projeto vazio.

### Visual

- [ ] Lado a lado com as referências, parece da mesma família.
- [ ] Nenhuma pauta atravessa texto.
- [ ] Colunas de valores alinhadas.
- [ ] Nada da lista 9.9 aparece.
- [ ] Hoje, oferta e Finanças conferidas em 360 e 1440 px, com captura de tela examinada por você.

### Testes automáticos de interface

Playwright, com respostas do banco simuladas para não tocar na conta real:

1. Abrir o dia, criar entrega, concluir com prova e fechar.
2. Registrar números colando uma linha.
3. Portão com pendência, exceção com motivo e portão fixo.
4. Veredito contrário à regra pedindo justificativa.
5. Falha de rede ao salvar números sem perder o que foi digitado.

## 20. Conteúdo do CLAUDE.md

```md
# Sistema operacional low ticket
- Dono: Eduardo, que não programa. Fale em português simples.
- PROMPT.md é a fonte oficial. PROGRESSO.md diz onde paramos. Leia os dois ao começar.
- Um bloco por vez. Pare no fim de cada bloco e espere aprovação.
- Dinheiro em centavos inteiros. Toda fórmula fica no SQL, nunca na tela.
- Ações sensíveis só pelas funções do banco, via src/lib/rpc.ts.
- Migração já enviada nunca é editada. Crie outra e rode `node scripts/testar-banco.mjs`.
- Não envie migração nem publique sem aprovação.
- Visual: papel e caneta, só as cores e fontes de tokens.css. Sem sombra, gradiente ou emoji.
- Pauta nunca atravessa texto. Sem dados não é zero.
- Nenhuma função, dependência ou tela fora do PROMPT.md. Anote a ideia em PROGRESSO.md.
- Antes de dizer "pronto": tipos, lint, testes e captura de tela examinada.
```

## 21. Comece agora

Execute somente o Bloco 0. Ao terminar, responda com:

1. O que ficou pronto, em até 5 linhas.
2. O resultado do teste do banco.
3. Como abrir a página `/estilo`.
4. O que ficou sem verificar.
5. O que você precisa que o Eduardo decida.

Depois pare e espere.
