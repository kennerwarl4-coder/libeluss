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
