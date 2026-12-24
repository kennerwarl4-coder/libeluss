import { Button } from '@/components/ui/Button';
import { List, Row } from '@/components/ui/List';
import { SectionTitle } from '@/components/ui/Sheet';
import { formatMoney } from '@/lib/money';
import type { Yesterday } from '@/lib/today';

/** Números de ontem. Depois de tudo salvo, vira uma linha só. */
export function YesterdayNumbers({ rows, onOpen }: { rows: Yesterday[]; onOpen: () => void }) {
  const orders = rows.reduce((sum, row) => sum + (row.orders ?? 0), 0);
  const gross = rows.reduce((sum, row) => sum + (row.gross_cents ?? 0), 0);
  if (rows.every((row) => row.saved)) {
    return (
      <p className="flex w-fit max-w-full flex-wrap items-center gap-x-4 bg-paper pr-3">
        Números de ontem salvos: {orders === 1 ? '1 venda' : `${orders} vendas`}, bruto {formatMoney(gross)}
        <button type="button" onClick={onOpen} className="min-h-11 text-pencil underline underline-offset-4">
          Corrigir
        </button>
      </p>
    );
  }
  const waiting = rows.filter((row) => !row.saved);
  return (
    <section className="flex flex-col gap-4">
      <SectionTitle>Números de ontem</SectionTitle>
      <List label="Números de ontem">
        <Row
          title={waiting.map((row) => `${row.code} ${row.name}`).join(', ')}
          detail="sem dados de ontem"
          action={<Button onClick={onOpen}>Registrar números</Button>}
        />
      </List>
    </section>
  );
}
