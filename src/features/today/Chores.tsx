import { useState } from 'react';
import { TaskDialog } from '@/components/app/TaskDialog';
import { useTaskMove } from '@/components/app/useTaskMove';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Field';
import { Struck } from '@/components/ui/List';
import { Menu } from '@/components/ui/Menu';
import { SectionTitle } from '@/components/ui/Sheet';
import { addDays } from '@/lib/date';
import { notify } from '@/lib/notify';
import { countChores, type Chore, type Today } from '@/lib/today';
import { useTasks } from '@/lib/useTasks';

/** Rotinas e tarefas menores, recolhidas com a contagem. */
export function Chores({ today }: { today: Today }) {
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const { move, cancel, dialog } = useTaskMove();
  const tasks = useTasks();

  async function toggle(chore: Chore, done: boolean) {
    const error = await (done ? tasks.finish(chore.id) : tasks.reopen(chore.id));
    if (error) notify(error.message);
  }

  return (
    <section className="flex flex-col items-start gap-3">
      <SectionTitle>Tarefas menores</SectionTitle>
      <div className="flex flex-wrap items-center gap-x-6 bg-paper pr-3">
        {today.tasks.length > 0 && (
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="min-h-11 underline underline-offset-4">
            {countChores(today.tasks)}
          </button>
        )}
        <button type="button" onClick={() => setAdding(true)} className="min-h-11 text-pencil underline underline-offset-4">
          Nova tarefa
        </button>
      </div>
      {open && (
        <ul aria-label="Tarefas menores" className="w-full border-t bg-paper">
          {today.tasks.map((chore) => {
            const done = chore.status === 'concluida';
            return (
              <li key={chore.id} className="flex min-h-14 items-center justify-between gap-4 border-b px-3">
                <Checkbox
                  label={done ? <Struck>{chore.title}</Struck> : chore.title}
                  checked={done}
                  disabled={chore.id.startsWith('nova-')}
                  onChange={(event) => void toggle(chore, event.target.checked)}
                />
                {!done && chore.kind === 'tarefa' && !chore.id.startsWith('nova-') && (
                  <Menu
                    label="Mais"
                    items={[
                      { label: 'Amanhã', onSelect: () => void move(chore, addDays(today.day, 1)) },
                      { label: 'Semana, sem dia', onSelect: () => void move(chore, null) },
                      { label: 'Cancelar', danger: true, onSelect: () => void cancel(chore) },
                    ]}
                  />
                )}
              </li>
            );
          })}
          <li className="py-2">
            <Button kind="quiet" onClick={() => setOpen(false)}>
              Recolher
            </Button>
          </li>
        </ul>
      )}
      {adding && <TaskDialog onClose={() => setAdding(false)} />}
      {dialog}
    </section>
  );
}
