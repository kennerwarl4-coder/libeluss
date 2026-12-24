import { queryOptions } from '@tanstack/react-query';
import type { Account, Cash, Metric, Round, Tx } from './finance';
import { call, take } from './rpc';
import { supabase } from './supabase';

const MINUTE = 60_000;
/** O Supabase devolve no máximo 1000 linhas por vez. Total de dinheiro não pode ser cortado em silêncio. */
const PAGE = 1000;
async function all<T>(page: (from: number, to: number) => PromiseLike<{ data: unknown; error: unknown }>): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const part = await take<T[]>(page(rows.length, rows.length + PAGE - 1));
    rows.push(...part);
    if (part.length < PAGE) return rows;
  }
}

export const cashQuery = queryOptions({ queryKey: ['cash'], queryFn: () => call<Cash>('cash_position') });

const roundColumns =
  'id,offer_id,number,budget_cents,max_cpa_cents,variable,started_on,self_funded,ended_on,verdict,suggested,justification,orders,net_cents,spent_cents,days_running,recovery,cpa_cents,suggestion';
/** Rodadas de uma oferta, ou de todas, da mais nova para a mais antiga. */
export const roundsQuery = (offer?: string) =>
  queryOptions({
    queryKey: ['rounds', offer ?? 'todas'],
    queryFn: () => {
      const query = supabase.from('round_status').select(roundColumns).order('started_on', { ascending: false }).order('number', { ascending: false });
      return take<Round[]>(offer ? query.eq('offer_id', offer) : query);
    },
  });

const metricColumns = 'offer_id,day,orders,gross_cents,fees_cents,refunds_cents,media_cents,net_cents,ad_cost_cents';
export const metricsQuery = (from: string, to: string, offer?: string) =>
  queryOptions({
    queryKey: ['metrics', offer ?? 'todas', from, to],
    staleTime: 5 * MINUTE,
    queryFn: () =>
      all<Metric>((first, last) => {
        const query = supabase.from('daily_metrics').select(metricColumns).gte('day', from).lte('day', to);
        return (offer ? query.eq('offer_id', offer) : query).order('day', { ascending: false }).order('id').range(first, last);
      }),
  });

export const txQuery = (from: string, to: string) =>
  queryOptions({
    queryKey: ['tx', from, to],
    queryFn: () =>
      all<Tx>((first, last) =>
        supabase
          .from('transactions')
          .select('id,kind,status,amount_cents,signed_cents,day,category,note,offer_id')
          .gte('day', from)
          .lte('day', to)
          .order('day', { ascending: false })
          .order('created_at', { ascending: false })
          .range(first, last),
      ),
  });

export const accountsQuery = queryOptions({
  queryKey: ['accounts'],
  staleTime: 5 * MINUTE,
  queryFn: () => take<Account[]>(supabase.from('accounts').select('id,kind,name,initial_cents').order('name')),
});
