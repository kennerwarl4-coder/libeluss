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
