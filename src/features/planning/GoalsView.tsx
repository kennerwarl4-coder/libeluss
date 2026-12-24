import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { controlClass } from '@/components/ui/control';
import { Empty } from '@/components/ui/Feedback';
import { List, Row, Struck, Tag } from '@/components/ui/List';
import { Loaded } from '@/components/ui/Loaded';
import { Menu } from '@/components/ui/Menu';
import { SectionTitle } from '@/components/ui/Sheet';
import { formatDay } from '@/lib/date';
import { useDay } from '@/lib/day';
import { notify } from '@/lib/notify';
import { formatGoal, goalStatus, pace, type Goal } from '@/lib/planning';
import { useAction } from '@/lib/queries';
import { goalsQuery } from '@/lib/queries-planning';
import { updateGoal } from '@/lib/rpc-planning';
import { GoalDialog } from './GoalDialog';

type Editing = { kind: Goal['kind']; goal?: Goal };

export function GoalsView() {
  const goals = useQuery(goalsQuery);
  const [editing, setEditing] = useState<Editing | null>(null);
  return (
    <Loaded query={goals} rows={4}>
      {(rows) => {
        const active = rows.filter((goal) => goal.status === 'ativa');
        const metas = active.filter((goal) => goal.kind === 'meta');
        const marks = active.filter((goal) => goal.kind === 'marco');
        const ended = rows.filter((goal) => goal.status !== 'ativa');
        const edit = (goal: Goal) => setEditing({ kind: goal.kind, goal });
        return (
          <div className="flex flex-col gap-8">
            <section className="flex flex-col items-start gap-3">
              <SectionTitle>Metas</SectionTitle>
              {metas.length === 0 ? <Empty>Nenhuma meta ativa</Empty> : <Goals rows={metas} onEdit={edit} />}
              <Button onClick={() => setEditing({ kind: 'meta' })}>Nova meta</Button>
            </section>
            <section className="flex flex-col items-start gap-3">
              <SectionTitle>Marcos</SectionTitle>
              {marks.length === 0 ? <Empty>Nenhum marco aberto</Empty> : <Goals rows={marks} onEdit={edit} />}
              <Button onClick={() => setEditing({ kind: 'marco' })}>Novo marco</Button>
            </section>
            {ended.length > 0 && (
              <section className="flex flex-col gap-3">
                <SectionTitle>Encerrados</SectionTitle>
                <div className="w-full">
                  <List label="Encerrados">
                    {ended.map((goal) => (
                      <Row
                        key={goal.id}
                        title={goal.status === 'concluida' ? <Struck>{goal.title}</Struck> : goal.title}
                        detail={goal.criterion}
                        action={<Tag tone={goal.status === 'concluida' ? 'green' : 'pencil'}>{goalStatus[goal.status].toLowerCase()}</Tag>}
                      />
                    ))}
                  </List>
                </div>
              </section>
            )}
            {editing && <GoalDialog {...editing} goals={rows} onClose={() => setEditing(null)} />}
          </div>
        );
      }}
    </Loaded>
  );
}

function Goals({ rows, onEdit }: { rows: Goal[]; onEdit: (goal: Goal) => void }) {
  const today = useDay();
  const end = useAction(
    ({ id, status }: { id: string; status: Goal['status'] }) => updateGoal(id, { status }),
    'goal',
  );
  function finish(id: string, status: Goal['status']) {
    const undo = () => void end.runAsync({ id, status: 'ativa' }).catch(() => undefined);
    end.runAsync({ id, status }).then(
      () => notify(goalStatus[status], undo),
      () => undefined,
    );
  }
  return (
    <div className="w-full">
      <List label={rows[0]?.kind === 'meta' ? 'Metas ativas' : 'Marcos abertos'}>
        {rows.map((goal) => (
          <Row
            key={goal.id}
            title={goal.title}
            detail={
              goal.kind === 'marco' ? (
                <>
                  <span className={goal.due_on < today ? 'text-red' : ''}>{formatDay(goal.due_on, today)}</span>. {goal.criterion}
                </>
              ) : (
                <>
                  {formatGoal(goal, goal.current_value)} de {formatGoal(goal, goal.target_value)}, até {formatDay(goal.due_on, today)}: {pace(goal, today)}
                  <span className="block">{goal.criterion}</span>
                </>
              )
            }
            action={
              <>
                {goal.kind === 'meta' && goal.metric === 'manual' && <Manual key={goal.manual_value} goal={goal} />}
                {goal.kind === 'marco' && (
                  <Button aria-label={`Concluir: ${goal.title}`} onClick={() => finish(goal.id, 'concluida')}>
                    Concluir
                  </Button>
                )}
                <Menu
                  label="Mais"
                  items={[
                    { label: 'Editar', onSelect: () => onEdit(goal) },
                    ...(goal.kind === 'meta' ? [{ label: 'Encerrar como concluída', onSelect: () => finish(goal.id, 'concluida') }] : []),
                    { label: 'Encerrar como não atingida', onSelect: () => finish(goal.id, 'nao_atingida') },
                    { label: 'Cancelar', danger: true, onSelect: () => finish(goal.id, 'cancelada') },
                  ]}
                />
              </>
            }
          />
        ))}
      </List>
      <p role="alert" className="text-red empty:hidden">
        {end.error?.message}
      </p>
    </div>
  );
}

/** Só o indicador manual tem campo. Os outros são contados pelo banco. */
function Manual({ goal }: { goal: Goal }) {
  const [text, setText] = useState(goal.manual_value === null ? '' : String(goal.manual_value).replace('.', ','));
  const save = useAction((value: number | null) => updateGoal(goal.id, { manual_value: value }), 'goal');
  const value = text.trim() === '' ? null : Number(text.trim().replace(',', '.'));
  const bad = value !== null && !Number.isFinite(value);
  const commit = () => {
    if (!bad && value !== goal.manual_value) save.push(value);
  };
  return (
    <label className="flex items-center gap-2 text-second text-pencil">
      Valor atual
      <input
        aria-label={`Valor atual de ${goal.title}`}
        inputMode="decimal"
        value={text}
        aria-invalid={bad || save.error ? true : undefined}
        onChange={(event) => setText(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => event.key === 'Enter' && commit()}
        className={`${controlClass} w-24! text-right`}
      />
    </label>
  );
}
