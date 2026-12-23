import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { controlClass } from '@/components/ui/control';
import { Checkbox } from '@/components/ui/Field';
import { SelectField } from '@/components/ui/SelectField';
import { SectionTitle } from '@/components/ui/Sheet';
import { fronts, options, type Check, type Front, type Offer } from '@/lib/domain';
import { useAction } from '@/lib/queries';
import { addCheck, updateCheck } from '@/lib/rpc';
import { AssetList } from './AssetList';

const side: Front[] = ['produto', 'pagina', 'criativos', 'infraestrutura'];

export function ProductionTab({ offer }: { offer: Offer }) {
  const [front, setFront] = useState<Front>('produto');
  return (
    <div className="flex flex-col gap-8">
      {offer.checklist_items.length === 0 ? (
        <p id="frentes" tabIndex={-1} className="text-pencil">
          O checklist nasce quando a oferta é selecionada e ganha o código LT.
        </p>
      ) : (
        <div id="frentes" tabIndex={-1} className="flex flex-col gap-8">
          <div className="md:hidden">
            <SelectField label="Frente" value={front} onChange={setFront} options={options(fronts)} />
          </div>
          <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-4">
            {side.map((name) => (
              <FrontList key={name} offer={offer} front={name} hidden={name !== front} />
            ))}
          </div>
          <FrontList offer={offer} front="revisao" hidden={front !== 'revisao'} />
        </div>
      )}
      <AssetList
        offer={offer}
        title="Links da oferta"
        kinds={['pagina', 'checkout', 'entrega', 'dominio', 'repositorio', 'documento', 'material', 'criativo', 'outro']}
      />
    </div>
  );
}

function FrontList({ offer, front, hidden }: { offer: Offer; front: Front; hidden: boolean }) {
  const [label, setLabel] = useState('');
  const checks = offer.checklist_items.filter((check) => check.front === front).sort((a, b) => a.position - b.position);
  const essential = checks.filter((check) => check.essential);
  const add = useAction(
    (text: string) => {
      const last = Math.max(0, ...offer.checklist_items.map((check) => check.position));
      return addCheck(offer.id, { front, label: text, essential: false, position: last + 1 });
    },
    'text',
    () => setLabel(''),
  );
  return (
    <section className={hidden ? 'hidden md:block' : ''}>
      <SectionTitle>{fronts[front]}</SectionTitle>
      <p className="text-second text-pencil">
        {essential.filter((check) => check.done_at).length} de {essential.length} essenciais
      </p>
      <ul className="mt-2 border-t">
        {checks.map((check) => (
          <CheckRow key={check.id} check={check} />
        ))}
      </ul>
      <form
        className="mt-2 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (label.trim()) add.run(label.trim());
        }}
      >
        <input
          aria-label={`Novo item em ${fronts[front]}`}
          placeholder="Novo item, opcional"
          value={label}
          onChange={(event) => setLabel(event.target.value)}
          className={controlClass}
        />
        {label.trim() && (
          <Button type="submit" sending={add.sending && 'Salvando'}>
            Criar
          </Button>
        )}
      </form>
      <p role="alert" className="text-second text-red empty:hidden">
        {add.error?.message}
      </p>
    </section>
  );
}

function CheckRow({ check }: { check: Check }) {
  const client = useQueryClient();
  const [proof, setProof] = useState(check.proof ?? '');
  const save = useAction((patch: Partial<Check>) => updateCheck(check.id, patch), 'text');

  /** Marca na hora; se o banco recusar, volta ao que era. */
  async function toggle(done: boolean) {
    const done_at = done ? new Date().toISOString() : null;
    await client.cancelQueries({ queryKey: ['offer'] });
    const before = client.getQueriesData<Offer>({ queryKey: ['offer'] });
    client.setQueriesData<Offer>({ queryKey: ['offer'] }, (offer) =>
      // O histórico da oferta usa a mesma família de chaves e é uma lista, sem checklist.
      offer && 'checklist_items' in offer
        ? {
            ...offer,
            checklist_items: offer.checklist_items.map((item) => (item.id === check.id ? { ...item, done_at } : item)),
          }
        : offer,
    );
    try {
      await save.runAsync({ done_at });
    } catch {
      for (const [key, data] of before) client.setQueryData(key, data);
    }
  }

  const commitProof = () => {
    if ((proof.trim() || null) !== check.proof) save.run({ proof: proof.trim() || null });
  };

  return (
    <li className="border-b py-1">
      <Checkbox
        label={
          <>
            {check.label}
            {!check.essential && <span className="text-second text-pencil">, opcional</span>}
          </>
        }
        checked={check.done_at !== null}
        onChange={(event) => void toggle(event.target.checked)}
      />
      {check.done_at && (
        <input
          aria-label={`Prova de ${check.label}`}
          placeholder="Colar a prova, se quiser"
          value={proof}
          onChange={(event) => setProof(event.target.value)}
          onBlur={commitProof}
          onKeyDown={(event) => event.key === 'Enter' && commitProof()}
          className={`${controlClass} mb-1 text-second`}
        />
      )}
      {!check.essential && !check.done_at && (
        <button
          type="button"
          onClick={() => save.run({ essential: true })}
          className="block min-h-11 text-second text-pencil underline underline-offset-4"
        >
          Tornar essencial
        </button>
      )}
      <p role="alert" className="text-second text-red empty:hidden">
        {save.error?.message}
      </p>
    </li>
  );
}
