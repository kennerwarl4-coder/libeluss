import type { Session } from '@supabase/supabase-js';
import { useSyncExternalStore } from 'react';
import { queryClient } from './queries';
import { supabase } from './supabase';

// undefined enquanto o aparelho ainda não respondeu se há sessão guardada.
let current: Session | null | undefined;
// Verdadeiro depois de abrir o link "esqueci a senha", até a senha nova ser salva.
let recovering = false;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((listener) => listener());

supabase.auth.onAuthStateChange((event, session) => {
  current = session;
  if (event === 'PASSWORD_RECOVERY') recovering = true;
  if (!session) {
    recovering = false;
    queryClient.clear();
  }
  tell();
});

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export const useSession = () => useSyncExternalStore(subscribe, () => current);
export const useRecovering = () => useSyncExternalStore(subscribe, () => recovering);

const messages: Record<string, string> = {
  invalid_credentials: 'E-mail ou senha não conferem.',
  email_not_confirmed: 'Confirme o e-mail primeiro. O link está na sua caixa de entrada.',
  user_already_exists: 'Este e-mail já tem conta.',
  email_exists: 'Este e-mail já tem conta.',
  signup_disabled: 'Novos cadastros estão desligados.',
  weak_password: 'Senha fraca. Use uma mais longa, com letras e números.',
  same_password: 'A senha nova precisa ser diferente da atual.',
  email_address_invalid: 'E-mail não aceito. Confira se está certo.',
  over_email_send_rate_limit: 'Muitos e-mails enviados. Espere uma hora e tente de novo.',
  over_request_rate_limit: 'Muitas tentativas. Espere alguns minutos.',
};
const explain = (error: { code?: string | undefined } | null) =>
  error && (messages[error.code ?? ''] ?? 'Não deu certo. Confira a conexão e tente de novo.');

const returnTo = () => `${window.location.origin}/entrar`;

export async function signIn(email: string, password: string) {
  return explain((await supabase.auth.signInWithPassword({ email, password })).error);
}

/** Sem erro e sem sessão, o Supabase mandou um link de confirmação por e-mail. */
export async function signUp(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: returnTo() } });
  // Com confirmação ligada, o Supabase não dá erro para e-mail repetido: devolve um usuário sem identidade.
  const repeated = !error && data.user?.identities?.length === 0;
  return { error: repeated ? 'Este e-mail já tem conta.' : explain(error), confirm: !error && !data.session };
}

export async function askNewPassword(email: string) {
  return explain((await supabase.auth.resetPasswordForEmail(email, { redirectTo: returnTo() })).error);
}

export async function saveNewPassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password });
  if (!error) {
    recovering = false;
    tell();
  }
  return explain(error);
}

export const signOut = () => supabase.auth.signOut({ scope: 'local' });
