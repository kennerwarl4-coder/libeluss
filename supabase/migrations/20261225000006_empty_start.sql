-- O primeiro acesso cria a operação vazia: sem ofertas, metas ou valores. Só as contas e as três rotinas.
create or replace function bootstrap() returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare w uuid;
begin
  if auth.uid() is null then perform fail('Entre na sua conta.', 'SEM_ACESSO'); end if;
  perform pg_advisory_xact_lock(4242);
  select id into w from workspaces where owner_id = auth.uid();
  if w is not null then return w; end if;
  if exists (select 1 from workspaces) then perform fail('Este sistema já tem dono.', 'SEM_ACESSO'); end if;
  insert into workspaces(owner_id, test_pool_since)
    values (auth.uid(), (now() at time zone 'America/Bahia')::date) returning id into w;
  insert into accounts(workspace_id, kind, name) values
    (w, 'banco', 'Conta da operação'), (w, 'plataforma', 'Hero Gateway'), (w, 'anuncios', 'Meta Ads');
  insert into routines(workspace_id, title, weekdays) values
    (w, 'Registrar os números de ontem', '{1,2,3,4,5,6,7}'),
    (w, 'Responder clientes e reembolsos', '{1,2,3,4,5,6}'),
    (w, 'Exportar os dados', '{7}');
  return w;
end $$;
