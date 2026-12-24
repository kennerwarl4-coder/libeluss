import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/Button';
import { MoneyField } from '@/components/ui/MoneyField';
import { SectionTitle } from '@/components/ui/Sheet';
import { useDay } from '@/lib/day';
import type { Offer } from '@/lib/domain';
import { formatMoney } from '@/lib/money';
import { resultQuery, useAction, workspaceQuery } from '@/lib/queries';
import { updateOffer } from '@/lib/rpc';
import { netPerSale, targetCpa, withoutAdTax } from './cpa';

export function MaxCpa({ offer }: { offer: Offer }) {
  const day = useDay();
  const { data: workspace } = useQuery(workspaceQuery);
  const { data: total } = useQuery(resultQuery('2020-01-01', day));
  const save = useAction((cents: number | null) => updateOffer(offer.id, { max_cpa_cents: cents }), 'offer');

  const plans = offer.offer_items.filter((item) => item.kind === 'plano' && item.active && item.price_cents);
  const history = total?.offers.find((row) => row.id === offer.id);
  const fee = workspace?.fee_per_order_cents ?? 0;
  const net = workspace && total ? netPerSale(history, plans.map((plan) => plan.price_cents ?? 0), fee) : null;
  const max = offer.max_cpa_cents;

  return (
    <section className="flex max-w-xl flex-col gap-4">
      <SectionTitle>CPA máximo</SectionTitle>
      <p className="text-second text-pencil">Quanto você pode pagar por venda sem perder dinheiro.</p>
      {net ? (
        <div className="flex flex-col items-start gap-2">
          <p>
            {net.estimated
              ? `Preço médio de ${plans.length === 1 ? '1 plano ativo' : `${plans.length} planos ativos`} − taxa de ${formatMoney(fee)} = `
              : `Receita líquida ÷ ${history?.orders} vendas = `}
            {formatMoney(net.cents)} por venda
          </p>
          {net.estimated && (
            <p className="text-second text-pencil">Estimativa: vendas divididas por igual entre os planos.</p>
          )}
          {net.cents > 0 && net.cents !== max && (
            <Button onClick={() => save.push(net.cents)}>Usar {formatMoney(net.cents)}</Button>
          )}
        </div>
      ) : (
        <p>Cadastre um plano ativo com preço para ver a conta.</p>
      )}
      <MoneyField
        key={max}
        id="max_cpa_cents"
        label="CPA máximo"
        value={max}
        onChange={save.push}
        error={save.error?.message}
      />
      {max !== null && workspace && (
        <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1">
          <dt className="text-pencil">CPA alvo, 70% do máximo</dt>
          <dd className="text-right">{formatMoney(targetCpa(max))}</dd>
          <dt className="text-pencil">Máximo no Gerenciador, sem imposto</dt>
          <dd className="text-right">{formatMoney(withoutAdTax(max, workspace.ad_tax_bp))}</dd>
          <dt className="text-pencil">Alvo no Gerenciador, sem imposto</dt>
          <dd className="text-right">{formatMoney(withoutAdTax(targetCpa(max), workspace.ad_tax_bp))}</dd>
        </dl>
      )}
    </section>
  );
}
