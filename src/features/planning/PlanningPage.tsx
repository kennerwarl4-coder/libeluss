import { useSearchParams } from 'react-router';
import { PageTitle, Sheet } from '@/components/ui/Sheet';
import { Tabs } from '@/components/ui/Tabs';
import { GoalsView } from './GoalsView';
import { ReviewsView } from './ReviewsView';
import { WeekView } from './WeekView';

const views = ['semana', 'metas', 'revisoes'] as const;
type View = (typeof views)[number];

export function PlanningPage() {
  const [params, setParams] = useSearchParams();
  const view: View = views.find((name) => name === params.get('ver')) ?? 'semana';
  return (
    <Sheet>
      <PageTitle>Planejamento</PageTitle>
      <Tabs
        label="Partes do planejamento"
        value={view}
        onChange={(next) => setParams({ ver: next })}
        tabs={[
          { value: 'semana', label: 'Semana', content: <WeekView /> },
          { value: 'metas', label: 'Metas', content: <GoalsView /> },
          { value: 'revisoes', label: 'Revisões', content: <ReviewsView /> },
        ]}
      />
    </Sheet>
  );
}
