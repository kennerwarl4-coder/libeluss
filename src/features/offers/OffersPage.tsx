import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Loaded } from '@/components/ui/Loaded';
import { PageTitle, Sheet } from '@/components/ui/Sheet';
import { Tabs } from '@/components/ui/Tabs';
import { offersQuery } from '@/lib/queries';
import { ExistingOfferDialog } from './ExistingOffer';
import { ListView } from './ListView';
import { OpportunitiesView } from './OpportunitiesView';
import { PipelineView } from './PipelineView';

const views = ['lista', 'esteira', 'oportunidades'] as const;
type View = (typeof views)[number];

export function OffersPage() {
  const [params, setParams] = useSearchParams();
  const offers = useQuery(offersQuery);
  // Quem ainda só tem ideias não precisa ver uma lista vazia.
  const onlyIdeas = offers.data !== undefined && !offers.data.some((offer) => offer.lt_code) && !params.has('situacao');
  const view: View = views.find((name) => name === params.get('ver')) ?? (onlyIdeas ? 'oportunidades' : 'lista');
  function toggleNew(open: boolean) {
    const next = new URLSearchParams(params);
    if (open) next.set('novo', '1');
    else next.delete('novo');
    setParams(next, { replace: true });
  }

  return (
    <Sheet>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageTitle>Ofertas</PageTitle>
        <Button onClick={() => toggleNew(true)}>Cadastrar oferta que já existe</Button>
      </div>
      <Tabs
        label="Formas de ver as ofertas"
        value={view}
        onChange={(next) => setParams({ ver: next })}
        tabs={[
          { value: 'lista', label: 'Lista', content: <Loaded query={offers}>{(rows) => <ListView offers={rows} />}</Loaded> },
          {
            value: 'esteira',
            label: 'Esteira',
            content: <Loaded query={offers}>{(rows) => <PipelineView offers={rows} />}</Loaded>,
          },
          {
            value: 'oportunidades',
            label: 'Oportunidades',
            content: <Loaded query={offers}>{(rows) => <OpportunitiesView offers={rows} />}</Loaded>,
          },
        ]}
      />
      {params.has('novo') && <ExistingOfferDialog onClose={() => toggleNew(false)} />}
    </Sheet>
  );
}
