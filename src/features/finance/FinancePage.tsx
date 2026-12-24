import { useSearchParams } from 'react-router';
import { PageTitle, Sheet } from '@/components/ui/Sheet';
import { Tabs } from '@/components/ui/Tabs';
import { CashView } from './CashView';
import { ResultView } from './ResultView';
import { TestsView } from './TestsView';
import { TransactionsView } from './TransactionsView';

const views = ['caixa', 'resultado', 'movimentacoes', 'testes'] as const;
type View = (typeof views)[number];

export function FinancePage() {
  const [params, setParams] = useSearchParams();
  const view: View = views.find((name) => name === params.get('ver')) ?? 'caixa';
  return (
    <Sheet paper="grid" className="min-h-screen">
      <PageTitle>Finanças</PageTitle>
      <Tabs
        label="Partes das finanças"
        value={view}
        onChange={(next) => setParams({ ver: next })}
        tabs={[
          { value: 'caixa', label: 'Caixa', content: <CashView /> },
          { value: 'resultado', label: 'Resultado', content: <ResultView /> },
          { value: 'movimentacoes', label: 'Movimentações', content: <TransactionsView /> },
          { value: 'testes', label: 'Testes', content: <TestsView /> },
        ]}
      />
    </Sheet>
  );
}
