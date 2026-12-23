import type { Session } from '@supabase/supabase-js';
import { useSyncExternalStore } from 'react';
import { queryClient } from './queries';
import { supabase } from './supabase';

// undefined enquanto o aparelho ainda não respondeu se há sessão guardada.
let current: Session | null | undefined;
const listeners = new Set<() => void>();

supabase.auth.onAuthStateChange((_event, session) => {
  current = session;
  if (!session) queryClient.clear();
  for (const listener of listeners) listener();
});

export function useSession() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
  );
}

export async function signIn(email: string, password: string): Promise<string | null> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (!error) return null;
  return error.code === 'invalid_credentials' ? 'E-mail ou senha não conferem.' : 'Não entrou. Tente de novo.';
}

export const signOut = () => supabase.auth.signOut({ scope: 'local' });
