import { addDays } from './date';
import type { Metric, Round } from './finance';

type Watched = { id: string; stage: string };

/**
 * Dias em que uma oferta estava em teste, ou já validada, e ninguém registrou números.
 * O dia de hoje não conta: ele ainda não terminou. Devolve do mais antigo para o mais novo.
 */
export function missingDays(
  offers: readonly Watched[],
  rounds: readonly Round[],
  metrics: readonly Pick<Metric, 'offer_id' | 'day'>[],
  from: string,
  to: string,
  today: string,
): { offer: string; day: string }[] {
  const saved = new Set(metrics.map((metric) => `${metric.offer_id} ${metric.day}`));
  const yesterday = addDays(today, -1);
  const last = to < yesterday ? to : yesterday;
  const found: { offer: string; day: string }[] = [];
  for (const offer of offers) {
    const own = rounds.filter((round) => round.offer_id === offer.id);
    const validated = offer.stage === 'validada' ? own.map((round) => round.ended_on ?? '').sort().at(-1) : undefined;
    for (let day = from; day <= last; day = addDays(day, 1)) {
      const running = own.some((round) => round.started_on <= day && day < (round.ended_on ?? '9999'));
      const selling = validated !== undefined && validated !== '' && validated <= day;
      if ((running || selling) && !saved.has(`${offer.id} ${day}`)) found.push({ offer: offer.id, day });
    }
  }
  return found.sort((a, b) => a.day.localeCompare(b.day));
}
