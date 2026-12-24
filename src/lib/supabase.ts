import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

const url: string | undefined = import.meta.env.VITE_SUPABASE_URL;
const key: string | undefined = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

/** Falso enquanto o arquivo .env.local não tiver a URL e a chave pública. */
export const isConnected = Boolean(url && key);

export const supabase = createClient<Database>(url || 'http://localhost', key || 'sem-chave');
