// Metas, rotinas, revisão semanal, preferências e restauração.
import type { Workspace } from './domain';
import type { Goal, WeekAnswers, WeekNumbers } from './planning';
import { call, take } from './rpc';
import type { Backup } from './rpc-tasks';
import { supabase } from './supabase';

export type GoalInput = Pick<Goal, 'kind' | 'title' | 'metric' | 'target_value' | 'unit' | 'starts_on' | 'due_on' | 'criterion'>;
export const addGoal = (goal: GoalInput) => take<null>(supabase.from('goals').insert(goal));
export const updateGoal = (id: string, patch: Partial<GoalInput & Pick<Goal, 'manual_value' | 'status'>>) =>
  take<null>(supabase.from('goals').update(patch).eq('id', id));

export const weekNumbers = (monday: string) => call<WeekNumbers>('week_numbers', { p_monday: monday });
export const completeWeek = (monday: string, answers: WeekAnswers) =>
  call<null>('complete_week', {
    p_monday: monday,
    p_error: answers.erro,
    p_improve: answers.melhorar,
    p_stop: answers.parar,
    p_priorities: answers.prioridades,
  });

export type Routine = { id: string; title: string; weekdays: number[]; active: boolean };
export const addRoutine = (title: string) => take<null>(supabase.from('routines').insert({ title }));
export const updateRoutine = (id: string, patch: Partial<Routine>) =>
  take<null>(supabase.from('routines').update(patch).eq('id', id));

export type Preferences = Partial<Omit<Workspace, 'id' | 'reserve_cents' | 'timezone'>>;
export const updateWorkspace = (id: string, patch: Preferences) =>
  take<null>(supabase.from('workspaces').update(patch).eq('id', id));
export const setInitialBalance = (account: string, cents: number) =>
  call<null>('set_initial_balance', { p_account: account, p_amount: cents });

export const importAll = (backup: Backup) => call<null>('import_all', { p: backup });
