import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { MoneyField } from '@/components/ui/MoneyField';
import type { Cash } from '@/lib/finance';
import { formatMoney } from '@/lib/money';
import { notify } from '@/lib/notify';
import { useAction } from '@/lib/queries';
import { accountsQuery } from '@/lib/queries-finance';
import { reconcile } from '@/lib/rpc-finance';

type Props = { cash: Pick<Cash, 'bank'>; onClose: () => void; onDone?: () => void };

export function ReconcileDialog({ cash, onClose, onDone }: Props) {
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
      onDone?.();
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
