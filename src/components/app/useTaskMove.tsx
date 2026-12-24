import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { TextField } from '@/components/ui/Field';
import { List, Row } from '@/components/ui/List';
import { Loaded } from '@/components/ui/Loaded';
import { formatDay } from '@/lib/date';
import { useDay } from '@/lib/day';
import { notify } from '@/lib/notify';
import { tasksQuery } from '@/lib/queries-tasks';
import { addTask, setTaskStatus } from '@/lib/rpc-tasks';
import { isOpen } from '@/lib/today';
import { useTasks } from '@/lib/useTasks';

type Task = { id: string; title: string; offer_id?: string | null };
type Refusal = { task: Task; to: string; code: string };

/** Muda o dia de uma tarefa. Se o banco recusar, abre a saída certa: trocar uma entrega ou decidir o adiamento. */
export function useTaskMove() {
  const tasks = useTasks();
  const today = useDay();
  const [refusal, setRefusal] = useState<Refusal | null>(null);

  async function move(task: Task, to: string | null) {
    const error = await tasks.move(task.id, to);
    if (!error) {
      setRefusal(null);
      notify(to ? `Ficou para ${formatDay(to, today)}` : 'Voltou para a semana, sem dia');
    } else if (to && ['LIMITE_ENTREGAS', 'ADIAMENTOS'].includes(error.code)) setRefusal({ task, to, code: error.code });
    else notify(error.message);
  }
  async function cancel(task: Task) {
    const error = await tasks.cancel(task.id);
    setRefusal(null);
    if (error) notify(error.message);
    else notify('Cancelada', () => void tasks.reopen(task.id));
  }

  const close = () => setRefusal(null);
  const dialog =
    refusal?.code === 'LIMITE_ENTREGAS' ? (
      <Dialog title="Este dia já tem 3 entregas" description={`Tire uma para caber "${refusal.task.title}".`} onClose={close}>
        <FreeSlot day={refusal.to} onFree={() => void move(refusal.task, refusal.to)} />
      </Dialog>
    ) : refusal ? (
      <SplitDialog {...refusal} onClose={close} onWeek={() => void move(refusal.task, null)} onCancel={() => void cancel(refusal.task)} />
    ) : null;
  return { move, cancel, dialog };
}

/** As entregas abertas de um dia cheio, para tirar uma. */
export function FreeSlot({ day, onFree }: { day: string; onFree?: () => void }) {
  const tasks = useTasks();
  const query = useQuery({ ...tasksQuery(day, day), staleTime: 0 });
  async function free(work: Promise<Error | null>) {
    const error = await work;
    if (error) notify(error.message);
    else onFree?.();
  }
  return (
    <Loaded query={query}>
      {(rows) => (
        <List label="Entregas deste dia">
          {rows
            .filter((row) => row.kind === 'entrega' && row.planned_for === day)
            .map((row) => (
              <Row
                key={row.id}
                title={row.title}
                detail={isOpen(row) ? undefined : 'Já concluída'}
                action={
                  isOpen(row) && (
                    <>
                      <Button aria-label={`Mandar para a semana: ${row.title}`} onClick={() => void free(tasks.move(row.id, null))}>
                        Semana
                      </Button>
                      <Button kind="danger" aria-label={`Cancelar: ${row.title}`} onClick={() => void free(tasks.cancel(row.id))}>
                        Cancelar
                      </Button>
                    </>
                  )
                }
              />
            ))}
        </List>
      )}
    </Loaded>
  );
}

type SplitProps = Refusal & { onClose: () => void; onWeek: () => void; onCancel: () => void };

function SplitDialog({ task, to, onClose, onWeek, onCancel }: SplitProps) {
  const tasks = useTasks();
  const today = useDay();
  const [first, setFirst] = useState('');
  const [rest, setRest] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function split() {
    if (!first.trim() || !rest.trim()) return setError('Escreva as duas partes.');
    const base = { kind: 'entrega' as const, offer_id: task.offer_id ?? null };
    const refused = await tasks.attempt(async () => {
      await addTask({ ...base, title: first.trim(), planned_for: to });
      await addTask({ ...base, title: rest.trim(), planned_for: null });
      await setTaskStatus(task.id, 'cancelada');
    });
    if (refused) return setError(refused.message);
    notify('Dividida em duas');
    onClose();
  }

  return (
    <Dialog
      title="Terceiro adiamento"
      description={`"${task.title}" já mudou de dia duas vezes. Divida, devolva para a semana ou cancele.`}
      onClose={onClose}
      submit="Dividir em duas"
      onSubmit={() => void split()}
      error={error}
      dirty={Boolean(first.trim() || rest.trim())}
    >
      <TextField label={`Parte menor, para ${formatDay(to, today)}`} value={first} onChange={(event) => setFirst(event.target.value)} />
      <TextField label="O resto, para a semana" value={rest} onChange={(event) => setRest(event.target.value)} />
      <div className="flex flex-wrap gap-3">
        <Button onClick={onWeek}>Devolver para a semana</Button>
        <Button kind="danger" onClick={onCancel}>
          Cancelar a entrega
        </Button>
      </div>
    </Dialog>
  );
}
