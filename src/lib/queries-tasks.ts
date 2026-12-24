import { queryOptions } from '@tanstack/react-query';
import { take } from './rpc';
import { searchAll, type DayAnswers } from './rpc-tasks';
import { supabase } from './supabase';
import type { PlannedTask } from './today';

const taskColumns = 'id,title,kind,status,planned_for,is_main,offer_id,completed_on';

/** Entregas e tarefas de um intervalo de dias, sem rotinas nem canceladas. */
export const tasksQuery = (from: string, to: string) =>
  queryOptions({
    queryKey: ['tasks', from, to],
    queryFn: () =>
      take<PlannedTask[]>(
        supabase
          .from('tasks')
          .select(taskColumns)
          .gte('planned_for', from)
          .lte('planned_for', to)
          .neq('kind', 'rotina')
          .neq('status', 'cancelada')
          .order('is_main', { ascending: false })
          .order('created_at'),
      ),
  });

/** O que voltou para a semana e ainda não tem dia. */
export const looseTasksQuery = queryOptions({
  queryKey: ['tasks', 'sem-dia'],
  queryFn: () =>
    take<PlannedTask[]>(
      supabase
        .from('tasks')
        .select(taskColumns)
        .is('planned_for', null)
        .in('status', ['a_fazer', 'fazendo', 'bloqueada'])
        .order('created_at'),
    ),
});

export const dayAnswersQuery = (day: string) =>
  queryOptions({
    queryKey: ['reviews', 'dia', day],
    queryFn: async () => {
      const rows = await take<{ answers: DayAnswers }[]>(
        supabase.from('reviews').select('answers').eq('kind', 'diaria').eq('starts_on', day),
      );
      return rows[0]?.answers ?? null;
    },
  });

/** Prioridades da última revisão semanal concluída. */
export const prioritiesQuery = queryOptions({
  queryKey: ['reviews', 'prioridades'],
  staleTime: 5 * 60_000,
  queryFn: async () => {
    const rows = await take<{ answers: { prioridades?: string[] } }[]>(
      supabase
        .from('reviews')
        .select('answers,completed_at')
        .eq('kind', 'semanal')
        .gt('completed_at', '2000-01-01')
        .order('starts_on', { ascending: false })
        .limit(1),
    );
    return rows[0]?.answers.prioridades ?? [];
  },
});

export const searchQuery = (text: string) =>
  queryOptions({ queryKey: ['search', text], queryFn: () => searchAll(text), enabled: text.length >= 2 });
