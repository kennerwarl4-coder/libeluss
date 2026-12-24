// Metas, marcos e revisões: formatos e textos. Os valores atuais vêm calculados do banco.
import { countDays, daysBetween } from './date';
import type { Cash, Result, Verdict } from './finance';
import { formatMoney } from './money';
import type { DayAnswers } from './rpc-tasks';
import type { Moved, PlannedTask } from './today';

export const metricLabel = {
  manual: 'Eu mesmo atualizo',
  ofertas_validadas: 'Ofertas validadas',
  vereditos: 'Vereditos no período',
  dias_validos: 'Dias válidos',
  reserva: 'Reserva',
  lucro_medio_30d: 'Lucro médio por dia, 30 dias',
};
export type GoalMetric = keyof typeof metricLabel;
export const goalStatus = { ativa: 'Ativa', concluida: 'Concluída', nao_atingida: 'Não atingida', cancelada: 'Cancelada' };

export type Goal = {
  id: string;
  kind: 'meta' | 'marco';
  title: string;
  metric: GoalMetric;
  target_value: number | null;
  manual_value: number | null;
  current_value: number | null;
  unit: string;
  starts_on: string;
  due_on: string;
  criterion: string;
  status: keyof typeof goalStatus;
};

export const isMoneyGoal = (metric: GoalMetric) => metric === 'reserva' || metric === 'lucro_medio_30d';
export function formatGoal(goal: Pick<Goal, 'metric' | 'unit'>, value: number | null): string {
  if (value === null) return 'sem dados';
  if (isMoneyGoal(goal.metric)) return formatMoney(Math.round(value));
  return `${value.toLocaleString('pt-BR')}${goal.unit ? ` ${goal.unit}` : ''}`;
}

/** "faltam 2 em 40 dias" */
export function pace(goal: Goal, today: string): string {
  const left = (goal.target_value ?? 0) - (goal.current_value ?? 0);
  if (left <= 0) return 'alvo atingido';
  const verb = left === 1 && !isMoneyGoal(goal.metric) ? 'falta' : 'faltam';
  const days = daysBetween(today, goal.due_on);
  if (days < 0) return `prazo passou, ${verb} ${formatGoal(goal, left)}`;
  return `${verb} ${formatGoal(goal, left)} em ${countDays(days)}`;
}

const LIMIT = 3;
const month = (day: string) => day.slice(0, 7);
/** Metas ativas que dividem algum mês com o período, quando já lotam. Marcos não contam. */
export function goalsInTheWay(goals: readonly Goal[], from: string, to: string, except?: string): Goal[] {
  const found = goals.filter(
    (goal) =>
      goal.kind === 'meta' &&
      goal.status === 'ativa' &&
      goal.id !== except &&
      month(goal.starts_on) <= month(to) &&
      month(from) <= month(goal.due_on),
  );
  return found.length >= LIMIT ? found : [];
}

export type WeekAnswers = { erro: string; melhorar: string; parar: string; prioridades: string[] };
export type WeekNumbers = {
  result: Result;
  cash: Cash;
  previous_cash: Cash | null;
  valid_days: number;
  deliveries: number;
  moved: number;
  system: number;
  produced: { title: string; proof: string; moved: Moved }[];
  stages: { code: string; name: string; change: [string, string] }[];
  verdicts: { code: string; verdict: Verdict; suggested: string | null; recovery: number | null }[];
  overrides: string[];
};
export type Review = {
  id: string;
  kind: 'diaria' | 'semanal' | 'mensal';
  starts_on: string;
  completed_at: string | null;
  answers: Partial<DayAnswers & WeekAnswers>;
};

/** Dia válido: fechado e com pelo menos uma entrega concluída nele. A regra oficial é valid_days(), no banco. */
export const wasValid = (day: string, reviews: readonly Review[], tasks: readonly PlannedTask[]) =>
  reviews.some((review) => review.kind === 'diaria' && review.starts_on === day && review.completed_at !== null) &&
  tasks.some((task) => task.kind === 'entrega' && task.completed_on === day);
