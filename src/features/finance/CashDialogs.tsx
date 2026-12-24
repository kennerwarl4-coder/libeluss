import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { TextField } from '@/components/ui/Field';
import { MoneyField } from '@/components/ui/MoneyField';
import type { Cash } from '@/lib/finance';
import { formatMoney } from '@/lib/money';
import { notify } from '@/lib/notify';
import { useAction } from '@/lib/queries';
import { accountsQuery } from '@/lib/queries-finance';
import { reconcile, setReserve } from '@/lib/rpc-finance';

type Props = { cash: Cash; onClose: () => void };

export function ReconcileDialog({ cash, onClose }: Props) {
  const { data: accounts } = useQuery(accountsQuery);
  const bank = accounts?.find((account) => account.kind === 'banco');
  const [real, setReal] = useState<number | null>(null);
  // Nenhum ajuste é gravado antes de a diferença aparecer na tela.
  const [compared, setCompared] = useState<number | null>(null);
  const [missing, setMissing] = useState(false);
  const save = useAction(
    () => reconcile(bank?.id ?? '', real ?? 0),
    'money',
    (difference) => {
      notify(difference === 0 ? 'O saldo confere' : `Ajuste de ${formatMoney(difference)} gravado`);
      onClose();
    },
  );
  const difference = real === null || compared !== real ? null : real - cash.bank;
  return (
    <Dialog
      onClose={onClose}
      title="Conferir saldo"
      description={bank?.name}
      submit={difference === null ? 'Comparar' : difference === 0 ? 'Confere' : 'Gravar ajuste'}
      onSubmit={() => {
        setMissing(real === null);
        if (difference === null) setCompared(real);
        else if (bank) save.run(undefined);
      }}
      sending={save.sending}
      error={save.error?.message}
    >
      <p>No sistema: {formatMoney(cash.bank)}</p>
      <MoneyField
        label="Quanto o banco mostra agora"
        value={real}
        onChange={setReal}
        allowNegative
        error={missing && real === null ? 'Digite o saldo que aparece no banco.' : null}
      />
      {difference !== null && (
        <p role="status">
          {difference === 0
            ? 'Os dois saldos são iguais. Nada será gravado.'
            : `Diferença de ${formatMoney(difference)}. Ela vira um ajuste identificado em Movimentações.`}
        </p>
      )}
    </Dialog>
  );
}

export function ReserveDialog({ cash, onClose }: Props) {
  const [amount, setAmount] = useState<number | null>(cash.reserve);
  const [reason, setReason] = useState('');
  const [missing, setMissing] = useState(false);
  const save = useAction(
    () => setReserve(amount ?? 0, reason.trim()),
    'money',
    () => {
      notify('Reserva alterada');
      onClose();
    },
  );
  return (
    <Dialog
      onClose={onClose}
      title="Mudar reserva"
      description="A reserva é o dinheiro que não entra em teste nem em despesa."
      submit="Salvar"
      onSubmit={() => {
        const incomplete = amount === null || !reason.trim();
        setMissing(incomplete);
        if (!incomplete) save.run(undefined);
      }}
      sending={save.sending}
      error={save.error?.message}
      dirty={reason.trim() !== ''}
    >
      <MoneyField label="Reserva" value={amount} onChange={setAmount} error={missing && amount === null ? 'Informe o valor.' : null} />
      <TextField
        label="Motivo"
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        error={missing && !reason.trim() ? 'Mexer na reserva exige motivo.' : null}
      />
    </Dialog>
  );
}
