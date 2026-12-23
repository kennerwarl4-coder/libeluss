import { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Checkbox, TextArea, TextField } from '@/components/ui/Field';
import { MoneyField } from '@/components/ui/MoneyField';
import { itemKinds, type Item, type ItemKind, type Offer } from '@/lib/domain';
import { useAction } from '@/lib/queries';
import { addItem, addNote, updateItem } from '@/lib/rpc';
import { needsReason } from './useReason';

type Props = { offer: Offer; kind: ItemKind; item?: Item; onClose: () => void };

export function ItemDialog({ offer, kind, item, onClose }: Props) {
  const [name, setName] = useState(item?.name ?? '');
  const [price, setPrice] = useState(item?.price_cents ?? null);
  const [url, setUrl] = useState(item?.checkout_url ?? '');
  const [active, setActive] = useState(item?.active ?? true);
  const [reason, setReason] = useState('');
  const [checked, setChecked] = useState(false);

  const free = kind === 'entregavel' || kind === 'bonus';
  const late = needsReason(offer);
  const problems = {
    name: name.trim() ? null : 'Dê um nome.',
    price: free || price !== null ? null : 'Este tipo de item precisa de preço.',
    url: !url.trim() || /^https?:\/\/\S+$/i.test(url.trim()) ? null : 'O link precisa começar com http:// ou https://',
    reason: !late || reason.trim() ? null : 'Escreva o motivo.',
  };
  const show = (problem: string | null) => (checked ? problem : null);

  const save = useAction(
    async () => {
      const fields = { name: name.trim(), price_cents: price, checkout_url: url.trim() || null, active };
      if (item) await updateItem(item.id, fields);
      else {
        const last = Math.max(0, ...offer.offer_items.map((row) => row.position));
        await addItem(offer.id, { ...fields, kind, position: last + 1 });
      }
      if (late) await addNote(offer.id, { kind: 'alteracao', body: `${fields.name}: ${reason.trim()}` });
    },
    'offer',
    onClose,
  );

  return (
    <Dialog
      onClose={onClose}
      title={item ? `Editar ${item.name}` : `Adicionar em ${itemKinds[kind]}`}
      submit="Salvar"
      onSubmit={() => {
        setChecked(true);
        if (Object.values(problems).every((problem) => problem === null)) save.run(undefined);
      }}
      sending={save.sending}
      error={save.error?.message}
      dirty={name !== (item?.name ?? '') || url !== (item?.checkout_url ?? '') || reason !== ''}
    >
      <TextField
        label="Nome"
        autoFocus
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={show(problems.name)}
      />
      {!free && (
        <>
          <MoneyField label="Preço" value={price} onChange={setPrice} error={show(problems.price)} />
          <TextField
            label="Link do checkout"
            inputMode="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            error={show(problems.url)}
          />
        </>
      )}
      <Checkbox label="Ativo" checked={active} onChange={(event) => setActive(event.target.checked)} />
      {late && (
        <TextArea
          label="Motivo da mudança, em uma frase"
          rows={2}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          error={show(problems.reason)}
        />
      )}
    </Dialog>
  );
}
