import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { TextField } from '@/components/ui/Field';
import { List, Row } from '@/components/ui/List';
import { MoneyField } from '@/components/ui/MoneyField';
import { SelectField } from '@/components/ui/SelectField';
import { assetKinds, type Asset, type AssetKind, type Offer } from '@/lib/domain';
import { formatMoney } from '@/lib/money';
import { notify } from '@/lib/notify';
import { useAction } from '@/lib/queries';
import { addAsset, removeAsset } from '@/lib/rpc';

type Props = {
  offer: Offer;
  kinds: AssetKind[];
  title: string;
  /** Endereço do botão de adicionar, para o link do portão chegar aqui. */
  fieldId?: string;
  withPrice?: boolean;
};

/** Links da oferta: evidências, concorrentes ou os links de produção. */
export function AssetList({ offer, kinds, title, fieldId, withPrice }: Props) {
  const [adding, setAdding] = useState(false);
  const restore = useAction((asset: Asset) => addAsset(offer.id, asset), 'text');
  const remove = useAction(
    (asset: Asset) => removeAsset(asset.id),
    'text',
    (_done, asset) => notify('Link removido', () => restore.push(asset)),
  );
  const rows = offer.assets
    .filter((asset) => kinds.includes(asset.kind))
    .sort((a, b) => a.created_at.localeCompare(b.created_at));

  return (
    <section className="flex flex-col items-start gap-3">
      <h3>
        {title} <span className="text-second text-pencil">({rows.length})</span>
      </h3>
      {rows.length > 0 && (
        <div className="w-full">
          <List label={title}>
            {rows.map((asset) => (
              <Row
                key={asset.id}
                title={
                  <a href={asset.url} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-4">
                    {asset.title}
                  </a>
                }
                detail={[
                  kinds.length > 1 && assetKinds[asset.kind],
                  asset.price_cents !== null && formatMoney(asset.price_cents),
                  asset.url,
                ]
                  .filter(Boolean)
                  .join(', ')}
                action={
                  <Button kind="quiet" aria-label={`Remover ${asset.title}`} onClick={() => remove.run(asset)}>
                    Remover
                  </Button>
                }
              />
            ))}
          </List>
        </div>
      )}
      <Button id={fieldId} onClick={() => setAdding(true)}>
        Adicionar
      </Button>
      <p role="alert" className="text-red empty:hidden">
        {remove.error?.message ?? restore.error?.message}
      </p>
      {adding && (
        <AssetDialog offer={offer} kinds={kinds} title={title} withPrice={withPrice} onClose={() => setAdding(false)} />
      )}
    </section>
  );
}

function AssetDialog({ offer, kinds, title, withPrice, onClose }: Props & { onClose: () => void }) {
  const [kind, setKind] = useState<AssetKind>(kinds[0] ?? 'outro');
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [price, setPrice] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const add = useAction(
    () => addAsset(offer.id, { kind, title: name.trim(), url: url.trim(), price_cents: price }),
    'text',
    onClose,
  );
  const goodUrl = /^https?:\/\/\S+$/i.test(url.trim());

  return (
    <Dialog
      onClose={onClose}
      title={title}
      submit="Adicionar"
      onSubmit={() => {
        setChecked(true);
        if (name.trim() && goodUrl) add.run(undefined);
      }}
      sending={add.sending}
      error={add.error?.message}
      dirty={Boolean(name.trim() || url.trim())}
    >
      {kinds.length > 1 && (
        <SelectField
          label="Tipo"
          value={kind}
          onChange={setKind}
          options={kinds.map((value) => ({ value, label: assetKinds[value] }))}
        />
      )}
      <TextField
        label="Nome"
        autoFocus
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={checked && !name.trim() ? 'Dê um nome ao link.' : null}
      />
      <TextField
        label="Link"
        inputMode="url"
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        error={checked && !goodUrl ? 'O link precisa começar com http:// ou https://' : null}
      />
      {withPrice && <MoneyField label="Preço do concorrente" value={price} onChange={setPrice} />}
    </Dialog>
  );
}
