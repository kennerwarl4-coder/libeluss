// Testa as migrações e as regras em um Postgres dentro do Node. Não toca na conta real.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
import { exampleStart } from './exemplo.mjs';

async function open() {
  const db = new PGlite();
  await db.exec(`
  create role anon; create role authenticated;
  create schema auth; create table auth.users(id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
  insert into auth.users values ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');`);
  for (const f of readdirSync('supabase/migrations').sort()) await db.exec(readFileSync(`supabase/migrations/${f}`, 'utf8'));
  return db;
}
const login = `set role authenticated; select set_config('request.uid', '00000000-0000-0000-0000-000000000001', false); select bootstrap();`;
const count = `select (select count(*) from offers)::int offers, (select count(*) from goals)::int goals, (select count(*) from routines)::int routines,
  (select count(*) from accounts)::int accounts, (select sum(initial_cents) from accounts)::int balance,
  (select reserve_cents from workspaces)::int reserve, (select test_pool_cents from workspaces)::int pool`;
function same(name, got, want) {
  if (JSON.stringify(got) !== JSON.stringify(want)) throw new Error(`FALHOU: ${name}\nveio     ${JSON.stringify(got)}\nesperava ${JSON.stringify(want)}`);
  console.log(`ok: ${name}`);
}
const empty = { offers: 0, goals: 0, routines: 2, accounts: 3, balance: 0, reserve: 0, pool: 0 };

async function rules() {
  const db = await open();
  await db.exec(exampleStart());
  let ok = 0;
  await db.exec(readFileSync('supabase/tests/rules.sql', 'utf8'), { onNotice: (n) => { if (n.message?.startsWith('ok:')) ok++; } });
  if (ok !== 42) throw new Error(`Só ${ok} de 42 regras`);
  console.log(`${ok} regras ok`);
}

async function emptyStart() {
  const db = await open();
  await db.exec(`${login} select open_day();`);
  same('o primeiro acesso começa vazio', (await db.query(count)).rows[0], empty);
}

async function cleaning() {
  const db = await open();
  await db.exec(exampleStart());
  await db.exec(`${login} select open_day();
    select open_test(id, 25000, 2074, null, op_today() - 2) from offers where lt_code = 'LT-001';
    select save_metrics(op_today() - 1, jsonb_build_array(jsonb_build_object('offer_id', id, 'orders', 1, 'gross_cents', 1490, 'media_cents', 1000))) from offers where lt_code = 'LT-001';
    insert into notes(offer_id, kind, body) select id, 'decisao', 'x' from offers where lt_code = 'LT-001';
    insert into tasks(offer_id, title, planned_for) select id, 'da oferta', op_today() from offers where lt_code = 'LT-001';
    insert into tasks(goal_id, title, planned_for) select id, 'da meta', op_today() from goals limit 1;
    select create_idea('Ideia do dono', null);
    reset role;
    insert into transactions(workspace_id, account_id, offer_id, kind, amount_cents, day)
      select a.workspace_id, a.id, o.id, 'despesa', 500, current_date from accounts a, (select id from offers where lt_code = 'LT-001' union all select null) o where a.kind = 'banco';`);
  const sql = readFileSync('supabase/limpar-inicio.sql', 'utf8');
  await db.exec(sql);
  same('a limpeza guarda o que o dono criou', (await db.query(count)).rows[0], { ...empty, offers: 1 });
  const rest = `select (select string_agg(name, ',') from offers) offers, (select count(*) from transactions)::int tx, (select count(*) from daily_metrics)::int metrics,
    (select count(*) from test_rounds)::int rounds, (select count(*) from notes)::int notes, (select count(*) from tasks where title = 'da meta')::int tasks,
    (select count(*) from tasks where title = 'da oferta')::int gone`;
  same('a limpeza leva só as ofertas da lista', (await db.query(rest)).rows[0], { offers: 'Ideia do dono', tx: 1, metrics: 0, rounds: 0, notes: 0, tasks: 1, gone: 0 });
  await db.exec(`update accounts set initial_cents = 777 where kind = 'banco'; update workspaces set created_at = now() - interval '30 days';`);
  await db.exec(sql);
  await db.exec('set role authenticated; select open_day(); select cash_position(); select alerts();');
  same('repetir a limpeza não mexe no saldo novo, e o dia abre', (await db.query(count)).rows[0], { ...empty, offers: 1, balance: 777 });
  same('nenhum alerta de cópia depois de 30 dias', (await db.query(`select count(*)::int n from jsonb_array_elements(to_jsonb((select array_agg(a) from alerts() a))) x where x->>'kind' = 'exportar'`)).rows[0], { n: 0 });
}

try {
  await Promise.all([rules(), emptyStart(), cleaning()]);
} catch (e) { console.error(e.message); process.exit(1); }
process.exit(0);
