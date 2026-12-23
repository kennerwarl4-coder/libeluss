import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';
import { Loaded } from '@/components/ui/Loaded';
import { PageTitle, Sheet } from '@/components/ui/Sheet';
import { Tabs } from '@/components/ui/Tabs';
import { offersQuery } from '@/lib/queries';
import { ListView } from './ListView';
import { OpportunitiesView } from './OpportunitiesView';
import { PipelineView } from './PipelineView';

const views = ['lista', 'esteira', 'oportunidades'] as const;
type View = (typeof views)[number];

export function OffersPage() {
  const [params, setParams] = useSearchParams();
  const offers = useQuery(offersQuery);
  const view: View = views.find((name) => name === params.get('ver')) ?? 'lista';

  return (
    <Sheet>
      <PageTitle>Ofertas</PageTitle>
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
    </Sheet>
  );
}
