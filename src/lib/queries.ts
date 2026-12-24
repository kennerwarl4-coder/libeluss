import { QueryClient, queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { addDays } from './date';
import type { LogEntry, Offer, OfferRow, Stage, Workspace } from './domain';
import { AppError, toAppError } from './errors';
import { bootstrap, gate, resultBetween, take } from './rpc';
import { getToday, openDay } from './rpc-tasks';
import { supabase } from './supabase';
import type { Today } from './today';

const MINUTE = 60_000;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: MINUTE,
      // Repete só leitura que falhou por rede. Recusa do banco não muda se perguntar de novo.
      retry: (count, error) => count < 2 && !(error instanceof AppError && error.code !== ''),
    },
    mutations: { retry: false },
  },
});

const rowColumns =
  'id,op_code,lt_code,name,stage,status,priority,next_action,next_action_due,blocker,legal_ok,score,stage_since,review_on';
const offerColumns = [
  rowColumns,
  'niche,subniche,audience,problem,desires,promise,mechanism,differentiators,arguments,objections,product_idea',
  'market_notes,legal_notes,feasible_ok,guarantee_days,est_price_cents,max_cpa_cents,s_demand,s_pain,s_ticket,s_ease,s_diff',
  'offer_items(id,kind,name,description,price_cents,checkout_url,active,position)',
  'checklist_items(id,front,label,essential,done_at,proof,position)',
  'assets(id,kind,title,url,price_cents,created_at)',
  'notes(id,kind,body,evidence,hypothesis,is_override,day,created_at)',
  'tasks(id,title,kind,status,planned_for)',
].join(',');

/**
 * Abre o dia. Depois só atualiza, a não ser que o dia tenha virado com a tela aberta.
 * No primeiro acesso ainda não há operação: cria tudo e abre de novo.
 */
export const todayQuery = queryOptions({
  queryKey: ['today'],
  queryFn: async ({ client }): Promise<Today> => {
    const shown = client.getQueryData<Today>(['today']);
    if (shown) {
      const fresh = await getToday();
      if (fresh.day === shown.day) return fresh;
    }
    try {
      return await openDay();
    } catch (error) {
      if (toAppError(error).code !== 'SEM_ACESSO') throw error;
      await bootstrap();
      return openDay();
    }
  },
});

export const workspaceQuery = queryOptions({
  queryKey: ['workspace'],
  staleTime: 5 * MINUTE,
  queryFn: () =>
    take<Workspace>(
      supabase
        .from('workspaces')
        .select('id,name,phase,weekly_day_goal,closing_hour,timezone,ad_tax_bp,tax_bp,fee_per_order_cents,reserve_cents,test_budget_cents,test_pool_cents,test_pool_since,wip_research,wip_selected,wip_build,wip_ready,wip_prove')
        .single(),
    ),
});

export const offersQuery = queryOptions({
  queryKey: ['offers'],
  queryFn: () => take<OfferRow[]>(supabase.from('offers').select(rowColumns).order('priority').order('op_code')),
});

export const offerQuery = (code: string) =>
  queryOptions({
    queryKey: ['offer', code],
    queryFn: () => {
      const column = code.startsWith('LT-') ? 'lt_code' : 'op_code';
      return take<Offer>(supabase.from('offers').select(offerColumns).eq(column, code).single());
    },
  });

export const gateQuery = (offer: string, to: Stage) =>
  queryOptions({ queryKey: ['gate', offer, to], queryFn: () => gate(offer, to) });

/** Últimos 14 dias completos, sem contar hoje. Uma chamada para todas as ofertas. */
export const recentResultQuery = (day: string) => resultQuery(addDays(day, -14), addDays(day, -1));
export const resultQuery = (from: string, to: string) =>
  queryOptions({ queryKey: ['result', from, to], queryFn: () => resultBetween(from, to) });

export const reasonsQuery = (offers: string[]) =>
  queryOptions({
    queryKey: ['offers', 'reasons', offers],
    queryFn: () =>
      take<{ offer_id: string; body: string }[]>(
        supabase
          .from('notes')
          .select('offer_id,body')
          .eq('kind', 'decisao')
          .in('offer_id', offers)
          .order('created_at', { ascending: false }),
      ),
  });

export const logQuery = (offer: string) =>
  queryOptions({
    queryKey: ['offer', 'log', offer],
    queryFn: () =>
      take<LogEntry[]>(
        supabase
          .from('activity_log')
          .select('id,entity,action,changes,at')
          .eq('offer_id', offer)
          .order('at', { ascending: false })
          .limit(200),
      ),
  });

/** O que precisa ser lido de novo depois de cada tipo de ação (seção 14.2). */
const affected = {
  offer: ['today', 'offers', 'offer', 'gate'],
  text: ['offers', 'offer', 'gate'],
  metrics: ['today', 'offers', 'offer', 'rounds', 'metrics', 'cash', 'result', 'goals'],
  test: ['today', 'offers', 'offer', 'gate', 'rounds', 'cash', 'goals', 'workspace'],
  money: ['today', 'cash', 'result', 'tx', 'goals', 'workspace', 'accounts'],
  task: ['today', 'tasks', 'offer', 'reviews'],
  close: ['today', 'tasks', 'goals', 'reviews'],
  goal: ['goals'],
  settings: ['workspace', 'today', 'cash', 'result', 'accounts'],
  routine: ['routines', 'today'],
  backup: ['today', 'workspace'],
};

// O que mudou e ainda não foi relido. Só relê depois da última gravação da fila,
// para uma resposta antiga não apagar da tela o que acabou de ser escolhido.
const stale = new Set<string>();

/**
 * Gravação com erro já traduzido. Todas entram em uma fila só e chegam ao banco na ordem.
 * run ignora o segundo clique enquanto envia (botões). push nunca descarta (campos).
 */
export function useAction<Input, Output>(
  action: (input: Input) => Promise<Output>,
  group: keyof typeof affected,
  onDone?: (output: Output, input: Input) => void,
) {
  const client = useQueryClient();
  const mutation = useMutation<Output, AppError, Input>({
    mutationFn: action,
    scope: { id: 'escrita' },
    onSuccess: (output, input) => {
      for (const key of affected[group]) stale.add(key);
      onDone?.(output, input);
    },
    onSettled: () => {
      if (client.isMutating() > 1) return;
      for (const key of stale) void client.invalidateQueries({ queryKey: [key] });
      stale.clear();
    },
  });
  return {
    run: (input: Input) => {
      if (!mutation.isPending) mutation.mutate(input);
    },
    push: (input: Input) => mutation.mutate(input),
    runAsync: mutation.mutateAsync,
    sending: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  };
}
