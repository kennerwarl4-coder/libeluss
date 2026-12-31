import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Dialog } from '@/components/ui/Dialog';
import { Checkbox, TextField } from '@/components/ui/Field';
import { MoneyField } from '@/components/ui/MoneyField';
import { SelectField } from '@/components/ui/SelectField';
import { existingOfferSaver, type ExistingOffer } from '@/lib/existing-offer';
import { notify } from '@/lib/notify';
import { useAction, workspaceQuery } from '@/lib/queries';
import { netPerSale } from './cpa';

const points = [
  { value: 'producao', label: 'Ainda estou produzindo' },
  { value: 'pronta', label: 'Pronta, sem anúncio' },
  { value: 'rodando', label: 'Com anúncio rodando' },
] as const;
type Point = (typeof points)[number]['value'];

/** Oferta que já existia: um formulário curto no lugar de cinco etapas. */
export function ExistingOfferDialog({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const client = useQueryClient();
  const [saver] = useState(existingOfferSaver);
  const [name, setName] = useState('');
  const [point, setPoint] = useState<Point>('pronta');
  const [price, setPrice] = useState<number | null>(null);
  const [page, setPage] = useState('');
  const [checkout, setCheckout] = useState('');
  const [own, setOwn] = useState(false);
  const [missing, setMissing] = useState(false);

  const save = useAction(
    async (input: Omit<ExistingOffer, 'maxCpa'>) => {
      // Espera a taxa chegar: sem ela, o CPA máximo ficaria vazio sem ninguém notar.
      const { fee_per_order_cents } = await client.ensureQueryData(workspaceQuery);
      const net = netPerSale(undefined, [input.price], fee_per_order_cents)?.cents ?? 0;
      return saver({ ...input, maxCpa: net > 0 ? net : null });
    },
    'offer',
    (code) => {
      notify(`${name.trim()} agora é ${code}`);
      void navigate(`/ofertas/${code}${point === 'rodando' ? '?teste=1' : ''}`);
    },
  );

  function submit() {
    const incomplete = !name.trim() || !price || !own;
    setMissing(incomplete);
    if (incomplete || !price) return;
    save.run({ name: name.trim(), stage: point === 'producao' ? 'producao' : 'pronta', price, page, checkout });
  }

  return (
    <Dialog
      onClose={onClose}
      title="Cadastrar oferta que já existe"
      submit="Cadastrar"
      onSubmit={submit}
      sending={save.sending}
      error={save.error?.message}
      dirty={Boolean(name.trim() || page.trim() || checkout.trim())}
    >
      <TextField label="Nome da oferta" autoFocus autoComplete="off" value={name} onChange={(event) => setName(event.target.value)} error={missing && !name.trim() ? 'Dê um nome.' : null} />
      <SelectField label="Em que pé ela está" value={point} onChange={setPoint} options={[...points]} />
      <MoneyField label="Preço do plano principal" value={price} onChange={setPrice} error={missing && !price ? 'Informe o preço.' : null} />
      <TextField label="Link da página, se tiver" autoComplete="off" value={page} onChange={(event) => setPage(event.target.value)} />
      <TextField label="Link do checkout, se tiver" autoComplete="off" value={checkout} onChange={(event) => setCheckout(event.target.value)} />
      <div>
        <Checkbox label="Não usa marca, personagem ou texto de outra pessoa sem licença" checked={own} onChange={(event) => setOwn(event.target.checked)} />
        {missing && !own && <p className="text-second text-red">Confirme. Sem isso, a oferta não pode avançar.</p>}
      </div>
      <p className="text-second text-pencil">
        {point === 'rodando' ? 'Em seguida você abre o teste, com o orçamento e a data em que o anúncio começou. ' : ''}A garantia entra como 7 dias e o CPA máximo sai do preço menos a taxa. Dá para mudar depois.
      </p>
    </Dialog>
  );
}
