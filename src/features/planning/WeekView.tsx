import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { TaskDialog } from '@/components/app/TaskDialog';
import { useTaskMove } from '@/components/app/useTaskMove';
import { Button } from '@/components/ui/Button';
import { Struck } from '@/components/ui/List';
import { Loaded } from '@/components/ui/Loaded';
import { Menu } from '@/components/ui/Menu';
import { SectionTitle } from '@/components/ui/Sheet';
import { addDays, formatShort, mondayOf, weekdayOf } from '@/lib/date';
import { useDay } from '@/lib/day';
import { wasValid } from '@/lib/planning';
import { reviewsQuery } from '@/lib/queries-planning';
import { looseTasksQuery, prioritiesQuery, tasksQuery } from '@/lib/queries-tasks';
import { isOpen, type PlannedTask } from '@/lib/today';

export function WeekView() {
  const today = useDay();
  const [params, setParams] = useSearchParams();
  const asked = params.get('segunda');
  const monday = mondayOf(asked && /^\d{4}-\d{2}-\d{2}$/.test(asked) ? asked : today);
  const days = Array.from({ length: 7 }, (_, index) => addDays(monday, index));
  const sunday = addDays(monday, 6);
  const planned = useQuery(tasksQuery(monday, sunday));
  const loose = useQuery(looseTasksQuery);
  const { data: reviews = [] } = useQuery(reviewsQuery);
  const { data: priorities = [] } = useQuery(prioritiesQuery);
  const moves = useTaskMove();
  const [adding, setAdding] = useState<string | null>();

  const go = (day: string) => setParams({ ver: 'semana', segunda: day }, { replace: true });
  // Ao mover, a linha muda de dia antes da releitura; por isso as duas leituras são vistas juntas.
  const all = [...new Map([...(planned.data ?? []), ...(loose.data ?? [])].map((task) => [task.id, task])).values()];
  const column = (day: string | null) => all.filter((task) => task.planned_for === day);
  const cards = (tasks: PlannedTask[]) =>
    tasks.map((task) => <Card key={task.id} task={task} days={days} today={today} moves={moves} />);

  return (
    <div className="flex flex-col gap-8">
      {priorities.length > 0 && (
        <section className="flex flex-col gap-2">
          <SectionTitle>Prioridades da semana</SectionTitle>
          <ol className="list-inside list-decimal">
            {priorities.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ol>
        </section>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button kind="quiet" onClick={() => go(addDays(monday, -7))}>
          Semana anterior
        </Button>
        <p>
          {formatShort(monday)} a {formatShort(sunday)}
        </p>
        <Button kind="quiet" onClick={() => go(addDays(monday, 7))}>
          Próxima semana
        </Button>
      </div>
      <Loaded query={planned} rows={7}>
        {() => (
          <div className="grid border-t lg:grid-cols-8 lg:border-l">
            {days.map((day) => {
              const valid = day < today && wasValid(day, reviews, all);
              return (
                <section key={day} aria-label={weekdayOf(day)} className={`min-w-0 border-b p-2 lg:min-h-64 lg:border-r ${day === today ? 'bg-paper-mark' : ''}`}>
                  <h3 className={day === today ? 'underline underline-offset-4' : ''}>
                    {weekdayOf(day)} <span className="text-second text-pencil">{formatShort(day)}</span>
                  </h3>
                  {day < today && <p className="text-min text-pencil">{valid ? '✓ dia válido' : '– não válido'}</p>}
                  <ul>{cards(column(day))}</ul>
                  {day >= today && <Add label={`Nova em ${weekdayOf(day)}`} onClick={() => setAdding(day)} />}
                </section>
              );
            })}
            <section aria-label="Sem dia" className="min-w-0 border-b p-2 lg:min-h-64 lg:border-r">
              <h3>Sem dia</h3>
              <ul>{cards(column(null))}</ul>
              <Add label="Nova sem dia" onClick={() => setAdding(null)} />
            </section>
          </div>
        )}
      </Loaded>
      {adding !== undefined && <TaskDialog day={adding} onClose={() => setAdding(undefined)} />}
      {moves.dialog}
    </div>
  );
}

function Add({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="min-h-11 text-second text-pencil underline underline-offset-4 hov:bg-paper-mark">
      Nova
    </button>
  );
}

type CardProps = { task: PlannedTask; days: string[]; today: string; moves: ReturnType<typeof useTaskMove> };

function Card({ task, days, today, moves }: CardProps) {
  const open = isOpen(task);
  const targets = [...new Set([today, ...days, addDays(days[6] ?? today, 1)])].filter((day) => day >= today && day !== task.planned_for);
  return (
    <li className="flex items-start justify-between gap-2 border-b py-2 last:border-b-0 lg:flex-col">
      <div className="min-w-0">
        <p className="wrap-anywhere">{open ? task.title : <Struck>{task.title}</Struck>}</p>
        <p className="text-min text-pencil">
          {task.kind === 'entrega' ? (task.is_main ? 'entrega principal' : 'entrega') : 'tarefa'}
          {task.status === 'bloqueada' && <span className="text-red">, bloqueada</span>}
        </p>
      </div>
      {open && (
        <Menu
          label="Mover"
          items={[
            ...targets.map((day) => ({ label: `${weekdayOf(day)}, ${formatShort(day)}`, onSelect: () => void moves.move(task, day) })),
            ...(task.planned_for ? [{ label: 'Sem dia', onSelect: () => void moves.move(task, null) }] : []),
            { label: 'Cancelar', danger: true, onSelect: () => void moves.cancel(task) },
          ]}
        />
      )}
    </li>
  );
}
