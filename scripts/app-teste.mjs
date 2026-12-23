// Abre o sistema ligado ao banco de teste: http://localhost:5174
// Entre com qualquer e-mail e a senha "teste". Tudo some quando este comando é encerrado.
import { createServer } from 'vite';
import { startBank } from './banco-teste.mjs';

await startBank(54330);
process.env.VITE_SUPABASE_URL = 'http://127.0.0.1:54330';
process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'chave-de-teste';
// cacheDir próprio para não disputar arquivos com o servidor de desenvolvimento.
const vite = await createServer({ mode: 'teste', cacheDir: 'node_modules/.vite-teste', server: { port: 5174, strictPort: true } });
await vite.listen();
console.log('Banco de teste em http://localhost:5174 (qualquer e-mail, senha: teste)');
