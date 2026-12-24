// Ações de dinheiro e de teste. Nenhuma é otimista: a tela espera a resposta do banco.
import type { MetricInput, TxKind, Verdict } from './finance';
import { call, take } from './rpc';
import { supabase } from './supabase';

export const saveMetrics = (day: string, rows: MetricInput[], reason: string | null) =>
  call<null>('save_metrics', { p_day: day, p_rows: rows, p_reason: reason });

export type NewTest = {
  offer: string;
  budget: number;
  maxCpa: number;
  startedOn: string;
  variable: string | null;
  reason: string | null;
};
export const openTest = (test: NewTest) =>
  call<string>('open_test', {
    p_offer: test.offer,
    p_budget: test.budget,
    p_max_cpa: test.maxCpa,
    p_variable: test.variable,
    p_started_on: test.startedOn,
    p_reason: test.reason,
  });
export const continueTest = (round: string) => call<null>('continue_test', { p_round: round });

export type VerdictInput = {
  round: string;
  verdict: Verdict;
  learning: string;
  justification: string | null;
  reviewOn: string | null;
};
export const closeTest = (input: VerdictInput) =>
  call<null>('close_test', {
    p_round: input.round,
    p_verdict: input.verdict,
    p_learning: input.learning,
    p_justification: input.justification,
    p_review_on: input.reviewOn,
  });

export type NewTx = {
  kind: TxKind;
  amount: number;
  day: string;
  category: string;
  offer: string | null;
  note: string | null;
  planned: boolean;
  fee: number;
};
export const addTransaction = (tx: NewTx) =>
  call<string>('add_transaction', {
    p_kind: tx.kind,
    p_amount: tx.amount,
    p_day: tx.day,
    p_category: tx.category,
    p_offer: tx.offer,
    p_note: tx.note,
    p_status: tx.planned ? 'prevista' : 'confirmada',
    p_fee: tx.fee,
  });
export const setTransactionStatus = (id: string, status: 'confirmada' | 'estornada', day: string | null = null) =>
  call<null>('set_transaction_status', { p_id: id, p_status: status, p_day: day });

export const reconcile = (account: string, real: number) => call<number>('reconcile', { p_account: account, p_real: real });
export const setReserve = (amount: number, reason: string) => call<null>('set_reserve', { p_amount: amount, p_reason: reason });
export const renewPool = (workspace: string, cents: number, since: string) =>
  take<null>(supabase.from('workspaces').update({ test_pool_cents: cents, test_pool_since: since }).eq('id', workspace));
