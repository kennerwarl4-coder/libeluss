import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';
import { Dialog } from '@/components/ui/Dialog';
import { TextArea } from '@/components/ui/Field';
import { Struck } from '@/components/ui/List';
import { Loaded } from '@/components/ui/Loaded';
import { codeOf, stageLabel, type OfferRow, type Stage } from '@/lib/domain';
import { notify } from '@/lib/notify';
import { gateQuery, useAction } from '@/lib/queries';
import { moveOffer } from '@/lib/rpc';
import { gateLink } from './gateLinks';

type Props = { offer: OfferRow; to: Stage; onClose: () => void };

/** Portão: mostra o que falta e decide se a oferta avança. */
export function GateDialog({ offer, to, onClose }: Props) {
  const gate = useQuery({ ...gateQuery(offer.id, to), staleTime: 0 });
  const [reason, setReason] = useState('');
  const [missing, setMissing] = useState(false);
  const move = useAction(
    () => moveOffer(offer.id, to, reason.trim() || null),
    'offer',
    (moved) => {
      const born = moved.lt_code !== null && offer.lt_code === null;
      notify(born ? `${offer.name} agora é ${moved.lt_code}` : `${offer.name}: ${stageLabel[to]}`);
      onClose();
    },
  );

  const pending = gate.data?.filter((item) => !item.ok) ?? [];
  const locked = pending.filter((item) => item.locked);
  const needsReason = pending.length > 0 || move.error?.code === 'LIMITE' || move.error?.code === 'PORTAO';
  const blocked = locked.length > 0;

  function submit() {
    const empty = needsReason && !reason.trim();
    setMissing(empty);
    if (!empty) move.run(undefined);
  }

  return (
    <Dialog
      onClose={onClose}
      title={`Avançar para ${stageLabel[to]}`}
      description={`${codeOf(offer)} ${offer.name}`}
      submit={gate.data && !blocked ? (needsReason ? 'Avançar mesmo assim' : 'Avançar') : undefined}
      onSubmit={submit}
      sending={move.sending}
      error={move.error?.message}
      dirty={reason.trim() !== ''}
    >
      <Loaded query={gate}>
        {(items) => (
          <ul className="border-t">
            {items.map((item) => (
              <li key={item.item} className="flex min-h-11 items-center justify-between gap-4 border-b py-1">
                {item.ok ? (
                  <span>
                    <Struck>{item.item}</Struck>
                  </span>
                ) : (
                  <>
                    <span>
                      {item.item}
                      {item.locked && <span className="text-second text-red">, obrigatório</span>}
                    </span>
                    <Link
                      to={gateLink(codeOf(offer), item.item)}
                      onClick={onClose}
                      className="flex min-h-11 shrink-0 items-center underline underline-offset-4"
                    >
                      Resolver
                    </Link>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </Loaded>
      {blocked && <p>Item obrigatório protege você de risco legal ou de perder o controle. Não aceita exceção.</p>}
      {gate.data && !blocked && needsReason && (
        <TextArea
          label="Motivo para avançar mesmo assim"
          hint="Fica registrado no Diário como exceção."
          rows={2}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          error={missing ? 'Escreva o motivo.' : null}
        />
      )}
    </Dialog>
  );
}
