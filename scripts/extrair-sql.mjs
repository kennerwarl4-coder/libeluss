import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const text = readFileSync('PROMPT.md', 'utf8').replace(/\r\n/g, '\n');
const cerca = '`'.repeat(3);
const bloco = new RegExp(`^${cerca}(?:sql|js) arquivo=(\\S+)\\n([\\s\\S]*?)^${cerca}$`, 'gm');
let n = 0;
for (const [, path, body] of text.matchAll(bloco)) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, body);
  console.log(path, body.split('\n').length - 1, 'linhas');
  n++;
}
if (n !== 7) { console.error(`Esperava 7 arquivos, achei ${n}`); process.exit(1); }
