import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router';
import { Loaded } from '@/components/ui/Loaded';
import { Sheet } from '@/components/ui/Sheet';
import { Tabs } from '@/components/ui/Tabs';
import type { Offer } from '@/lib/domain';
import { toAppError } from '@/lib/errors';
import { offerQuery } from '@/lib/queries';
import { CompositionTab } from './CompositionTab';
import { DiaryTab } from './DiaryTab';
import { OfferHeader } from './OfferHeader';
import { ProductionTab } from './ProductionTab';
import { ResultsTab } from './ResultsTab';
import { StrategyTab } from './StrategyTab';
import { SummaryTab } from './SummaryTab';

const tabs = ['resumo', 'estrategia', 'composicao', 'producao', 'resultados', 'diario'] as const;
type Tab = (typeof tabs)[number];

export function OfferPage() {
  const code = (useParams().code ?? '').toUpperCase();
  const offer = useQuery(offerQuery(code));
  if (offer.isError && toAppError(offer.error).code === 'NAO_ENCONTRADA') {
    return (
      <Sheet>
        <p>Não existe oferta com o código {code}.</p>
        <Link to="/ofertas" className="underline underline-offset-4">
          Ver todas as ofertas
        </Link>
      </Sheet>
    );
  }
  return (
    <Sheet>
      <Loaded query={offer} rows={6}>
        {(data) => <OfferView key={data.id} offer={data} />}
      </Loaded>
    </Sheet>
  );
}

/** Link do portão termina em #campo: leva o foco até ele. */
function useFieldFocus() {
  const { hash, key } = useLocation();
  useEffect(() => {
    if (!hash) return;
    // Espera o diálogo do portão fechar e devolver o foco antes.
    const timer = setTimeout(() => {
      const field = document.getElementById(hash.slice(1));
      field?.scrollIntoView({ block: 'center' });
      field?.focus({ preventScroll: true });
    }, 60);
    return () => clearTimeout(timer);
  }, [hash, key]);
}

function OfferView({ offer }: { offer: Offer }) {
  const [params, setParams] = useSearchParams();
  const tab: Tab = tabs.find((name) => name === params.get('aba')) ?? 'resumo';
  useFieldFocus();
  return (
    <>
      <OfferHeader offer={offer} />
      <Tabs
        label="Partes da oferta"
        value={tab}
        onChange={(next) => setParams({ aba: next })}
        tabs={[
          { value: 'resumo', label: 'Resumo', content: <SummaryTab offer={offer} /> },
          { value: 'estrategia', label: 'Estratégia', content: <StrategyTab offer={offer} /> },
          { value: 'composicao', label: 'Composição', content: <CompositionTab offer={offer} /> },
          { value: 'producao', label: 'Produção', content: <ProductionTab offer={offer} /> },
          { value: 'resultados', label: 'Resultados', content: <ResultsTab offer={offer} /> },
          { value: 'diario', label: 'Diário', content: <DiaryTab offer={offer} /> },
        ]}
      />
    </>
  );
}
