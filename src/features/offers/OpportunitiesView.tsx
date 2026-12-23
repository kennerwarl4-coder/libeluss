import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Empty } from '@/components/ui/Feedback';
import { TextField } from '@/components/ui/Field';
import { List, Row } from '@/components/ui/List';
import { codeOf, reached, stageLabel, type OfferRow, type Stage } from '@/lib/domain';
import { useAction } from '@/lib/queries';
import { createIdea } from '@/lib/rpc';
import { GateDialog } from './GateDialog';

const actions: Partial<Record<Stage, { label: string; to: Stage }>> = {
  ideia: { label: 'Pesquisar', to: 'pesquisa' },
  pesquisa: { label: 'Selecionar', to: 'selecionada' },
  selecionada: { label: 'Estruturar', to: 'estruturacao' },
};
const legal = (ok: boolean | null) => (ok === null ? 'ainda não avaliado' : ok ? 'aprovado' : 'reprovado');

export function OpportunitiesView({ offers }: { offers: OfferRow[] }) {
  const [moving, setMoving] = useState<{ offer: OfferRow; to: Stage } | null>(null);
  const rows = offers
    .filter((offer) => offer.status === 'ativa' && !reached(offer.stage, 'estruturacao'))
    .sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || a.op_code.localeCompare(b.op_code));

  return (
    <div className="flex flex-col gap-6">
      <NewIdea />
      <p className="text-second text-pencil">A nota organiza a fila. Não prevê venda.</p>
      {rows.length === 0 ? (
        <Empty>Nenhuma oportunidade na fila. Escreva uma ideia acima</Empty>
      ) : (
        <List label="Oportunidades">
          {rows.map((offer) => {
            const action = actions[offer.stage];
            return (
              <Row
                key={offer.id}
                holes
                title={
                  <Link to={`/ofertas/${codeOf(offer)}`} className="underline decoration-line underline-offset-4">
                    {offer.name}
                  </Link>
                }
                detail={`${codeOf(offer)}, ${stageLabel[offer.stage]}. Filtro jurídico: ${legal(offer.legal_ok)}. ${
                  offer.score === null ? 'Sem nota' : `Nota ${Math.round(offer.score)}`
                }`}
                action={
                  action && (
                    <Button
                      aria-label={`${action.label} ${offer.name}`}
                      onClick={() => setMoving({ offer, to: action.to })}
                    >
                      {action.label}
                    </Button>
                  )
                }
              />
            );
          })}
        </List>
      )}
      {moving && <GateDialog offer={moving.offer} to={moving.to} onClose={() => setMoving(null)} />}
    </div>
  );
}

function NewIdea() {
  const [name, setName] = useState('');
  const create = useAction((text: string) => createIdea(text), 'offer', () => setName(''));
  return (
    <form
      className="flex max-w-xl items-end gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (name.trim()) create.run(name.trim());
      }}
    >
      <div className="flex-1">
        <TextField
          label="Nova ideia"
          placeholder="Escreva o nome e aperte Enter"
          autoComplete="off"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={create.error?.message}
        />
      </div>
      <Button type="submit" sending={create.sending && 'Salvando'}>
        Criar
      </Button>
    </form>
  );
}
