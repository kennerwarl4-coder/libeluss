import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { controlClass } from '@/components/ui/control';
import { Tag } from '@/components/ui/List';
import { codeOf, type OfferRow } from '@/lib/domain';
import { offersQuery } from '@/lib/queries';
import { prioritiesQuery } from '@/lib/queries-tasks';
import { offerSearch, withoutOfferSearch, type Today } from '@/lib/today';
import { useTasks } from '@/lib/useTasks';

type Props = { today: Today; number: number; isMain?: boolean };

/** Digitar e apertar Enter cria. @ escolhe a oferta. As sugestões só são lidas quando o campo é usado. */
export function NewDelivery({ today, number, isMain = false }: Props) {
  const tasks = useTasks();
  const [text, setText] = useState('');
  const [offer, setOffer] = useState<OfferRow | null>(null);
  const [used, setUsed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { data: offers = [] } = useQuery({ ...offersQuery, enabled: used });
  const { data: priorities = [] } = useQuery({ ...prioritiesQuery, enabled: used });

  const active = offers.filter((row) => row.status === 'ativa');
  const search = offerSearch(text);
  const matches =
    search === null
      ? []
      : active.filter((row) => `${codeOf(row)} ${row.name}`.toLowerCase().includes(search.trim().toLowerCase())).slice(0, 5);

  const taken = new Set(today.deliveries.map((row) => row.title));
  const suggestions = [
    ...active
      .filter((row) => row.next_action && row.next_action_due && row.next_action_due <= today.day)
      .map((row) => ({ title: row.next_action ?? '', offer: row })),
    ...priorities.map((title) => ({ title, offer: null })),
  ]
    .filter((item) => !taken.has(item.title))
    .slice(0, 3);

  async function create(title: string, chosen: OfferRow | null) {
    const clean = title.trim();
    if (!clean) return;
    setText('');
    setOffer(null);
    setError(null);
    const refused = await tasks.add(
      { kind: 'entrega', title: clean, offer_id: chosen?.id ?? null, planned_for: today.day, is_main: isMain },
      chosen?.lt_code ?? null,
    );
    if (!refused) return;
    // Nada do que foi digitado se perde.
    setText(clean);
    setOffer(chosen);
    setError(refused.message);
  }

  function pick(row: OfferRow) {
    setOffer(row);
    setText(withoutOfferSearch(text));
    document.getElementById(`entrega-${number}`)?.focus();
  }

  return (
    <li className="flex flex-col gap-2 border-b px-3 py-2">
      <div className="flex items-center gap-3">
        <span aria-hidden className={isMain ? 'text-section' : ''}>
          {number}.
        </span>
        <input
          id={`entrega-${number}`}
          aria-label={isMain ? 'Entrega principal' : `Entrega ${number}`}
          aria-describedby={`entrega-${number}-erro`}
          autoComplete="off"
          placeholder={isMain ? 'Escolha a entrega principal' : 'Outra entrega, se couber'}
          value={text}
          onFocus={() => setUsed(true)}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
            event.preventDefault();
            if (matches[0]) pick(matches[0]);
            else void create(text, offer);
          }}
          className={`${controlClass} min-w-0 flex-1 ${isMain ? 'text-section' : ''}`}
        />
        {offer && (
          <button type="button" aria-label={`Tirar a oferta ${codeOf(offer)}`} onClick={() => setOffer(null)} className="min-h-11">
            <Tag>{codeOf(offer)}</Tag>
          </button>
        )}
      </div>
      {matches.length > 0 && (
        <Choices label="Ofertas" items={matches.map((row) => ({ key: row.id, text: `${codeOf(row)} ${row.name}`, pick: () => pick(row) }))} />
      )}
      {used && search === null && text === '' && suggestions.length > 0 && (
        <Choices
          label="Sugestões"
          items={suggestions.map((item) => ({
            key: item.title,
            text: item.offer ? `${codeOf(item.offer)}: ${item.title}` : item.title,
            pick: () => void create(item.title, item.offer),
          }))}
        />
      )}
      <p id={`entrega-${number}-erro`} role="alert" className="text-second text-red empty:hidden">
        {error}
      </p>
    </li>
  );
}

function Choices({ label, items }: { label: string; items: { key: string; text: string; pick: () => void }[] }) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-x-5 pl-7 text-second">
      {items.map((item) => (
        <li key={item.key}>
          <button type="button" onClick={item.pick} className="min-h-11 text-left text-pencil underline decoration-line underline-offset-4 hov:bg-paper-mark">
            {item.text}
          </button>
        </li>
      ))}
    </ul>
  );
}
