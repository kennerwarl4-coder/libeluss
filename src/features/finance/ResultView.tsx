import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { DailyNumbers } from '@/components/app/DailyNumbers';
import { Button } from '@/components/ui/Button';
import { Empty } from '@/components/ui/Feedback';
import { Loaded } from '@/components/ui/Loaded';
import { SectionTitle } from '@/components/ui/Sheet';
import { Amount, Table } from '@/components/ui/Table';
import { formatShort } from '@/lib/date';
import { useDay } from '@/lib/day';
import type { Result } from '@/lib/finance';
import { missingDays } from '@/lib/missing';
import { formatMoney } from '@/lib/money';
import { offersQuery, resultQuery, workspaceQuery } from '@/lib/queries';
import { metricsQuery, roundsQuery } from '@/lib/queries-finance';
import { PeriodPicker, readPeriod } from './Period';

export function ResultView() {
  const day = useDay();
  const [params] = useSearchParams();
  const { from, to } = readPeriod(params, day, '7');
  const result = useQuery(resultQuery(from, to));
  return (
    <div className="flex flex-col gap-8">
      <PeriodPicker standard="7" />
      <Missing from={from} to={to} />
      <Loaded query={result} rows={6}>
        {(data) => (data.has_data || data.general > 0 ? <Account result={data} /> : <Empty>Sem números neste período</Empty>)}
      </Loaded>
    </div>
  );
}

function Missing({ from, to }: { from: string; to: string }) {
  const today = useDay();
  const [open, setOpen] = useState<string | null>(null);
  const { data: offers } = useQuery(offersQuery);
  const { data: rounds } = useQuery(roundsQuery());
  const { data: metrics } = useQuery(metricsQuery(from, to));
  const days =
    offers && rounds && metrics
      ? [...new Set(missingDays(offers.filter((offer) => offer.status === 'ativa'), rounds, metrics, from, to, today).map((item) => item.day))]
      : [];
  if (days.length === 0 && open === null) return null;
  return (
    <div className="flex flex-wrap items-center gap-3 border border-line bg-paper-mark p-3">
      <p>{days.length === 1 ? '1 dia sem números' : `${days.length} dias sem números`}. Preencher:</p>
      {days.slice(0, 10).map((day) => (
        <Button key={day} aria-label={`Preencher ${formatShort(day)}`} onClick={() => setOpen(day)}>
          {formatShort(day)}
        </Button>
      ))}
      {open && <DailyNumbers day={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function Account({ result }: { result: Result }) {
  const { data: workspace } = useQuery(workspaceQuery);
  // Cada linha: rótulo, valor e se fecha uma conta (risco em cima).
  const lines: [string, number, boolean?][] = [
    ['Receita bruta', result.gross ?? 0],
    ['Taxas', -(result.fees ?? 0)],
    ['Reembolsos', -(result.refunds ?? 0)],
    ['Receita líquida', result.net ?? 0, true],
    ['Anúncio, com imposto', -(result.ads ?? 0)],
    ['Custos ligados às ofertas', -(result.direct_cost ?? 0)],
    ['Contribuição das ofertas', result.contribution ?? 0, true],
    ['Despesas gerais', -result.general],
    ['Lucro operacional', result.operating, true],
    ['Imposto provisionado', -result.tax],
    ['Lucro líquido', result.profit, true],
  ];
  return (
    <>
      <dl className="grid w-full max-w-lg grid-cols-[1fr_auto] gap-x-6 bg-paper p-2">
        {lines.map(([label, cents, total]) => (
          <div key={label} className={`col-span-2 grid grid-cols-subgrid items-baseline py-1.5 ${total ? 'border-t border-ink' : 'text-pencil'}`}>
            <dt>{label}</dt>
            <dd className={`figures text-right ${cents < 0 && total ? 'text-red' : ''}`}>{formatMoney(cents)}</dd>
          </div>
        ))}
        {workspace?.tax_bp === 0 && <p className="col-span-2 text-second text-amber">Imposto ainda não configurado</p>}
      </dl>
      <section className="flex flex-col gap-3">
        <SectionTitle>Por oferta</SectionTitle>
        <p className="w-fit bg-paper pr-3 text-second text-pencil">Despesa geral não é dividida entre as ofertas.</p>
        {result.offers.length === 0 ? (
          <Empty>Nenhuma oferta com números neste período</Empty>
        ) : (
          <Table
            caption="Resultado por oferta, em reais"
            rows={result.offers}
            rowKey={(offer) => offer.id}
            columns={[
              {
                key: 'name',
                label: 'Oferta',
                cell: (offer) => (
                  <Link to={`/ofertas/${offer.code}?aba=resultados`} className="underline decoration-line underline-offset-4">
                    {offer.code} {offer.name}
                  </Link>
                ),
              },
              { key: 'orders', label: 'Vendas', figures: true, cell: (offer) => (offer.orders === null ? 'sem dados' : <span className="figures">{offer.orders}</span>) },
              { key: 'net', label: 'Líquida (R$)', figures: true, cell: (offer) => <Amount cents={offer.net} /> },
              { key: 'ads', label: 'Anúncio (R$)', figures: true, cell: (offer) => <Amount cents={offer.ads} /> },
              { key: 'cost', label: 'Custos (R$)', figures: true, cell: (offer) => <Amount cents={offer.direct_cost} /> },
              { key: 'contribution', label: 'Contribuição (R$)', figures: true, cell: (offer) => <Amount cents={offer.contribution} /> },
            ]}
          />
        )}
      </section>
    </>
  );
}
