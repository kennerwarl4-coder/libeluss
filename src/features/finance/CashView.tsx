import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ReconcileDialog } from '@/components/app/ReconcileDialog';
import { TransactionDialog } from '@/components/app/TransactionDialog';
import { Button } from '@/components/ui/Button';
import { CalcHint } from '@/components/ui/CalcHint';
import { Chart } from '@/components/ui/Chart';
import { Loaded } from '@/components/ui/Loaded';
import { SectionTitle } from '@/components/ui/Sheet';
import { addDays, formatDay } from '@/lib/date';
import { useDay } from '@/lib/day';
import { codeOf } from '@/lib/domain';
import { allTxKinds, type Cash } from '@/lib/finance';
import { formatMoney } from '@/lib/money';
import { offersQuery } from '@/lib/queries';
import { cashQuery, roundsQuery, txQuery } from '@/lib/queries-finance';
import { balanceByDay } from './balance';
import { ReserveDialog } from './ReserveDialog';

type Open = 'reconcile' | 'payout' | 'ads' | 'reserve' | 'other' | null;

export function CashView() {
  const cash = useQuery(cashQuery);
  return (
    <Loaded query={cash} rows={5}>
      {(data) => <Position cash={data} />}
    </Loaded>
  );
}

function Position({ cash }: { cash: Cash }) {
  const [open, setOpen] = useState<Open>(null);
  const close = () => setOpen(null);
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4 bg-paper">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <CalcHint
              name="caixa disponível"
              formula="Saldo em conta − reserva − imposto provisionado − comprometido"
              period="agora"
              source="movimentações confirmadas, testes abertos e contas previstas em 30 dias"
            >
              Caixa disponível
            </CalcHint>
            <p className={`text-title ${cash.available < 0 ? 'text-red' : ''}`}>{formatMoney(cash.available)}</p>
            <p className="text-second text-pencil">Saldo em conta: {formatMoney(cash.bank)}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => setOpen('reconcile')}>Conferir saldo</Button>
            <Button onClick={() => setOpen('payout')}>Registrar saque</Button>
            <Button onClick={() => setOpen('ads')}>Pagar anúncio</Button>
            <Button kind="quiet" onClick={() => setOpen('reserve')}>
              Mudar reserva
            </Button>
            <Button kind="quiet" onClick={() => setOpen('other')}>
              Outra movimentação
            </Button>
          </div>
        </div>
        {cash.available < 0 ? <Sum cash={cash} /> : <Split cash={cash} />}
        <Committed cash={cash} />
      </section>

      <section className="grid gap-4 bg-paper sm:grid-cols-3">
        <Outside label="A receber da plataforma" cents={cash.receivable} note="Ainda não é dinheiro disponível" />
        <Outside label="Crédito em anúncios" cents={cash.ads_credit} note="Já pago e ainda não gasto" />
        <Outside label="Anúncio a pagar" cents={cash.committed_ads} note="Já gasto, falta pagar. Está no comprometido" />
      </section>

      <Balance bank={cash.bank} />

      {open === 'reconcile' && <ReconcileDialog cash={cash} onClose={close} />}
      {open === 'reserve' && <ReserveDialog cash={cash} onClose={close} />}
      {open === 'payout' && <TransactionDialog kind="saque_plataforma" amount={cash.receivable > 0 ? cash.receivable : null} onClose={close} />}
      {open === 'ads' && <TransactionDialog kind="pagamento_anuncio" amount={cash.committed_ads || null} onClose={close} />}
      {open === 'other' && <TransactionDialog onClose={close} />}
    </div>
  );
}

const parts = [
  { key: 'reserve', label: 'Reserva', fill: 'bg-pencil' },
  { key: 'tax', label: 'Imposto', fill: 'bg-amber' },
  { key: 'committed', label: 'Comprometido', fill: 'bg-line' },
  { key: 'available', label: 'Disponível', fill: 'bg-ink' },
] as const;

/** Uma barra só: como o saldo em conta se divide. */
function Split({ cash }: { cash: Cash }) {
  return (
    <div>
      <div aria-hidden className="flex h-6 border border-ink">
        {parts.map(({ key, fill }) => (
          <div key={key} className={fill} style={{ width: cash.bank > 0 ? `${(cash[key] / cash.bank) * 100}%` : 0 }} />
        ))}
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {parts.map(({ key, label, fill }) => (
          <div key={key}>
            <dt className="flex items-center gap-2 text-second text-pencil">
              <span aria-hidden className={`size-3 border border-ink ${fill}`} />
              {label}
            </dt>
            <dd>{formatMoney(cash[key])}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Disponível negativo não cabe em barra: mostra a conta linha a linha. */
function Sum({ cash }: { cash: Cash }) {
  const lines: [string, number][] = [
    ['Saldo em conta', cash.bank],
    ['Reserva', -cash.reserve],
    ['Imposto provisionado', -cash.tax],
    ['Comprometido', -cash.committed],
  ];
  return (
    <dl className="grid max-w-md grid-cols-[1fr_auto] gap-x-6">
      {[...lines, ['Caixa disponível', cash.available] as [string, number]].map(([label, cents], index) => (
        <div key={label} className={`col-span-2 grid grid-cols-subgrid py-1.5 ${index === lines.length ? 'border-t border-ink' : ''}`}>
          <dt>{label}</dt>
          <dd className={`figures text-right ${cents < 0 ? 'text-red' : ''}`}>{formatMoney(cents)}</dd>
        </div>
      ))}
    </dl>
  );
}

function Committed({ cash }: { cash: Cash }) {
  const [shown, setShown] = useState(false);
  return (
    <div>
      <button type="button" aria-expanded={shown} onClick={() => setShown(!shown)} className="min-h-11 underline underline-offset-4">
        {shown ? 'Fechar' : 'Ver'} o que está comprometido, {formatMoney(cash.committed)}
      </button>
      {shown && <CommittedList cash={cash} />}
    </div>
  );
}

function CommittedList({ cash }: { cash: Cash }) {
  const day = useDay();
  const { data: offers = [] } = useQuery(offersQuery);
  const rounds = useQuery(roundsQuery());
  const bills = useQuery(txQuery('2020-01-01', addDays(day, 30)));
  const name = (id: string) => {
    const offer = offers.find((row) => row.id === id);
    return offer ? codeOf(offer) : 'Oferta';
  };
  const lines = [
    ...(rounds.data ?? [])
      .filter((round) => round.ended_on === null && !round.self_funded && round.spent_cents < round.budget_cents)
      .map((round) => ({ id: round.id, text: `Teste ${name(round.offer_id)}, ainda não gasto`, cents: round.budget_cents - round.spent_cents })),
    ...(cash.committed_ads > 0 ? [{ id: 'ads', text: 'Anúncio a pagar', cents: cash.committed_ads }] : []),
    ...(bills.data ?? [])
      .filter((tx) => tx.status === 'prevista' && tx.signed_cents < 0)
      .map((tx) => ({ id: tx.id, text: `${tx.note || allTxKinds[tx.kind]}, vence ${formatDay(tx.day, day)}`, cents: tx.amount_cents })),
  ];
  if (rounds.isPending || bills.isPending) return <p className="text-pencil">Carregando</p>;
  if (lines.length === 0) return <p className="text-pencil">Nada comprometido agora</p>;
  return (
    <ul className="max-w-xl border-t">
      {lines.map((line) => (
        <li key={line.id} className="flex justify-between gap-4 border-b py-2">
          <span>{line.text}</span>
          <span className="shrink-0">{formatMoney(line.cents)}</span>
        </li>
      ))}
    </ul>
  );
}

function Outside({ label, cents, note }: { label: string; cents: number; note: string }) {
  return (
    <div>
      <p className="text-second text-pencil">{label}</p>
      <p className={`text-stat ${cents < 0 ? 'text-red' : ''}`}>{formatMoney(cents)}</p>
      <p className="text-second text-pencil">{note}</p>
    </div>
  );
}

function Balance({ bank }: { bank: number }) {
  const day = useDay();
  const from = addDays(day, -29);
  const txs = useQuery(txQuery(from, day));
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle>Saldo em conta nos últimos 30 dias</SectionTitle>
      <Loaded query={txs}>{(rows) => <Chart title="Saldo ao fim de cada dia" kind="line" points={balanceByDay(bank, rows, from, day)} from={from} to={day} />}</Loaded>
    </section>
  );
}
