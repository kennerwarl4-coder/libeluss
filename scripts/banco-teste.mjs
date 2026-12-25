// Banco de teste local: o SQL real no PGlite, respondendo como o Supabase responde.
// Entra com a senha "teste", ou com a senha escolhida em "Criar conta".
// Cada e-mail tem um banco próprio, só na memória. Nunca toca na conta real.
import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { exampleStart } from './exemplo.mjs';

const UID = '00000000-0000-0000-0000-000000000001';
const banks = new Map();
const passwords = new Map();

/** Pessoas começam com o sistema vazio, como no real. Os testes automáticos (@teste.local) ganham as ofertas de exemplo. */
async function createBank(email) {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth; create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
    insert into auth.users values ('${UID}');`);
  for (const file of readdirSync('supabase/migrations').sort()) {
    await db.exec(readFileSync(`supabase/migrations/${file}`, 'utf8'));
  }
  if (email.endsWith('@teste.local') && !email.startsWith('vazio-')) await db.exec(exampleStart());
  return db;
}
const lastUse = new Map();
const bankOf = (email) => {
  lastUse.set(email, Date.now());
  if (!banks.has(email)) banks.set(email, createBank(email));
  return banks.get(email);
};
// Os testes automáticos usam e-mails @teste.local. Parados há 1 minuto, saem da memória.
// Bancos de outros e-mails, usados por pessoas, ficam até o comando ser encerrado.
setInterval(async () => {
  for (const [email, used] of lastUse) {
    if (!email.endsWith('@teste.local') || Date.now() - used < 60_000) continue;
    const bank = banks.get(email);
    lastUse.delete(email);
    banks.delete(email);
    await (await bank)?.close();
  }
}, 5_000).unref();

const name = (text) => {
  if (!/^[a-z_][a-z0-9_]*$/.test(text)) throw new Error(`Nome inválido: ${text}`);
  return `"${text}"`;
};
const splitTop = (text) => text.split(/,(?![^(]*\))/).filter(Boolean);

/** a,b,filhos(x,y) */
function selectList(table, select) {
  return splitTop(select || '*').map((part) => {
    if (part === '*') return `${name(table)}.*`;
    const child = /^(\w+)\((.*)\)$/.exec(part);
    if (!child) return `${name(table)}.${name(part)}`;
    const columns = splitTop(child[2]).map(name).join(', ');
    return `(select coalesce(json_agg(c), '[]') from (select ${columns} from ${name(child[1])} where offer_id = ${name(table)}.id) c) as ${name(child[1])}`;
  }).join(', ');
}

function where(params, values) {
  const parts = [];
  for (const [key, raw] of params) {
    if (['select', 'order', 'limit', 'offset', 'columns'].includes(key)) continue;
    const dot = raw.indexOf('.');
    const operator = raw.slice(0, dot);
    const value = raw.slice(dot + 1);
    if (operator === 'in') {
      const items = value.slice(1, -1).split(',').map((item) => item.replace(/^"|"$/g, ''));
      if (items[0] === '') { parts.push('false'); continue; }
      parts.push(`${name(key)}::text in (${items.map((item) => `$${values.push(item)}`).join(', ')})`);
    } else if (operator === 'is' && value === 'null') parts.push(`${name(key)} is null`);
    else {
      const sign = { eq: '=', neq: '<>', gte: '>=', lte: '<=', gt: '>', lt: '<' }[operator];
      if (!sign) throw new Error(`Filtro não suportado: ${raw}`);
      parts.push(sign === '=' || sign === '<>'
        ? `${name(key)}::text ${sign} $${values.push(value)}`
        : `${name(key)} ${sign} $${values.push(value)}`);
    }
  }
  return parts.length ? ` where ${parts.join(' and ')}` : '';
}

async function table(tx, method, target, params, body, wantsRows) {
  const values = [];
  const list = selectList(target, params.get('select'));
  if (method === 'GET') {
    const order = (params.get('order') ?? '').split(',').filter(Boolean).map((part) => {
      const [column, direction, nulls] = part.split('.');
      return `${name(column)} ${direction === 'desc' ? 'desc' : 'asc'}${nulls ? ` nulls ${nulls === 'nullsfirst' ? 'first' : 'last'}` : ''}`;
    }).join(', ');
    const limit = params.get('limit') ? ` limit ${Number(params.get('limit'))}` : '';
    const offset = params.get('offset') ? ` offset ${Number(params.get('offset'))}` : '';
    const sql = `select ${list} from ${name(target)}${where(params, values)}${order && ` order by ${order}`}${limit}${offset}`;
    return (await tx.query(`select coalesce(json_agg(t), '[]')::text as j from (${sql}) t`, values)).rows[0].j;
  }
  let sql;
  if (method === 'POST') {
    const rows = Array.isArray(body) ? body : [body];
    const columns = Object.keys(rows[0]);
    const names = columns.map(name).join(', ');
    values.push(JSON.stringify(rows));
    sql = `insert into ${name(target)} (${names}) select ${names} from json_populate_recordset(null::${name(target)}, $1::json)`;
  } else if (method === 'PATCH') {
    values.push(JSON.stringify(body));
    const sets = Object.keys(body).map((c) => `${name(c)} = (select ${name(c)} from json_populate_record(null::${name(target)}, $1::json))`);
    sql = `update ${name(target)} set ${sets.join(', ')}${where(params, values)}`;
  } else sql = `delete from ${name(target)}${where(params, values)}`;
  if (!wantsRows) { await tx.query(sql, values); return null; }
  const result = await tx.query(`${sql} returning ${list}`, values);
  return JSON.stringify(result.rows);
}

async function rpc(tx, fn, body) {
  const meta = (await tx.query('select proretset, prorettype::regtype::text as type from pg_proc where proname = $1', [fn])).rows[0];
  if (!meta) throw Object.assign(new Error(`Função ${fn} não existe`), { code: 'PGRST202' });
  const keys = Object.keys(body ?? {});
  const call = `${name(fn)}(${keys.map((key, i) => `${name(key)} := $${i + 1}`).join(', ')})`;
  const values = keys.map((key) => body[key]);
  if (meta.proretset) return (await tx.query(`select coalesce(json_agg(t), '[]')::text as j from ${call} t`, values)).rows[0].j;
  if (meta.type === 'void') { await tx.query(`select ${call}`, values); return null; }
  return (await tx.query(`select to_json(${call})::text as j`, values)).rows[0].j ?? 'null';
}

const encode = (data) => Buffer.from(JSON.stringify(data)).toString('base64url');
function session(email) {
  const now = Math.floor(Date.now() / 1000);
  const user = { id: UID, aud: 'authenticated', role: 'authenticated', email, app_metadata: {}, user_metadata: {}, created_at: '2026-12-23T00:00:00Z' };
  const token = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ sub: UID, email, exp: now + 86400, iat: now })}.${createHash('sha256').update(email).digest('base64url')}`;
  return { access_token: token, refresh_token: email, token_type: 'bearer', expires_in: 86400, expires_at: now + 86400, user };
}

async function answer(request, url, body) {
  if (url.pathname === '/auth/v1/token') {
    if (body.refresh_token) return [200, JSON.stringify(session(body.refresh_token))];
    if (body.password !== (passwords.get(body.email) ?? 'teste')) return [400, JSON.stringify({ code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' })];
    await bankOf(body.email);
    return [200, JSON.stringify(session(body.email))];
  }
  if (url.pathname === '/auth/v1/signup') {
    if (passwords.has(body.email)) return [422, JSON.stringify({ code: 422, error_code: 'user_already_exists', msg: 'User already registered' })];
    passwords.set(body.email, body.password);
    // E-mails que começam com "confirmar" imitam o Supabase com confirmação ligada.
    const fresh = session(body.email);
    return [200, JSON.stringify(body.email.startsWith('confirmar') ? fresh.user : fresh)];
  }
  if (url.pathname === '/auth/v1/recover') return [200, '{}'];
  if (url.pathname === '/auth/v1/logout') return [204, null];
  const token = (request.headers.authorization ?? '').split('.')[1];
  let email = null;
  try { email = JSON.parse(Buffer.from(token, 'base64url').toString()).email ?? null; } catch { /* visitante */ }
  if (url.pathname === '/auth/v1/user' && request.method === 'PUT' && email) passwords.set(email, body.password);
  if (url.pathname === '/auth/v1/user') return email ? [200, JSON.stringify(session(email).user)] : [401, '{}'];
  const db = await bankOf(email ?? 'visitante');
  const [, , , first, second] = url.pathname.split('/');
  const text = await db.transaction(async (tx) => {
    await tx.query(`select set_config('request.uid', $1, true)`, [email ? UID : '']);
    await tx.exec(`set local role ${email ? 'authenticated' : 'anon'}`);
    if (first === 'rpc') return rpc(tx, second, body);
    return table(tx, request.method, first, url.searchParams, body, (request.headers.prefer ?? '').includes('return=representation'));
  });
  if ((request.headers.accept ?? '').includes('pgrst.object')) {
    const rows = JSON.parse(text);
    if (Array.isArray(rows)) {
      if (rows.length !== 1) return [406, JSON.stringify({ code: 'PGRST116', message: 'not a single row', details: `${rows.length} rows`, hint: null })];
      return [200, JSON.stringify(rows[0])];
    }
  }
  return text === null ? [204, null] : [200, text];
}

export function startBank(port) {
  return new Promise((resolve) => {
    const server = createServer(async (request, response) => {
      const headers = {
        'access-control-allow-origin': '*', 'access-control-allow-headers': '*, authorization, apikey, content-type, prefer, x-client-info, accept-profile, content-profile, x-supabase-api-version',
        'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS', 'content-type': 'application/json',
      };
      if (request.method === 'OPTIONS') return response.writeHead(204, headers).end();
      let raw = '';
      for await (const chunk of request) raw += chunk;
      try {
        const [status, text] = await answer(request, new URL(request.url, 'http://x'), raw ? JSON.parse(raw) : {});
        response.writeHead(status, headers).end(text ?? undefined);
      } catch (error) {
        const status = error.code === '42501' ? 403 : 400;
        response.writeHead(status, headers).end(JSON.stringify({ code: error.code ?? 'XX000', message: error.message, details: error.detail ?? null, hint: error.hint ?? null }));
      }
    });
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}
