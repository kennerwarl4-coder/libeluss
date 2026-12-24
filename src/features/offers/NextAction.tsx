import { useState } from 'react';
import { controlClass } from '@/components/ui/control';
import type { OfferPatch, OfferRow } from '@/lib/domain';
import { useAction } from '@/lib/queries';
import { updateOffer } from '@/lib/rpc';

/** Próxima ação com data, editável no lugar. Salva ao sair do campo ou no Enter. */
export function NextAction({ offer }: { offer: OfferRow }) {
  const [text, setText] = useState<string>();
  const [due, setDue] = useState<string>();
  const save = useAction((patch: OfferPatch) => updateOffer(offer.id, patch), 'text');

  const shownText = text ?? offer.next_action ?? '';
  const shownDue = due ?? offer.next_action_due ?? '';
  function commit() {
    const patch = { next_action: shownText.trim() || null, next_action_due: shownDue || null };
    if (patch.next_action === offer.next_action && patch.next_action_due === offer.next_action_due) return;
    save.push(patch);
  }

  return (
    <div className="w-full text-left">
      <div className="flex flex-wrap gap-2">
        <input
          aria-label={`Próxima ação de ${offer.name}`}
          placeholder="Definir próxima ação"
          value={shownText}
          onChange={(event) => setText(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => event.key === 'Enter' && commit()}
          className={`${controlClass} min-w-40 flex-1 basis-56`}
        />
        <input
          type="date"
          aria-label={`Data da próxima ação de ${offer.name}`}
          value={shownDue}
          onChange={(event) => setDue(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => event.key === 'Enter' && commit()}
          className={`${controlClass} w-40!`}
        />
      </div>
      {save.error && (
        <button type="button" onClick={commit} className="min-h-11 text-red underline underline-offset-4">
          {save.error.message}
        </button>
      )}
    </div>
  );
}
