import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTaskMove } from '@/components/app/useTaskMove';
import { Button } from '@/components/ui/Button';
import { TextArea, TextField } from '@/components/ui/Field';
import { List, Row } from '@/components/ui/List';
import { Loaded } from '@/components/ui/Loaded';
import { SectionTitle } from '@/components/ui/Sheet';
import { addDays } from '@/lib/date';
import { notify } from '@/lib/notify';
import { useAction } from '@/lib/queries';
import { dayAnswersQuery, tasksQuery } from '@/lib/queries-tasks';
import { closeDay } from '@/lib/rpc-tasks';
import { isOpen, type Today } from '@/lib/today';
import { useTasks } from '@/lib/useTasks';

export function Closing({ today, startOpen }: { today: Today; startOpen: boolean }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <section className="flex flex-col items-start gap-4">
      <SectionTitle>Fechamento</SectionTitle>
      {today.closed ? (
        <Closed today={today} />
      ) : open ? (
        <CloseForm today={today} asked={!startOpen} />
      ) : (
        <Button id="abrir-fechamento" onClick={() => setOpen(true)}>
          Fechar o dia
        </Button>
      )}
    </section>
  );
}

function CloseForm({ today, asked }: { today: Today; asked: boolean }) {
  const tasks = useTasks();
  const [more, setMore] = useState(false);
  const { move, cancel, dialog } = useTaskMove();
  const finished = today.deliveries.filter((row) => row.status === 'concluida').map((row) => row.title);
  const [done, setDone] = useState<string>();
  const [difficulty, setDifficulty] = useState('');
  const [next, setNext] = useState('');
  const tomorrow = addDays(today.day, 1);
  const saiu = done ?? finished.join('\n');
  const close = useAction(
    () => closeDay({ saiu: saiu.trim(), dificuldade: difficulty.trim(), proxima: next.trim() }),
    'close',
    () => {
      notify('Dia fechado');
      // Se amanhã já tem principal, o banco recusa e nada muda.
      if (next.trim()) void tasks.add({ kind: 'entrega', title: next.trim(), offer_id: null, planned_for: tomorrow, is_main: true });
    },
  );
  // Entrega aberta, de hoje ou atrasada, precisa de destino antes.
  const waiting = [...today.late.filter((row) => row.kind === 'entrega'), ...today.deliveries.filter(isOpen)];

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4 bg-paper p-2">
      {waiting.length > 0 && (
        <div>
          <p>Antes de fechar, decida o que não saiu.</p>
          <List label="Entregas sem destino">
            {waiting.map((row) => (
              <Row
                key={row.id}
                title={row.title}
                action={
                  <>
                    <Button aria-label={`Amanhã: ${row.title}`} onClick={() => void move(row, tomorrow)}>
                      Amanhã
                    </Button>
                    <Button aria-label={`Semana: ${row.title}`} onClick={() => void move(row, null)}>
                      Semana
                    </Button>
                    <Button kind="danger" aria-label={`Cancelar: ${row.title}`} onClick={() => void cancel(row)}>
                      Cancelar
                    </Button>
                  </>
                }
              />
            ))}
          </List>
        </div>
      )}
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (waiting.length === 0) close.run(undefined);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) event.currentTarget.requestSubmit();
        }}
      >
        <TextField
          id="proxima-entrega"
          label="Primeira entrega de amanhã, se já souber"
          autoFocus={asked}
          autoComplete="off"
          value={next}
          onChange={(event) => setNext(event.target.value)}
        />
        {more ? (
          <>
            <TextArea label="O que saiu" rows={Math.max(finished.length, 2)} value={saiu} onChange={(event) => setDone(event.target.value)} />
            <TextArea label="Qual foi a dificuldade" rows={2} value={difficulty} onChange={(event) => setDifficulty(event.target.value)} />
          </>
        ) : (
          <button type="button" onClick={() => setMore(true)} className="min-h-11 self-start text-pencil underline underline-offset-4">
            Anotar como foi o dia
          </button>
        )}
        <p role="alert" className="text-red empty:hidden">
          {close.error?.message}
        </p>
        <Button kind="main" type="submit" className="self-start" disabled={waiting.length > 0} sending={close.sending && 'Salvando'}>
          Fechar o dia
        </Button>
      </form>
      {dialog}
    </div>
  );
}

function Closed({ today }: { today: Today }) {
  const tasks = useTasks();
  const tomorrow = addDays(today.day, 1);
  const answers = useQuery(dayAnswersQuery(today.day));
  const plans = useQuery(tasksQuery(tomorrow, tomorrow));
  const next = answers.data?.proxima;

  async function prepare(title: string) {
    const error = await tasks.add({ kind: 'entrega', title, offer_id: null, planned_for: tomorrow, is_main: true });
    notify(error ? error.message : 'Amanhã está preparado');
  }

  return (
    <div className="flex flex-col items-start gap-3 bg-paper pr-3">
      <p>Dia fechado.</p>
      <Loaded query={plans} rows={1}>
        {(rows) => {
          const deliveries = rows.filter((row) => row.kind === 'entrega' && row.planned_for === tomorrow);
          const first = deliveries[0];
          return (
            <>
              <p className="text-second text-pencil">
                {first ? `Primeira entrega de amanhã: ${first.title}` : 'Nenhuma entrega para amanhã'}
              </p>
              {next && !deliveries.some((row) => row.is_main || row.title === next) && (
                <Button kind="main" onClick={() => void prepare(next)}>
                  Preparar amanhã: {next}
                </Button>
              )}
            </>
          );
        }}
      </Loaded>
    </div>
  );
}
