import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Checkbox, TextField } from '@/components/ui/Field';
import { SelectField } from '@/components/ui/SelectField';
import { useDay } from '@/lib/day';
import { codeOf } from '@/lib/domain';
import { notify } from '@/lib/notify';
import { offersQuery, todayQuery } from '@/lib/queries';
import { useTasks } from '@/lib/useTasks';
import { FreeSlot } from './useTaskMove';

const NONE = 'nenhuma';
const kinds = [
  { value: 'entrega', label: 'Entrega, com prova' },
  { value: 'tarefa', label: 'Tarefa menor' },
] as const;

type Props = { onClose: () => void; offerId?: string | undefined; day?: string | null };

export function TaskDialog({ onClose, offerId, day: startDay }: Props) {
  const today = useDay();
  const tasks = useTasks();
  const { data: offers = [] } = useQuery(offersQuery);
  const { data: now } = useQuery(todayQuery);
  const [kind, setKind] = useState<'entrega' | 'tarefa'>('entrega');
  const [title, setTitle] = useState('');
  const [day, setDay] = useState(startDay === undefined ? today : (startDay ?? ''));
  const [offer, setOffer] = useState(offerId ?? NONE);
  const [system, setSystem] = useState(false);
  const [missing, setMissing] = useState(false);
  const [sending, setSending] = useState(false);
  const [refusal, setRefusal] = useState<{ code: string; message: string } | null>(null);
  const full = refusal?.code === 'LIMITE_ENTREGAS';

  async function submit() {
    setMissing(!title.trim());
    if (!title.trim() || sending) return;
    setSending(true);
    const chosen = offers.find((row) => row.id === offer);
    const isMain = kind === 'entrega' && day === today && now?.deliveries.every((row) => !row.is_main);
    const error = await tasks.add(
      { kind, title: title.trim(), offer_id: chosen?.id ?? null, planned_for: day || null, is_main: Boolean(isMain), is_system: system },
      chosen?.lt_code ?? null,
    );
    setSending(false);
    setRefusal(error);
    if (error) return;
    notify(kind === 'entrega' ? 'Entrega criada' : 'Tarefa criada');
    onClose();
  }

  return (
    <Dialog
      onClose={onClose}
      title="Nova tarefa ou entrega"
      submit="Criar"
      onSubmit={() => void submit()}
      sending={sending}
      error={refusal?.message}
      dirty={title.trim() !== ''}
    >
      <TextField
        label="O que será feito"
        autoFocus
        autoComplete="off"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        error={missing && !title.trim() ? 'Escreva o que será feito.' : null}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Tipo" value={kind} onChange={setKind} options={kinds} />
        <TextField
          label="Dia"
          type="date"
          value={day}
          onChange={(event) => {
            setDay(event.target.value);
            setRefusal(null);
          }}
          hint={day ? undefined : 'Sem dia, fica na semana.'}
        />
      </div>
      {full && <FreeSlot day={day} onFree={() => setRefusal(null)} />}
      <SelectField
        label="Oferta"
        value={offer}
        onChange={setOffer}
        options={[
          { value: NONE, label: 'Sem oferta' },
          ...offers
            .filter((row) => row.status === 'ativa' || row.id === offerId)
            .map((row) => ({ value: row.id, label: `${codeOf(row)} ${row.name}` })),
        ]}
      />
      <Checkbox label="Trabalho no próprio sistema" checked={system} onChange={(event) => setSystem(event.target.checked)} />
    </Dialog>
  );
}
