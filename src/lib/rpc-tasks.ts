// Tarefas, entregas e fechamento do dia.
import { call, take } from './rpc';
import { supabase } from './supabase';
import type { Moved, TaskKind, TaskStatus, Today } from './today';

export const openDay = () => call<Today>('open_day');
export const getToday = () => call<Today>('get_today');

export type NewTask = {
  kind: Exclude<TaskKind, 'rotina'>;
  title: string;
  offer_id: string | null;
  planned_for: string | null;
  is_main?: boolean;
  is_system?: boolean;
};
export const addTask = (task: NewTask) => take<null>(supabase.from('tasks').insert(task));

type TaskPatch = { title?: string; is_main?: boolean; is_system?: boolean; blocker?: string | null };
export const updateTask = (id: string, patch: TaskPatch) => take<null>(supabase.from('tasks').update(patch).eq('id', id));

export const finishTask = (id: string, proof: string | null = null, moved: Moved | null = null) =>
  call<null>('finish_task', { p_id: id, p_proof: proof, p_moved: moved });
export const setTaskStatus = (id: string, status: Exclude<TaskStatus, 'concluida'>) =>
  call<null>('set_task_status', { p_id: id, p_status: status });
/** Sem dia, a tarefa volta para a semana. */
export const planTask = (id: string, to: string | null) => call<null>('plan_task', { p_id: id, p_to: to });

/** O banco só aceita uma principal por dia: a antiga sai antes de a nova entrar. */
export async function makeMain(id: string, current: string | undefined) {
  if (current) await updateTask(current, { is_main: false });
  await updateTask(id, { is_main: true });
}

export async function blockTask(id: string, reason: string) {
  await updateTask(id, { blocker: reason });
  await setTaskStatus(id, 'bloqueada');
}
export async function unblockTask(id: string) {
  await updateTask(id, { blocker: null });
  await setTaskStatus(id, 'a_fazer');
}

export type DayAnswers = { saiu: string; dificuldade: string; proxima: string };
export const closeDay = (answers: DayAnswers) =>
  call<null>('close_day', { p_done: answers.saiu, p_difficulty: answers.dificuldade, p_next: answers.proxima });

export type Backup = { version: number; exported_at: string; workspace: Record<string, unknown>; data: Record<string, unknown[]> };
export const exportAll = () => call<Backup>('export_all');

export type Found = { type: 'oferta' | 'tarefa' | 'nota' | 'movimentacao'; id: string; title: string; hint: string; offer_id: string | null };
export const searchAll = (text: string) => call<Found[]>('search_all', { q: text });
