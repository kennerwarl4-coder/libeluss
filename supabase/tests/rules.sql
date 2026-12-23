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
