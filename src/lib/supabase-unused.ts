/**
 * Ocupa o lugar do tempo real e dos arquivos do Supabase, que este sistema não usa (PROMPT.md, seção 5).
 * O cliente oficial carrega os dois sempre; a troca em vite.config.ts tira esse peso da página.
 */
export class RealtimeClient {
  setAuth() {}
}

export class StorageClient {
  readonly unused = true;
}

export class StorageApiError extends Error {}
