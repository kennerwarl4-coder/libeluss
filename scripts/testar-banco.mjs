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
