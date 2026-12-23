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
