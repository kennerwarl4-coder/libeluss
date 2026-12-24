import { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { TextField } from '@/components/ui/Field';
import { MoneyField } from '@/components/ui/MoneyField';
import type { Cash } from '@/lib/finance';
import { notify } from '@/lib/notify';
import { useAction } from '@/lib/queries';
import { setReserve } from '@/lib/rpc-finance';

export function ReserveDialog({ cash, onClose }: { cash: Cash; onClose: () => void }) {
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
