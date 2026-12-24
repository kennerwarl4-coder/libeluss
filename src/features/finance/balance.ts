import { addDays } from '@/lib/date';
import type { Round, Tx } from '@/lib/finance';

/** Saldo ao fim de cada dia. Parte do saldo de hoje, que vem do banco, e desfaz as movimentações para trás. */
export function balanceByDay(bank: number, txs: readonly Pick<Tx, 'day' | 'status' | 'signed_cents'>[], from: string, to: string) {
  const points: { day: string; value: number }[] = [];
  let value = bank;
  for (let day = to; day >= from; day = addDays(day, -1)) {
    points.push({ day, value });
    for (const tx of txs) if (tx.day === day && tx.status === 'confirmada') value -= tx.signed_cents;
  }
  return points.reverse();
}

/** Quanto da verba de testes já foi usado. Mesma conta de cash_position(), que só devolve o que sobra. */
export const poolUsed = (rounds: readonly Round[], since: string) =>
  rounds
    .filter((round) => round.started_on >= since)
    .reduce(
      (sum, round) =>
        sum + (round.ended_on === null && !round.self_funded ? round.budget_cents : Math.min(round.spent_cents, round.budget_cents)),
      0,
    );
