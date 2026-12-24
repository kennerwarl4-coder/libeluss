import { useState } from 'react';
import { Navigate, useSearchParams } from 'react-router';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Field';
import { askNewPassword, saveNewPassword, signIn, signUp, useRecovering, useSession } from '@/lib/session';

type Mode = 'enter' | 'create' | 'forgot' | 'renew';

const texts: Record<Mode, { title: string; button: string; sending: string }> = {
  enter: { title: 'Entrar', button: 'Entrar', sending: 'Entrando' },
  create: { title: 'Criar conta', button: 'Criar conta', sending: 'Criando' },
  forgot: { title: 'Esqueci a senha', button: 'Enviar link', sending: 'Enviando' },
  renew: { title: 'Nova senha', button: 'Salvar senha', sending: 'Salvando' },
};
const MIN = 8;

export function LoginPage() {
  const session = useSession();
  const recovering = useRecovering();
  const [params, setParams] = useSearchParams();
  const restoring = params.has('restaurar');
  const [chosen, setChosen] = useState<Mode>('enter');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  if (session && !recovering) return <Navigate to={restoring ? '/restaurar' : '/'} replace />;

  const mode = recovering ? 'renew' : chosen;
  const text = texts[mode];
  const isNew = mode === 'create' || mode === 'renew';

  function go(next: Mode) {
    setChosen(next);
    setPassword('');
    setError(null);
    setSent(null);
  }

  async function send(address: string): Promise<string | null> {
    if (mode === 'enter') return signIn(address, password);
    if (mode === 'renew') return saveNewPassword(password);
    if (mode === 'forgot') {
      const failure = await askNewPassword(address);
      if (!failure) setSent('Se este e-mail tiver conta, o link para trocar a senha chega em instantes.');
      return failure;
    }
    const result = await signUp(address, password);
    if (!result.error && result.confirm) setSent('Conta criada. Abra o link que enviamos ao seu e-mail e depois entre.');
    return result.error;
  }

  async function submit() {
    if (sending) return;
    const address = email.trim();
    if (mode !== 'renew' && !address) return setError('Preencha o e-mail.');
    if (mode !== 'forgot' && !password) return setError('Preencha a senha.');
    if (isNew && password.length < MIN) return setError(`Use pelo menos ${MIN} caracteres.`);
    setSending(true);
    setError(null);
    setError(await send(address));
    setSending(false);
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 px-6">
      <h1 className="text-center text-title">{text.title}</h1>
      {restoring && <p className="text-center">Entre para escolher o arquivo da cópia.</p>}
      {sent ? (
        <p role="status" className="text-center">
          {sent}
        </p>
      ) : (
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          {mode !== 'renew' && (
            <TextField
              label="E-mail"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={mode === 'forgot' ? error : null}
            />
          )}
          {mode !== 'forgot' && (
            <TextField
              label="Senha"
              type="password"
              autoComplete={isNew ? 'new-password' : 'current-password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={error}
            />
          )}
          <Button kind="main" type="submit" sending={sending && text.sending}>
            {text.button}
          </Button>
        </form>
      )}
      {mode === 'enter' && (
        <div className="flex justify-center gap-3">
          <Button kind="quiet" onClick={() => go('create')}>
            Criar conta
          </Button>
          <Button kind="quiet" onClick={() => go('forgot')}>
            Esqueci a senha
          </Button>
        </div>
      )}
      {(mode === 'enter' || mode === 'create') && (
        <button
          type="button"
          onClick={() => setParams(restoring ? {} : { restaurar: '1' }, { replace: true })}
          className="min-h-11 self-center text-second text-pencil underline underline-offset-4"
        >
          {restoring ? 'Entrar sem restaurar' : 'Restaurar uma cópia'}
        </button>
      )}
      {(mode === 'create' || mode === 'forgot') && (
        <Button kind="quiet" className="self-center" onClick={() => go('enter')}>
          Já tenho conta
        </Button>
      )}
    </main>
  );
}
