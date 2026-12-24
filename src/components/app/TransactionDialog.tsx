import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Checkbox, TextField } from '@/components/ui/Field';
import { MoneyField } from '@/components/ui/MoneyField';
import { SelectField } from '@/components/ui/SelectField';
import { useDay } from '@/lib/day';
import { codeOf, options } from '@/lib/domain';
import { txKinds, type TxKind } from '@/lib/finance';
import { notify } from '@/lib/notify';
import { offersQuery, useAction } from '@/lib/queries';
import { addTransaction } from '@/lib/rpc-finance';

const NONE = 'nenhuma';
const hints: Partial<Record<TxKind, string>> = {
  saque_plataforma: 'O valor é o que caiu no banco. A taxa vai no campo próprio.',
  pagamento_anuncio: 'Sai do banco e quita o anúncio. Não conta de novo como despesa.',
  despesa: 'Com oferta, é custo dela. Sem oferta, é despesa geral.',
  retirada: 'Dinheiro que sai para você. Não entra no resultado.',
  aporte: 'Dinheiro seu que entra. Não é receita.',
};

type Props = { onClose: () => void; kind?: TxKind; amount?: number | null; offerId?: string };

export function TransactionDialog({ onClose, kind: startKind = 'despesa', amount: startAmount = null, offerId }: Props) {
  const today = useDay();
  const { data: offers = [] } = useQuery(offersQuery);
  const [kind, setKind] = useState<TxKind>(startKind);
  const [amount, setAmount] = useState(startAmount);
  const [fee, setFee] = useState<number | null>(null);
  const [day, setDay] = useState(today);
  const [category, setCategory] = useState('geral');
  const [offer, setOffer] = useState(offerId ?? NONE);
  const [note, setNote] = useState('');
  const [planned, setPlanned] = useState(false);
  const [missing, setMissing] = useState(false);

  const future = day > today;
  const withOffer = kind === 'despesa';
  const save = useAction(
    () =>
      addTransaction({
        kind,
        amount: amount ?? 0,
        day,
        category: category.trim() || 'geral',
        offer: withOffer && offer !== NONE ? offer : null,
        note: note.trim() || null,
        planned: planned || future,
        fee: kind === 'saque_plataforma' ? (fee ?? 0) : 0,
      }),
    'money',
    () => {
      notify(planned || future ? 'Movimentação prevista' : 'Movimentação salva');
      onClose();
    },
  );

  return (
    <Dialog
      onClose={onClose}
      title="Nova movimentação"
      submit="Salvar"
      onSubmit={() => {
        setMissing(!amount || !day);
        if (amount && day) save.run(undefined);
      }}
      sending={save.sending}
      error={save.error?.message}
      dirty={amount !== startAmount || note.trim() !== ''}
    >
      <SelectField label="Tipo" value={kind} onChange={setKind} options={options(txKinds)} hint={hints[kind]} />
      <div className="grid gap-4 sm:grid-cols-2">
        <MoneyField label="Valor" value={amount} onChange={setAmount} error={missing && !amount ? 'Informe o valor.' : null} />
        <TextField label={future ? 'Vencimento' : 'Data'} type="date" value={day} onChange={(event) => setDay(event.target.value)} error={missing && !day ? 'Escolha a data.' : null} />
        {kind === 'saque_plataforma' && <MoneyField label="Taxa do saque" value={fee} onChange={setFee} />}
        <TextField label="Categoria" value={category} onChange={(event) => setCategory(event.target.value)} />
      </div>
      {withOffer && (
        <SelectField
          label="Oferta"
          value={offer}
          onChange={setOffer}
          options={[
            { value: NONE, label: 'Sem oferta, despesa geral' },
            ...offers.filter((row) => row.lt_code).map((row) => ({ value: row.id, label: `${codeOf(row)} ${row.name}` })),
          ]}
        />
      )}
      <TextField label="Observação" value={note} onChange={(event) => setNote(event.target.value)} />
      {future ? (
        <p className="text-second text-pencil">Data futura entra como prevista. Confirme quando o dinheiro sair ou entrar.</p>
      ) : (
        <Checkbox label="Ainda não aconteceu, é só prevista" checked={planned} onChange={(event) => setPlanned(event.target.checked)} />
      )}
    </Dialog>
  );
}
