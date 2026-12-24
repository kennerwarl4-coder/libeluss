import { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { TextArea } from '@/components/ui/Field';
import { reached, type Offer } from '@/lib/domain';
import { useAction } from '@/lib/queries';
import { addNote } from '@/lib/rpc';

/** De Validação em diante, mexer em preço, composição ou garantia pede motivo e vira nota no Diário. */
export const needsReason = (offer: Offer) => reached(offer.stage, 'validacao');

type Request = { what: string; action: () => Promise<unknown> };

export function useReason(offer: Offer) {
  const [request, setRequest] = useState<Request | null>(null);
  const [reason, setReason] = useState('');
  const [missing, setMissing] = useState(false);
  const close = () => {
    setRequest(null);
    setReason('');
    setMissing(false);
  };
  const apply = useAction(
    async ({ what, action }: Request) => {
      await action();
      if (needsReason(offer)) await addNote(offer.id, { kind: 'alteracao', body: `${what}: ${reason.trim()}` });
    },
    'offer',
    close,
  );

  function change(what: string, action: () => Promise<unknown>) {
    apply.reset();
    if (needsReason(offer)) setRequest({ what, action });
    else apply.push({ what, action });
  }

  const dialog = request && (
    <Dialog
      onClose={close}
      title="Por que mudar agora?"
      description={request.what}
      submit="Salvar mudança"
      onSubmit={() => {
        setMissing(!reason.trim());
        if (reason.trim()) apply.run(request);
      }}
      sending={apply.sending}
      error={apply.error?.message}
      dirty={reason.trim() !== ''}
    >
      <TextArea
        label="Motivo, em uma frase"
        rows={2}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        error={missing ? 'Escreva o motivo.' : null}
      />
    </Dialog>
  );
  return { change, dialog, error: request ? null : apply.error };
}
