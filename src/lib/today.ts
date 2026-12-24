// A tela Hoje inteira vem do banco em uma chamada. Aqui ficam os formatos e os nomes.
import type { Stage } from './domain';
import type { Cash } from './finance';

export type TaskStatus = 'a_fazer' | 'fazendo' | 'bloqueada' | 'concluida' | 'cancelada';
export type TaskKind = 'entrega' | 'tarefa' | 'rotina';
export const movedLabel = { etapa: 'Etapa', dinheiro: 'Dinheiro', meta: 'Meta', nada: 'Nada' };
export type Moved = keyof typeof movedLabel;

export type Delivery = {
  id: string;
  title: string;
  is_main: boolean;
  status: TaskStatus;
  proof: string | null;
  moved: Moved | null;
  blocker: string | null;
  postponed: number;
  offer_id: string | null;
  code: string | null;
};
export type Chore = { id: string; title: string; kind: TaskKind; status: TaskStatus; offer_id: string | null };
export type Late = { id: string; title: string; kind: TaskKind; planned_for: string; postponed: number };
export type Alert = { severity: number; kind: string; title: string; offer_id: string | null; action: string };
export type Yesterday = {
  offer_id: string;
  code: string;
  name: string;
  saved: boolean;
  orders: number | null;
  gross_cents: number | null;
};

export type Today = {
  day: string;
  closing_hour: number;
  day_goal: number;
  cash: Cash;
  contribution_7d: number | null;
  validated: number;
  alerts: Alert[];
  alerts_total: number;
  deliveries: Delivery[];
  tasks: Chore[];
  late: Late[];
  yesterday: Yesterday[];
  closed: boolean;
  week_valid: number;
  sidebar: { id: string; code: string; name: string; stage: Stage }[];
};

/** Tarefa vista fora da tela Hoje, com o dia. */
export type PlannedTask = {
  id: string;
  title: string;
  kind: TaskKind;
  status: TaskStatus;
  planned_for: string | null;
  is_main: boolean;
  offer_id: string | null;
  completed_on: string | null;
};

export const isOpen = (task: { status: TaskStatus }) => task.status !== 'concluida' && task.status !== 'cancelada';

const plural = (count: number, one: string, many: string) => (count === 1 ? `1 ${one}` : `${count} ${many}`);

/** "2 rotinas e 1 tarefa": só o que ainda falta. */
export function countChores(chores: readonly Pick<Chore, 'kind' | 'status'>[]): string {
  const left = chores.filter(isOpen);
  const routines = left.filter((chore) => chore.kind === 'rotina').length;
  const tasks = left.length - routines;
  const parts = [routines && plural(routines, 'rotina', 'rotinas'), tasks && plural(tasks, 'tarefa', 'tarefas')].filter(Boolean);
  return parts.join(' e ') || 'Nenhuma pendente';
}

/** Trecho depois do último @, enquanto a pessoa escolhe a oferta. null quando não há escolha em curso. */
export const offerSearch = (text: string) => /(?:^|\s)@([^@]*)$/.exec(text)?.[1] ?? null;
export const withoutOfferSearch = (text: string) => text.replace(/(^|\s)@[^@]*$/, '').trim();
