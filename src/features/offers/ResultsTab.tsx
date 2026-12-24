import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { DailyNumbers } from '@/components/app/DailyNumbers';
import { Button } from '@/components/ui/Button';
import { Chart } from '@/components/ui/Chart';
import { Empty, Ratio } from '@/components/ui/Feedback';
import { Loaded } from '@/components/ui/Loaded';
import { SectionTitle } from '@/components/ui/Sheet';
import { Amount, Table } from '@/components/ui/Table';
import { addDays, dayOf, formatDay, formatShort } from '@/lib/date';
import { useDay } from '@/lib/day';
import type { Offer } from '@/lib/domain';
import { formatShare, openRound, suggestionText, verdictLabel, type Metric, type Round } from '@/lib/finance';
import { missingDays } from '@/lib/missing';
import { formatMoney } from '@/lib/money';
import { metricsQuery, roundsQuery } from '@/lib/queries-finance';
import { RuleList } from './OpenTestDialog';

const SHOWN = 30;

export function ResultsTab({ offer }: { offer: Offer }) {
  const rounds = useQuery(roundsQuery(offer.id));
  return (
    <div className="sheet-grid -mx-4 p-4 md:-mx-8 md:p-8">
      <Loaded query={rounds}>
        {(list) =>
          list.length === 0 ? (
            <Empty>O primeiro teste ainda não foi aberto. Os números aparecem aqui quando ele começar.</Empty>
          ) : (
            <Results offer={offer} rounds={list} />
          )
        }
      </Loaded>
    </div>
  );
}

function Results({ offer, rounds }: { offer: Offer; rounds: Round[] }) {
  const today = useDay();
  const [editing, setEditing] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const first = rounds.map((round) => round.started_on).sort()[0] ?? today;
  const metrics = useQuery(metricsQuery(first, today, offer.id));
  const current = openRound(rounds);
  const past = rounds.filter((round) => round.ended_on !== null);

  return (
    <div className="flex flex-col gap-8">
      {current && <CurrentRound round={current} />}
      <Loaded query={metrics}>
        {(rows) => {
          const missing = missingDays([offer], rounds, rows, first, today, today);
          return (
            <>
              {missing.length > 0 && (
                <div className="flex flex-wrap items-center gap-3 border border-line bg-paper-mark p-3">
                  <p>{missing.length === 1 ? '1 dia sem números' : `${missing.length} dias sem números`}. Registrar:</p>
                  {missing.slice(0, 10).map(({ day }) => (
                    <Button key={day} aria-label={`Registrar ${formatShort(day)}`} onClick={() => setEditing(day)}>
                      {formatShort(day)}
                    </Button>
                  ))}
                </div>
              )}
              <Charts offer={offer} rows={rows} maxCpa={(current ?? rounds[0])?.max_cpa_cents ?? null} first={first} />
              <section className="flex flex-col items-start gap-3">
                <SectionTitle>Números por dia</SectionTitle>
                <Button onClick={() => setEditing(addDays(today, -1))}>Registrar números</Button>
                {rows.length === 0 ? (
                  <Empty>Sem números neste período</Empty>
                ) : (
                  <DayTable rows={showAll ? rows : rows.slice(0, SHOWN)} onEdit={setEditing} />
                )}
                {!showAll && rows.length > SHOWN && <Button onClick={() => setShowAll(true)}>Mostrar todos os {rows.length} dias</Button>}
              </section>
            </>
          );
        }}
      </Loaded>
      {past.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionTitle>Rodadas anteriores</SectionTitle>
          <Table
            caption="Rodadas anteriores"
            rows={past}
            rowKey={(round) => round.id}
            columns={[
              { key: 'number', label: 'Rodada', cell: (round) => round.number },
              { key: 'when', label: 'Período', cell: (round) => `${formatShort(round.started_on)} a ${formatShort(round.ended_on ?? '')}` },
              { key: 'variable', label: 'O que mudou', cell: (round) => round.variable ?? 'Primeiro teste' },
              { key: 'verdict', label: 'Veredito', cell: (round) => round.verdict && verdictLabel[round.verdict] },
              { key: 'orders', label: 'Vendas', figures: true, cell: (round) => <span className="figures">{round.orders}</span> },
              { key: 'spent', label: 'Gasto (R$)', figures: true, cell: (round) => <Amount cents={round.spent_cents} /> },
              { key: 'back', label: 'Recuperou', figures: true, cell: (round) => (round.recovery === null ? 'sem dados' : formatShare(round.recovery)) },
            ]}
          />
        </section>
      )}
      {editing && <DailyNumbers offerId={offer.id} day={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function CurrentRound({ round }: { round: Round }) {
  const today = useDay();
  return (
    <section className="flex flex-col gap-4">
      <SectionTitle>Rodada {round.number}, em andamento</SectionTitle>
      {round.suggestion !== 'em_andamento' && <p className="w-fit bg-paper pr-3">{suggestionText[round.suggestion]}</p>}
      {round.self_funded && <p className="w-fit bg-paper pr-3">Continua com o dinheiro das vendas</p>}
      <RoundMeters round={round} />
      <RuleList
        budget={round.budget_cents}
        maxCpa={round.max_cpa_cents}
        title={`Regra gravada na abertura do teste, ${formatDay(round.started_on, today)}. Não pode ser alterada.`}
      />
    </section>
  );
}

/** Gasto, recuperação, vendas, dias e CPA contra os limites da regra. */
export function RoundMeters({ round }: { round: Round }) {
  return (
    <div className="grid gap-4 bg-paper sm:grid-cols-2">
      <Ratio label="Gasto" value={round.spent_cents} max={round.budget_cents} text={`${formatMoney(round.spent_cents)} de ${formatMoney(round.budget_cents)}`} />
      <Fact label="Recuperado" text={round.recovery === null ? 'sem dados' : `${formatMoney(round.net_cents)}, ${formatShare(round.recovery)} do gasto`} />
      <Fact label="Vendas" text={`${round.orders} de 25`} />
      <Fact label="Dias de teste" text={`${round.days_running} de 7`} />
      <Fact
        label="CPA"
        red={round.cpa_cents !== null && round.cpa_cents > round.max_cpa_cents}
        text={`${round.cpa_cents === null ? 'sem vendas' : formatMoney(round.cpa_cents)}, máximo ${formatMoney(round.max_cpa_cents)}`}
      />
    </div>
  );
}

function Fact({ label, text, red }: { label: string; text: string; red?: boolean }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-4 border-b pb-1 text-second">
      <span className="text-pencil">{label}</span>
      <span className={red ? 'text-red' : ''}>{text}</span>
    </div>
  );
}

function Charts({ offer, rows, maxCpa, first }: { offer: Offer; rows: Metric[]; maxCpa: number | null; first: string }) {
  const today = useDay();
  if (rows.length === 0) return null;
  const from = [first, addDays(today, -(SHOWN - 1))].sort().at(-1) ?? first;
  const recent = rows.filter((row) => row.day >= from).reverse();
  const marks = offer.notes
    .filter((note) => note.kind === 'alteracao')
    .map((note) => ({ day: note.day || dayOf(note.created_at, 'America/Bahia'), text: note.body }))
    .filter((mark) => mark.day >= from && mark.day <= today);
  const range = { from, to: today, marks };
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Chart
        title="Receita líquida menos anúncio, por dia"
        kind="bars"
        points={recent.map((row) => ({ day: row.day, value: row.net_cents - row.ad_cost_cents }))}
        {...range}
      />
      <Chart
        title="CPA por dia"
        kind="dots"
        points={recent.filter((row) => row.orders > 0).map((row) => ({ day: row.day, value: Math.round(row.ad_cost_cents / row.orders) }))}
        limit={maxCpa === null ? undefined : { value: maxCpa, label: 'máximo' }}
        {...range}
      />
    </div>
  );
}

function DayTable({ rows, onEdit }: { rows: Metric[]; onEdit: (day: string) => void }) {
  const amount = (key: string, label: string, read: (row: Metric) => number) => ({
    key,
    label,
    figures: true,
    cell: (row: Metric) => <Amount cents={read(row)} />,
  });
  return (
    <Table
      caption="Números por dia, em reais"
      rows={rows}
      rowKey={(row) => row.day}
      columns={[
        { key: 'day', label: 'Dia', cell: (row) => formatShort(row.day) },
        { key: 'orders', label: 'Vendas', figures: true, cell: (row) => <span className="figures">{row.orders}</span> },
        amount('gross', 'Bruto (R$)', (row) => row.gross_cents),
        amount('fees', 'Taxas (R$)', (row) => row.fees_cents),
        amount('refunds', 'Reemb. (R$)', (row) => row.refunds_cents),
        amount('ads', 'Anúncio (R$)', (row) => row.ad_cost_cents),
        {
          key: 'edit',
          label: 'Ação',
          cell: (row) => (
            <button type="button" aria-label={`Corrigir ${formatShort(row.day)}`} onClick={() => onEdit(row.day)} className="min-h-11 underline underline-offset-4">
              Corrigir
            </button>
          ),
        },
      ]}
    />
  );
}
