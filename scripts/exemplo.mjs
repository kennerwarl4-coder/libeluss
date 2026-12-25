// Ofertas e valores de exemplo para os testes. É o primeiro acesso antigo, lido da migração 5.
// O sistema de verdade começa vazio (migração 6).
import { readFileSync } from 'node:fs';

export function exampleStart() {
  const sql = readFileSync('supabase/migrations/20261223000005_data.sql', 'utf8');
  const found = /create function bootstrap\(\)[\s\S]*?\nend \$\$;/.exec(sql);
  if (!found) throw new Error('Não achei o bootstrap na migração 5.');
  return found[0].replace('create function', 'create or replace function');
}
