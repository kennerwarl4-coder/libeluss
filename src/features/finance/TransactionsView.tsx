import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { TransactionDialog } from '@/components/app/TransactionDialog';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Empty } from '@/components/ui/Feedback';
import { Struck, Tag } from '@/components/ui/List';
import { Loaded } from '@/components/ui/Loaded';
import { SelectField } from '@/components/ui/SelectField';
import { Amount, Table } from '@/components/ui/Table';
import { addDays, formatDay } from '@/lib/date';
import { useDay } from '@/lib/day';
import { codeOf, options } from '@/lib/domain';
import { allTxKinds, type Tx } from '@/lib/finance';
import { formatMoney } from '@/lib/money';
import { notify } from '@/lib/notify';
import { offersQuery, useAction } from '@/lib/queries';
import { txQuery } from '@/lib/queries-finance';
import { setTransactionStatus } from '@/lib/rpc-finance';
import { PeriodPicker, readPeriod } from './Period';

const ALL = 'todas';
const all = { value: ALL, label: 'Todas' };
const PAGE = 50;
const sum = (rows: Tx[], status: Tx['status']) => rows.filter((tx) => tx.status === status).reduce((total, tx) => total + tx.signed_cents, 0);

export function TransactionsView() {
  const day = useDay();
  const [params, setParams] = useSearchParams();
  const { period, from, to } = readPeriod(params, day, '30');
  // Prevista tem data futura: fora do intervalo escolhido à mão, o período alcança os próximos 30 dias.
  const until = period === 'intervalo' || period === 'anterior' ? to : addDays(day, 30);
  const txs = useQuery(txQuery(from, until));
  const { data: offers = [] } = useQuery(offersQuery);
  const [adding, setAdding] = useState(false);
  const [reversing, setReversing] = useState<Tx | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const confirm = useAction(
    (tx: Tx) => setTransactionStatus(tx.id, 'confirmada', tx.day > day ? day : null),
    'money',
    () => notify('Movimentação confirmada'),
  );

  const read = (name: string) => params.get(name) ?? ALL;
  function filter(name: string, value: string) {
    const next = new URLSearchParams(params);
    if (value === ALL) next.delete(name);
    else next.set(name, value);
    setParams(next, { replace: true });
    setLimit(PAGE);
  }
  const code = (id: string | null) => {
    const offer = offers.find((row) => row.id === id);
    return offer ? codeOf(offer) : '';
  };
  const matches = (tx: Tx) =>
    (read('tipo') === ALL || tx.kind === read('tipo')) &&
    (read('categoria') === ALL || tx.category === read('categoria')) &&
    (read('oferta') === ALL || tx.offer_id === read('oferta'));
  const categories = [...new Set([...(txs.data ?? []).map((tx) => tx.category), ...(read('categoria') === ALL ? [] : [read('categoria')])])].sort();
  const strike = (tx: Tx, text: string) => (tx.status === 'estornada' && text ? <Struck>{text}</Struck> : text);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start gap-4">
        <Button kind="main" onClick={() => setAdding(true)}>
          Nova movimentação
        </Button>
        <PeriodPicker standard="30" />
        <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-3">
          <SelectField label="Tipo" value={read('tipo')} onChange={(value) => filter('tipo', value)} options={[{ value: ALL, label: 'Todos' }, ...options(allTxKinds)]} />
          <SelectField label="Categoria" value={read('categoria')} onChange={(value) => filter('categoria', value)} options={[all, ...categories.map((name) => ({ value: name, label: name }))]} />
          <SelectField
            label="Oferta"
            value={read('oferta')}
            onChange={(value) => filter('oferta', value)}
            options={[all, ...offers.filter((offer) => offer.lt_code).map((offer) => ({ value: offer.id, label: `${codeOf(offer)} ${offer.name}` }))]}
          />
        </div>
      </div>
      <p role="alert" className="text-red empty:hidden">
        {confirm.error?.message}
      </p>
      <Loaded query={txs} rows={5}>
        {(data) => {
          const rows = data.filter(matches);
          if (data.length === 0) return <Empty>Só o saldo inicial, por enquanto</Empty>;
          if (rows.length === 0) return <Empty>Nenhuma movimentação com estes filtros</Empty>;
          return (
            <div className="flex flex-col items-start gap-3">
              <Table
                caption="Movimentações"
                rows={rows.slice(0, limit)}
                rowKey={(tx) => tx.id}
                columns={[
                  { key: 'day', label: 'Data', cell: (tx) => formatDay(tx.day, day) },
                  { key: 'kind', label: 'Tipo', cell: (tx) => <span>{strike(tx, allTxKinds[tx.kind])}</span> },
                  { key: 'category', label: 'Categoria', cell: (tx) => tx.category },
                  { key: 'offer', label: 'Oferta', cell: (tx) => code(tx.offer_id) },
                  { key: 'note', label: 'Observação', cell: (tx) => tx.note },
                  { key: 'amount', label: 'Valor (R$)', figures: true, cell: (tx) => <Value tx={tx} /> },
                  {
                    key: 'action',
                    label: 'Situação',
                    cell: (tx) => (
                      <div className="flex flex-wrap items-center gap-2">
                        {tx.status === 'prevista' && (
                          <>
                            <Tag tone="amber">prevista</Tag>
                            <Button onClick={() => confirm.run(tx)}>Confirmar</Button>
                          </>
                        )}
                        {tx.status === 'estornada' ? (
                          <Tag>estornada</Tag>
                        ) : (
                          <button type="button" className="min-h-11 text-pencil underline underline-offset-4" onClick={() => setReversing(tx)}>
                            Estornar
                          </button>
                        )}
                      </div>
                    ),
                  },
                ]}
              />
              <p className="bg-paper pr-3">
                Total confirmado: {formatMoney(sum(rows, 'confirmada'))}
                {rows.some((tx) => tx.status === 'prevista') && <span className="text-pencil">. Previsto: {formatMoney(sum(rows, 'prevista'))}</span>}
              </p>
              {rows.length > limit && <Button onClick={() => setLimit(limit + PAGE)}>Mostrar mais {Math.min(PAGE, rows.length - limit)}</Button>}
            </div>
          );
        }}
      </Loaded>
      {adding && <TransactionDialog onClose={() => setAdding(false)} />}
      {reversing && <ReverseDialog tx={reversing} onClose={() => setReversing(null)} />}
    </div>
  );
}

const Value = ({ tx }: { tx: Tx }) =>
  tx.status === 'estornada' ? <s className="figures text-pencil">{formatMoney(tx.signed_cents)}</s> : <Amount cents={tx.signed_cents} />;

function ReverseDialog({ tx, onClose }: { tx: Tx; onClose: () => void }) {
  const reverse = useAction(
    () => setTransactionStatus(tx.id, 'estornada'),
    'money',
    () => {
      notify('Movimentação estornada');
      onClose();
    },
  );
  return (
    <Dialog
      onClose={onClose}
      title="Estornar movimentação"
      description={`${allTxKinds[tx.kind]}, ${formatMoney(tx.amount_cents)}`}
      submit="Estornar"
      onSubmit={() => reverse.run(undefined)}
      sending={reverse.sending}
      error={reverse.error?.message}
    >
      <p>Estornar tira o valor de todas as contas. A linha continua na lista, riscada, e não volta a valer. Se errou o valor, estorne e registre de novo.</p>
    </Dialog>
  );
}
