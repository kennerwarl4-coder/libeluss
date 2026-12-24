import { useQuery } from '@tanstack/react-query';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/ui/Feedback';
import { Sheet } from '@/components/ui/Sheet';
import { DayContext } from '@/lib/day';
import { toAppError } from '@/lib/errors';
import { todayQuery } from '@/lib/queries';
import { signOut, useRecovering, useSession } from '@/lib/session';
import { isConnected } from '@/lib/supabase';
import { AnnotateButton, SidebarLink } from './SidebarItems';

// Fora do carregamento inicial. A moldura busca logo depois de abrir, para o clique não esperar.
const loadQuickActions = () => import('./QuickActions');
const QuickActions = lazy(async () => ({ default: (await loadQuickActions()).QuickActions }));

/** Moldura do sistema: confere o acesso, abre o dia e mostra a barra. */
export function Shell() {
  const session = useSession();
  const recovering = useRecovering();
  if (!isConnected) return <Notice text="Falta ligar o banco. Preencha o arquivo .env.local e abra de novo." />;
  if (session === undefined) return null;
  if (session === null || recovering) return <Navigate to="/entrar" replace />;
  return <Frame />;
}

function Notice({ text, children }: { text: string; children?: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center gap-6 px-6 text-center">
      <p>{text}</p>
      {children}
    </main>
  );
}

function Frame() {
  const today = useQuery(todayQuery);
  const [annotating, setAnnotating] = useState(false);
  useEffect(() => {
    loadQuickActions().catch(() => undefined);
  }, []);

  if (today.isError && !today.data) {
    const denied = toAppError(today.error).code === 'SEM_ACESSO';
    return (
      <Notice text={denied ? 'Este sistema já tem dono.' : 'Não foi possível abrir o dia. Confira a conexão.'}>
        <div className="flex gap-3">
          {!denied && <Button onClick={() => void today.refetch()}>Tentar de novo</Button>}
          <Button kind="quiet" onClick={() => void signOut()}>
            Sair
          </Button>
        </div>
      </Notice>
    );
  }

  return (
    <DayContext value={today.data?.day ?? ''}>
      <div className="min-h-screen pb-16 md:pb-0 md:pl-20">
        <nav
          aria-label="Principal"
          className="fixed inset-x-0 bottom-0 z-20 flex border-t bg-paper-side md:inset-y-0 md:right-auto md:w-20 md:flex-col md:border-t-0 md:border-r md:py-4"
        >
          <SidebarLink icon="ofertas" label="Ofertas" to="/ofertas" />
          <AnnotateButton onClick={() => setAnnotating(true)} disabled={!today.data} />
          <SidebarLink icon="financas" label="Finanças" to="/financas" />
          <div className="flex flex-auto md:mt-auto md:flex-none">
            <SidebarLink icon="ajustes" label="Ajustes" to="/ajustes" />
          </div>
        </nav>
        <main>
          {today.data ? (
            <Outlet />
          ) : (
            <Sheet>
              <Loading rows={6} />
            </Sheet>
          )}
        </main>
      </div>
      <Suspense>{annotating && <QuickActions onClose={() => setAnnotating(false)} />}</Suspense>
    </DayContext>
  );
}
