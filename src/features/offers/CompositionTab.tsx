import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Field';
import { List, Row, Tag } from '@/components/ui/List';
import { MoneyField } from '@/components/ui/MoneyField';
import { SectionTitle } from '@/components/ui/Sheet';
import { itemKinds, type Item, type ItemKind, type Offer } from '@/lib/domain';
import { formatMoney } from '@/lib/money';
import { notify } from '@/lib/notify';
import { useAction } from '@/lib/queries';
import { addItem, removeItem, updateOffer } from '@/lib/rpc';
import { ItemDialog } from './ItemDialog';
import { MaxCpa } from './MaxCpa';
import { useReason } from './useReason';

type Editing = { kind: ItemKind; item?: Item };

export function CompositionTab({ offer }: { offer: Offer }) {
  const [editing, setEditing] = useState<Editing | null>(null);
  const { change, dialog, error } = useReason(offer);
  const restore = useAction((item: Item) => addItem(offer.id, item), 'offer');

  const remove = (item: Item) =>
    change(`${item.name} removido`, async () => {
      await removeItem(item.id);
      notify(`${item.name} removido`, () => restore.push(item));
    });

  return (
    <div className="flex flex-col gap-8">
      {(Object.keys(itemKinds) as ItemKind[]).map((kind) => {
        const rows = offer.offer_items.filter((item) => item.kind === kind).sort((a, b) => a.position - b.position);
        return (
          <section key={kind} className="flex flex-col items-start gap-3">
            <SectionTitle>{itemKinds[kind]}</SectionTitle>
            {rows.length > 0 && (
              <div className="w-full">
                <List label={itemKinds[kind]}>
                  {rows.map((item) => (
                    <Row
                      key={item.id}
                      title={
                        <>
                          {item.name}
                          {item.price_cents !== null && `, ${formatMoney(item.price_cents)}`}{' '}
                          {!item.active && <Tag tone="amber">inativo</Tag>}
                        </>
                      }
                      detail={
                        <>
                          {item.description}
                          {item.checkout_url && (
                            <a
                              href={item.checkout_url}
                              target="_blank"
                              rel="noreferrer"
                              className="block wrap-anywhere underline decoration-line underline-offset-4"
                            >
                              {item.checkout_url}
                            </a>
                          )}
                        </>
                      }
                      action={
                        <>
                          <Button aria-label={`Editar ${item.name}`} onClick={() => setEditing({ kind, item })}>
                            Editar
                          </Button>
                          <Button kind="quiet" aria-label={`Remover ${item.name}`} onClick={() => remove(item)}>
                            Remover
                          </Button>
                        </>
                      }
                    />
                  ))}
                </List>
              </div>
            )}
            <Button id={kind} aria-label={`Adicionar em ${itemKinds[kind]}`} onClick={() => setEditing({ kind })}>
              Adicionar
            </Button>
          </section>
        );
      })}

      <section className="flex max-w-xl flex-col gap-4">
        <SectionTitle>Preço e garantia</SectionTitle>
        <MoneyField
          id="est_price_cents"
          label="Preço estimado"
          value={offer.est_price_cents}
          onChange={(cents) => change('Preço estimado', () => updateOffer(offer.id, { est_price_cents: cents }))}
        />
        <Guarantee
          offer={offer}
          onSave={(days) => change(`Garantia de ${days} dias`, () => updateOffer(offer.id, { guarantee_days: days }))}
        />
        <p role="alert" className="text-red empty:hidden">
          {error?.message ?? restore.error?.message}
        </p>
      </section>

      <MaxCpa offer={offer} />
      {editing && <ItemDialog offer={offer} {...editing} onClose={() => setEditing(null)} />}
      {dialog}
    </div>
  );
}

function Guarantee({ offer, onSave }: { offer: Offer; onSave: (days: number) => void }) {
  const [text, setText] = useState(offer.guarantee_days?.toString() ?? '');
  const [problem, setProblem] = useState<string | null>(null);
  function commit() {
    if (text === (offer.guarantee_days?.toString() ?? '')) return setProblem(null);
    const days = /^\d{1,3}$/.test(text) ? Number(text) : 0;
    if (days < 7) return setProblem('O consumidor tem 7 dias para desistir em compra online. Use 7 ou mais.');
    setProblem(null);
    onSave(days);
  }
  return (
    <TextField
      id="guarantee_days"
      label="Garantia, em dias"
      inputMode="numeric"
      value={text}
      onChange={(event) => setText(event.target.value.trim())}
      onBlur={commit}
      onKeyDown={(event) => event.key === 'Enter' && commit()}
      error={problem}
    />
  );
}
