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
import { useExport } from '@/lib/useExport';

const START = '2020-01-01';
const END = '2100-12-31';

export function DataSection() {
  const day = useDay();
  const client = useQueryClient();
  const backup = useExport();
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
      <SectionTitle>Dados</SectionTitle>
      <p className="max-w-[68ch]">
        O plano grátis do Supabase não faz cópia sozinho. Baixe a cópia completa toda semana e guarde fora deste computador.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button sending={backup.sending && 'Baixando'} onClick={() => backup.run(undefined)}>
          Exportar cópia completa
        </Button>
        <Button kind="quiet" sending={busy && 'Baixando'} onClick={() => void csv('numeros')}>
          Números em planilha
        </Button>
        <Button kind="quiet" sending={busy && 'Baixando'} onClick={() => void csv('movimentacoes')}>
          Movimentações em planilha
        </Button>
      </div>
      <p role="alert" className="text-red empty:hidden">
        {backup.error?.message ?? (failed ? 'Não foi possível baixar. Confira a conexão.' : null)}
      </p>
      <p className="max-w-[68ch] text-second text-pencil">
        Para restaurar uma cópia, é preciso um projeto vazio. Na tela de entrada dele, escolha Restaurar uma cópia antes de entrar.
      </p>
    </section>
  );
}
