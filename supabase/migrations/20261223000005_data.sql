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
