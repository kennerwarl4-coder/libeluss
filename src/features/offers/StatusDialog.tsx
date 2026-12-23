import { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { TextArea, TextField } from '@/components/ui/Field';
import { SelectField } from '@/components/ui/SelectField';
import { useDay } from '@/lib/day';
import { addDays } from '@/lib/date';
import { stageLabel, stages, type OfferRow, type Stage, type Status } from '@/lib/domain';
import { notify } from '@/lib/notify';
import { useAction } from '@/lib/queries';
import { moveOffer, setOfferStatus } from '@/lib/rpc';

const texts: Record<Status, { title: string; submit: string; done: string }> = {
  pausada: { title: 'Pausar oferta', submit: 'Pausar', done: 'Oferta pausada' },
  descartada: { title: 'Descartar oferta', submit: 'Descartar', done: 'Oferta descartada' },
  arquivada: { title: 'Arquivar oferta', submit: 'Arquivar', done: 'Oferta arquivada' },
  ativa: { title: 'Reativar oferta', submit: 'Reativar', done: 'Oferta reativada' },
};

type Props = { offer: OfferRow; status: Status; onClose: () => void };

/** Pausar, descartar, arquivar ou reativar. O banco confere o que falta e a tela mostra no campo. */
export function StatusDialog({ offer, status, onClose }: Props) {
  const day = useDay();
  const [reason, setReason] = useState('');
  const [learning, setLearning] = useState('');
  const [reviewOn, setReviewOn] = useState(addDays(day, 14));
  const text = texts[status];
  const change = useAction(
    () => setOfferStatus(offer.id, status, { reason, learning, reviewOn: status === 'pausada' ? reviewOn : '' }),
    'offer',
    () => {
      notify(text.done);
      onClose();
    },
  );
  const { code = '', message = null } = change.error ?? {};
  const fieldError = (...codes: string[]) => (codes.includes(code) ? message : null);

  return (
    <Dialog
      onClose={onClose}
      title={text.title}
      description={offer.name}
      submit={text.submit}
      onSubmit={() => change.run(undefined)}
      sending={change.sending}
      error={['MOTIVO', 'DATA', 'APRENDIZADO', 'LIMITE'].includes(code) ? null : message}
      dirty={Boolean(reason.trim() || learning.trim())}
    >
      {(status !== 'ativa' || code === 'LIMITE') && (
        <TextArea
          label="Motivo"
          rows={2}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          error={fieldError('MOTIVO', 'LIMITE')}
        />
      )}
      {status === 'pausada' && (
        <TextField
          label="Rever em"
          type="date"
          value={reviewOn}
          onChange={(event) => setReviewOn(event.target.value)}
          error={fieldError('DATA')}
        />
      )}
      {status === 'descartada' && (
        <TextArea
          label="O que você aprendeu"
          value={learning}
          onChange={(event) => setLearning(event.target.value)}
          error={fieldError('APRENDIZADO')}
        />
      )}
      {status === 'ativa' && <p>Ela volta para a etapa {stageLabel[offer.stage]}.</p>}
    </Dialog>
  );
}

/** Voltar de etapa sempre pede motivo. */
export function BackDialog({ offer, onClose }: { offer: OfferRow; onClose: () => void }) {
  const earlier = stages.slice(0, stages.indexOf(offer.stage)).reverse();
  const [to, setTo] = useState<Stage | undefined>(earlier[0]);
  const [reason, setReason] = useState('');
  const move = useAction(
    (stage: Stage) => moveOffer(offer.id, stage, reason.trim() || null),
    'offer',
    (_moved, stage) => {
      notify(`${offer.name}: ${stageLabel[stage]}`);
      onClose();
    },
  );
  const atField = move.error?.code === 'MOTIVO';
  return (
    <Dialog
      onClose={onClose}
      title="Voltar de etapa"
      description={offer.name}
      submit="Voltar"
      onSubmit={() => to && move.run(to)}
      sending={move.sending}
      error={atField ? null : move.error?.message}
      dirty={reason.trim() !== ''}
    >
      <SelectField
        label="Voltar para"
        value={to}
        onChange={setTo}
        options={earlier.map((stage) => ({ value: stage, label: stageLabel[stage] }))}
      />
      <TextArea
        label="Motivo"
        rows={2}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        error={atField ? move.error?.message : null}
      />
    </Dialog>
  );
}
