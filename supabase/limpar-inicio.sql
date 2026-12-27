-- Apaga os dados que vieram prontos no primeiro acesso, zera os valores iniciais e desliga os avisos de cópia.
-- Não tem volta. Pode rodar de novo: se as ofertas da lista já saíram, os valores não são zerados outra vez.
-- Cole tudo no SQL Editor do Supabase e clique em Run. Se algo der errado, nada é apagado.
do $$
declare
  w uuid;
  gone uuid[];
  gone_goals uuid[];
begin
  if (select count(*) from workspaces) <> 1 then raise exception 'Esperava uma operação só. Nada foi apagado.'; end if;
  select id into w from workspaces;

  select coalesce(array_agg(id), '{}') into gone from offers where workspace_id = w and name in (
    'Faça em Drywall', 'Papelão Gigante', 'Moldes de fantasias de heróis originais', 'Bichos que Mexem', 'Letra de Adulto',
    'Projetos em porcelanato', 'Ajuste Certo', 'CNH: Teórica em 30 Dias', 'Junk Journal Brasileiro', 'Caixa Certa de Abelha');
  select coalesce(array_agg(id), '{}') into gone_goals from goals where workspace_id = w and title in (
    'Vereditos com aprendizado', 'Primeira oferta validada', 'Dias válidos', 'Conta de pagamento e hospedagem regularizadas');

  delete from tasks where offer_id = any(gone);
  update tasks set goal_id = null where goal_id = any(gone_goals);
  delete from notes where offer_id = any(gone);
  delete from transactions where offer_id = any(gone);
  delete from daily_metrics where offer_id = any(gone);
  delete from test_rounds where offer_id = any(gone);
  delete from assets where offer_id = any(gone);
  delete from checklist_items where offer_id = any(gone);
  delete from offer_items where offer_id = any(gone);
  delete from activity_log where offer_id = any(gone) or entity_id = any(gone);
  delete from offers where id = any(gone);
  delete from goals where id = any(gone_goals);

  if cardinality(gone) > 0 then
    update accounts set initial_cents = 0 where workspace_id = w;
    update workspaces set reserve_cents = 0, test_pool_cents = 0 where id = w;
  end if;
  alter table workspaces alter column last_export_at set default 'infinity';
  update workspaces set last_export_at = 'infinity' where id = w;
  delete from tasks where routine_id in (select id from routines where title = 'Exportar os dados');
  delete from routines where title = 'Exportar os dados';
  -- A numeração só recomeça se não sobrou nenhuma oferta.
  update workspaces set next_op = 1, next_lt = 1 where id = w and not exists (select 1 from offers where workspace_id = w);
end $$;

select (select count(*) from offers) as ofertas, (select count(*) from goals) as metas,
  (select count(*) from transactions) as movimentacoes, (select count(*) from routines) as rotinas,
  (select sum(initial_cents) from accounts) as saldo_inicial, (select reserve_cents from workspaces) as reserva,
  (select test_pool_cents from workspaces) as verba_de_testes;
