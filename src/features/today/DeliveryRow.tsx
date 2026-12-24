import { useState } from 'react';
import type { useTaskMove } from '@/components/app/useTaskMove';
import { Button } from '@/components/ui/Button';
import { controlClass } from '@/components/ui/control';
import { Checkbox } from '@/components/ui/Field';
import { Struck, Tag } from '@/components/ui/List';
import { Menu } from '@/components/ui/Menu';
import { addDays } from '@/lib/date';
import { options } from '@/lib/domain';
import { notify } from '@/lib/notify';
import { blockTask, finishTask, makeMain, unblockTask, updateTask } from '@/lib/rpc-tasks';
import { movedLabel, type Delivery, type Moved } from '@/lib/today';
import { useTasks } from '@/lib/useTasks';

type Props = {
  delivery: Delivery;
  number: number;
  currentMain: string | undefined;
  today: string;
  moves: ReturnType<typeof useTaskMove>;
};

export function DeliveryRow({ delivery, number, currentMain, today, moves }: Props) {
  const tasks = useTasks();
  const [open, setOpen] = useState<'finish' | 'block' | null>(null);
  const done = delivery.status === 'concluida';
  const blocked = delivery.status === 'bloqueada';
  const saved = !delivery.id.startsWith('nova-');
  const close = () => setOpen(null);
  const run = async (work: Promise<Error | null>) => {
    const error = await work;
    if (error) notify(error.message);
  };
  const details = [
    delivery.code,
    delivery.is_main && 'entrega principal',
    delivery.postponed > 0 && `adiada ${delivery.postponed === 1 ? 'uma vez' : `${delivery.postponed} vezes`}`,
  ].filter(Boolean);

  return (
    <li className="flex flex-col gap-3 border-b px-3 py-2">
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1 basis-48">
          <div className={`wrap-anywhere ${delivery.is_main ? 'text-section' : ''}`}>
            {done ? <Struck>{`${number}. ${delivery.title}`}</Struck> : `${number}. ${delivery.title}`}
          </div>
          <div className="text-second text-pencil">
            {done ? (
              <span className="wrap-anywhere">
                Prova: {delivery.proof}. Moveu: {delivery.moved && movedLabel[delivery.moved].toLowerCase()}
              </span>
            ) : (
              details.join(', ')
            )}
            {blocked && <span className="block text-red">Bloqueada: {delivery.blocker}</span>}
          </div>
        </div>
        {done ? (
          <Tag tone="green">concluída</Tag>
        ) : (
          <div className="flex gap-2">
            <Button kind={delivery.is_main ? 'main' : 'secondary'} aria-label={`Concluir: ${delivery.title}`} disabled={!saved} onClick={() => setOpen(open === 'finish' ? null : 'finish')}>
              Concluir
            </Button>
            {saved && (
              <Menu
                label="Mais"
                items={[
                  ...(delivery.is_main ? [] : [{ label: 'Tornar principal', onSelect: () => void run(tasks.attempt(() => makeMain(delivery.id, currentMain))) }]),
                  blocked
                    ? { label: 'Desbloquear', onSelect: () => void run(tasks.patch(delivery.id, { status: 'a_fazer', blocker: null }, () => unblockTask(delivery.id))) }
                    : { label: 'Bloquear', onSelect: () => setOpen('block') },
                  { label: 'Amanhã', onSelect: () => void moves.move(delivery, addDays(today, 1)) },
                  { label: 'Semana, sem dia', onSelect: () => void moves.move(delivery, null) },
                  { label: 'Cancelar', danger: true, onSelect: () => void moves.cancel(delivery) },
                ]}
              />
            )}
          </div>
        )}
      </div>
      {open === 'finish' && !done && <Finish delivery={delivery} onClose={close} />}
      {open === 'block' && !blocked && (
        <Block
          title={delivery.title}
          onClose={close}
          onSave={(reason) => {
            close();
            void run(tasks.patch(delivery.id, { status: 'bloqueada', blocker: reason }, () => blockTask(delivery.id, reason)));
          }}
        />
      )}
    </li>
  );
}

function Finish({ delivery, onClose }: { delivery: Delivery; onClose: () => void }) {
  const tasks = useTasks();
  const [proof, setProof] = useState('');
  const [moved, setMoved] = useState<Moved | null>(null);
  const [system, setSystem] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!proof.trim() || !moved) return setError(proof.trim() ? 'Diga o que esta entrega moveu.' : 'Cole o link ou escreva a prova.');
    const text = proof.trim();
    const undo = () => void tasks.reopen(delivery.id);
    const refused = await tasks.patch(delivery.id, { status: 'concluida', proof: text, moved }, async () => {
      if (system) await updateTask(delivery.id, { is_system: true });
      await finishTask(delivery.id, text, moved);
    });
    if (refused) return setError(refused.message);
    onClose();
    notify('Entrega concluída', undo);
  }

  return (
    <form
      aria-label={`Concluir ${delivery.title}`}
      className="flex flex-col gap-3 pl-6"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
    >
      <label className="flex flex-col gap-1 text-second text-pencil">
        Prova: link ou texto curto
        <input autoFocus autoComplete="off" value={proof} onChange={(event) => setProof(event.target.value)} className={controlClass} />
      </label>
      <fieldset className="flex flex-wrap items-center gap-x-5">
        <legend className="text-second text-pencil">O que ela moveu</legend>
        {options(movedLabel).map(({ value, label }) => (
          <label key={value} className="inline-flex min-h-11 cursor-pointer items-center gap-2">
            <input type="radio" name={`moveu-${delivery.id}`} checked={moved === value} onChange={() => setMoved(value)} className="size-5 accent-ink" />
            {label}
          </label>
        ))}
      </fieldset>
      <Checkbox label="Trabalho no próprio sistema" checked={system} onChange={(event) => setSystem(event.target.checked)} />
      <p role="alert" className="text-red empty:hidden">
        {error}
      </p>
      <div className="flex gap-3">
        <Button kind="main" type="submit">
          Salvar prova
        </Button>
        <Button kind="quiet" onClick={onClose}>
          Fechar
        </Button>
      </div>
    </form>
  );
}

function Block({ title, onSave, onClose }: { title: string; onSave: (reason: string) => void; onClose: () => void }) {
  const [reason, setReason] = useState('');
  return (
    <form
      className="flex flex-wrap items-end gap-3 pl-6"
      onSubmit={(event) => {
        event.preventDefault();
        if (reason.trim()) onSave(reason.trim());
      }}
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
    >
      <label className="flex min-w-40 flex-1 flex-col gap-1 text-second text-pencil">
        O que está bloqueando
        <input autoFocus autoComplete="off" aria-label={`O que está bloqueando: ${title}`} value={reason} onChange={(event) => setReason(event.target.value)} className={controlClass} />
      </label>
      <Button type="submit" disabled={!reason.trim()}>
        Bloquear
      </Button>
      <Button kind="quiet" onClick={onClose}>
        Fechar
      </Button>
    </form>
  );
}
