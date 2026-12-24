import { SectionTitle } from '@/components/ui/Sheet';
import { useTaskMove } from '@/components/app/useTaskMove';
import type { Today } from '@/lib/today';
import { DeliveryRow } from './DeliveryRow';
import { NewDelivery } from './NewDelivery';

const LIMIT = 3;

/** Três linhas numeradas. A primeira é a principal; linha vazia é um campo. */
export function Deliveries({ today }: { today: Today }) {
  const moves = useTaskMove();
  const { deliveries } = today;
  const main = deliveries.find((row) => row.is_main);
  const others = deliveries.filter((row) => row !== main);
  const free = LIMIT - deliveries.length;
  // Sem principal e com lugar sobrando, a primeira linha espera por ela.
  const waitsMain = !main && free > 0;
  const shown = main ? [main, ...others] : others;
  const start = waitsMain ? 2 : 1;
  const blanks = Array.from({ length: waitsMain ? free - 1 : free }, (_, index) => start + shown.length + index);
  return (
    <section className="flex flex-col gap-4">
      <SectionTitle>Entregas</SectionTitle>
      <ol aria-label="Entregas de hoje" className="border-t bg-paper">
        {waitsMain && <NewDelivery today={today} number={1} isMain />}
        {shown.map((delivery, index) => (
          <DeliveryRow key={delivery.id} delivery={delivery} number={start + index} currentMain={main?.id} today={today.day} moves={moves} />
        ))}
        {blanks.map((number) => (
          <NewDelivery key={number} today={today} number={number} />
        ))}
      </ol>
      {moves.dialog}
    </section>
  );
}
