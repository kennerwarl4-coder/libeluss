import { useQueryClient } from '@tanstack/react-query';
import type { AppError } from './errors';
import { notify } from './notify';
import { useAction } from './queries';
import { addTask, finishTask, planTask, setTaskStatus, type NewTask } from './rpc-tasks';
import { isOpen, type Moved, type PlannedTask, type TaskStatus, type Today } from './today';

type Patch = { status?: TaskStatus; proof?: string | null; moved?: Moved | null; blocker?: string | null; is_main?: boolean };

/**
 * Tarefas aparecem mudadas na hora e voltam ao que eram se o banco recusar.
 * Toda ação devolve a recusa, ou null quando deu certo.
 */
export function useTasks() {
  const client = useQueryClient();
  const action = useAction((work: () => Promise<unknown>) => work(), 'task');

  function show(today: (now: Today) => Today, list: (rows: PlannedTask[]) => PlannedTask[] = (rows) => rows) {
    // Uma leitura já a caminho traria o valor antigo de volta.
    void client.cancelQueries({ queryKey: ['today'] });
    void client.cancelQueries({ queryKey: ['tasks'] });
    client.setQueryData<Today>(['today'], (now) => now && today(now));
    client.setQueriesData<PlannedTask[]>({ queryKey: ['tasks'] }, (rows) => rows && list(rows));
  }

  async function attempt(work: () => Promise<unknown>): Promise<AppError | null> {
    try {
      await action.runAsync(work);
      return null;
    } catch (error) {
      void client.invalidateQueries({ queryKey: ['today'] });
      void client.invalidateQueries({ queryKey: ['tasks'] });
      return error as AppError;
    }
  }

  const change = <T extends { id: string }>(rows: T[], id: string, patch: Patch) =>
    rows.map((row) => (row.id === id ? { ...row, ...patch } : row));
  const drop = <T extends { id: string }>(rows: T[], id: string) => rows.filter((row) => row.id !== id);

  const patch = (id: string, values: Patch, work: () => Promise<unknown>) => {
    show(
      (now) => ({ ...now, deliveries: change(now.deliveries, id, values), tasks: change(now.tasks, id, values) }),
      (rows) => change(rows, id, values),
    );
    return attempt(work);
  };
  const leave = (now: Today, id: string): Today => ({
    ...now,
    deliveries: drop(now.deliveries, id),
    tasks: drop(now.tasks, id),
    late: drop(now.late, id),
  });

  const reopen = (id: string) =>
    patch(id, { status: 'a_fazer', proof: null, moved: null }, () => setTaskStatus(id, 'a_fazer'));

  return {
    patch,
    reopen,
    async add(task: NewTask, code: string | null = null) {
      // Ainda sem identificador do banco: a linha aparece, e as ações chegam com a releitura.
      const base = { id: `nova-${task.title}`, title: task.title, status: 'a_fazer' as const, offer_id: task.offer_id };
      show((now) => {
        if (task.planned_for !== now.day) return now;
        if (task.kind === 'tarefa') return { ...now, tasks: [...now.tasks, { ...base, kind: task.kind }] };
        const delivery = { ...base, is_main: Boolean(task.is_main), proof: null, moved: null, blocker: null, postponed: 0, code };
        return { ...now, deliveries: task.is_main ? [delivery, ...now.deliveries] : [...now.deliveries, delivery] };
      });
      return attempt(() => addTask(task));
    },
    async finish(id: string, proof: string | null = null, moved: Moved | null = null) {
      const error = await patch(id, { status: 'concluida', proof, moved }, () => finishTask(id, proof, moved));
      if (!error) notify('Concluída', () => void reopen(id));
      return error;
    },
    cancel(id: string) {
      show((now) => leave(now, id), (rows) => drop(rows, id));
      return attempt(() => setTaskStatus(id, 'cancelada'));
    },
    move(id: string, to: string | null) {
      show(
        (now) => (now.day === to && now.deliveries.some((row) => row.id === id && isOpen(row)) ? now : leave(now, id)),
        (rows) => rows.map((row) => (row.id === id ? { ...row, planned_for: to, is_main: false } : row)),
      );
      return attempt(() => planTask(id, to));
    },
    attempt,
  };
}
