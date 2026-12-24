import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { Button } from '@/components/ui/Button';
import { queryClient, useAction } from '@/lib/queries';
import { importAll } from '@/lib/rpc-planning';
import type { Backup } from '@/lib/rpc-tasks';
import { signOut, useSession } from '@/lib/session';

/** Fica fora da moldura: abrir o dia criaria uma operação nova, e a cópia só entra em projeto vazio. */
export function RestorePage() {
  const session = useSession();
  const navigate = useNavigate();
  const [backup, setBackup] = useState<Backup | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const restore = useAction(
    (file: Backup) => importAll(file),
    'backup',
    () => {
      queryClient.clear();
      void navigate('/hoje', { replace: true });
    },
  );
  if (session === undefined) return null;
  if (session === null) return <Navigate to="/entrar?restaurar=1" replace />;

  async function read(file: File | undefined) {
    setBackup(null);
    setProblem(null);
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as Partial<Backup>;
      if (typeof parsed.version !== 'number' || !parsed.workspace || !parsed.data) throw new Error('formato');
      setBackup(parsed as Backup);
    } catch {
      setProblem('Este arquivo não é uma cópia deste sistema. Escolha o que começa com "operacao-".');
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-6">
      <h1 className="text-center text-title">Restaurar uma cópia</h1>
      <p>Só funciona em um projeto vazio. Tudo volta como estava no dia da cópia.</p>
      <label className="flex flex-col gap-2">
        <span className="text-second text-pencil">Arquivo da cópia</span>
        <input type="file" accept="application/json,.json" onChange={(event) => void read(event.target.files?.[0])} className="min-h-11" />
      </label>
      {backup && (
        <p role="status">
          Cópia de {new Date(backup.exported_at).toLocaleDateString('pt-BR')}, com {backup.data.offers?.length ?? 0} ofertas e{' '}
          {backup.data.transactions?.length ?? 0} movimentações.
        </p>
      )}
      <p role="alert" className="text-red empty:hidden">
        {problem ?? restore.error?.message}
      </p>
      <Button kind="main" disabled={!backup} sending={restore.sending && 'Restaurando'} onClick={() => backup && restore.run(backup)}>
        Restaurar
      </Button>
      <div className="flex justify-center gap-3">
        <Button kind="quiet" onClick={() => void navigate('/hoje')}>
          Não restaurar
        </Button>
        <Button kind="quiet" onClick={() => void signOut()}>
          Sair
        </Button>
      </div>
    </main>
  );
}
