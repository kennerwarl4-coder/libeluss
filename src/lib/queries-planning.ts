import { queryOptions } from '@tanstack/react-query';
import type { Goal, Review, WeekNumbers } from './planning';
import { take } from './rpc';
import { weekNumbers, type Routine } from './rpc-planning';
import { supabase } from './supabase';

const LONG = 5 * 60_000;

export const goalsQuery = queryOptions({
  queryKey: ['goals'],
  staleTime: LONG,
  queryFn: () =>
    take<Goal[]>(
      supabase
        .from('goal_progress')
        .select('id,kind,title,metric,target_value,manual_value,current_value,unit,starts_on,due_on,criterion,status')
        .order('due_on')
        .order('title'),
    ),
});

export const reviewsQuery = queryOptions({
  queryKey: ['reviews', 'lista'],
  staleTime: LONG,
  queryFn: () =>
    take<Review[]>(
      supabase
        .from('reviews')
        .select('id,kind,starts_on,completed_at,answers')
        .order('starts_on', { ascending: false })
        .limit(400),
    ),
});

/** A revisão gravada de uma semana, com os números congelados. null enquanto não existe. */
export const weekReviewQuery = (monday: string) =>
  queryOptions({
    queryKey: ['reviews', 'semana', monday],
    queryFn: async () => {
      const rows = await take<(Review & { snapshot: WeekNumbers })[]>(
        supabase
          .from('reviews')
          .select('id,kind,starts_on,completed_at,answers,snapshot')
          .eq('kind', 'semanal')
          .eq('starts_on', monday),
      );
      return rows[0] ?? null;
    },
  });
export const weekNumbersQuery = (monday: string) =>
  queryOptions({ queryKey: ['reviews', 'numeros', monday], staleTime: 0, queryFn: () => weekNumbers(monday) });

export const routinesQuery = queryOptions({
  queryKey: ['routines'],
  staleTime: LONG,
  queryFn: () => take<Routine[]>(supabase.from('routines').select('id,title,weekdays,active').order('title')),
});
