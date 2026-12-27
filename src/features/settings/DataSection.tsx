import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { SectionTitle } from '@/components/ui/Sheet';
import { csvMoney, toCsv } from '@/lib/csv';
import { useDay } from '@/lib/day';
import { codeOf } from '@/lib/domain';
import { download } from '@/lib/download';
import { allTxKinds } from '@/lib/finance';
import { offersQuery } from '@/lib/queries';
import { metricsQuery, txQuery } from '@/lib/queries-finance';

const START = '2020-01-01';
const END = '2100-12-31';

export function DataSection() {
  const day = useDay();
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function csv(kind: 'numeros' | 'movimentacoes') {
    setBusy(true);
    setFailed(false);
    try {
      const offers = await client.fetchQuery(offersQuery);
      const code = (id: string | null) => {
        const offer = offers.find((row) => row.id === id);
        return offer ? codeOf(offer) : '';
      };
      const text =
        kind === 'numeros'
          ? toCsv(
              ['Dia', 'Oferta', 'Vendas', 'Bruto', 'Taxas', 'Reembolsos', 'Líquida', 'Mídia', 'Anúncio com imposto'],
              (await client.fetchQuery({ ...metricsQuery(START, END), staleTime: 0 })).map((row) => [
                row.day,
                code(row.offer_id),
                row.orders,
                ...[row.gross_cents, row.fees_cents, row.refunds_cents, row.net_cents, row.media_cents, row.ad_cost_cents].map(csvMoney),
              ]),
            )
          : toCsv(
              ['Data', 'Tipo', 'Situação', 'Categoria', 'Oferta', 'Observação', 'Valor'],
              (await client.fetchQuery({ ...txQuery(START, END), staleTime: 0 })).map((row) => [
                row.day,
                allTxKinds[row.kind],
                row.status,
                row.category,
                code(row.offer_id),
                row.note,
                csvMoney(row.signed_cents),
              ]),
            );
      download(`${kind}-${day}.csv`, text, 'text/csv;charset=utf-8');
    } catch {
      setFailed(true);
    }
    setBusy(false);
  }

  return (
    <section className="flex flex-col items-start gap-4">
      <SectionTitle>Planilhas</SectionTitle>
      <div className="flex flex-wrap gap-3">
        <Button kind="quiet" sending={busy && 'Baixando'} onClick={() => void csv('numeros')}>
          Números do dia
        </Button>
        <Button kind="quiet" sending={busy && 'Baixando'} onClick={() => void csv('movimentacoes')}>
          Movimentações
        </Button>
      </div>
      <p role="alert" className="text-red empty:hidden">
        {failed ? 'Não foi possível baixar. Confira a conexão.' : null}
      </p>
    </section>
  );
}
