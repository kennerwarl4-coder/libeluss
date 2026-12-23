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
