import { useState } from 'react';
import { AutoText } from '@/components/ui/AutoText';
import { SelectField } from '@/components/ui/SelectField';
import { SectionTitle } from '@/components/ui/Sheet';
import type { Offer, OfferPatch, ScoreColumn, TextColumn } from '@/lib/domain';
import { useAction } from '@/lib/queries';
import { updateOffer } from '@/lib/rpc';
import { AssetList } from './AssetList';
import { usePatch } from './usePatch';

type Block = { column: TextColumn; label: string; rows?: number };
/** Os quatro que o sistema pede para avançar. */
const needed: Block[] = [
  { column: 'audience', label: 'Público' },
  { column: 'problem', label: 'Problema, em uma frase' },
  { column: 'promise', label: 'Promessa' },
  { column: 'mechanism', label: 'Mecanismo' },
];
const extra: Block[] = [
  { column: 'niche', label: 'Nicho', rows: 1 },
  { column: 'subniche', label: 'Subnicho', rows: 1 },
  { column: 'desires', label: 'Desejos' },
  { column: 'product_idea', label: 'Ideia do produto' },
  { column: 'differentiators', label: 'Diferenciais' },
  { column: 'arguments', label: 'Argumentos' },
  { column: 'objections', label: 'Objeções' },
  { column: 'market_notes', label: 'Notas de mercado' },
  { column: 'legal_notes', label: 'Notas do filtro jurídico', rows: 1 },
];

const criteria: { column: ScoreColumn; label: string; low: string; high: string }[] = [
  {
    column: 's_demand',
    label: 'Evidência de demanda (30%)',
    low: 'Só intuição',
    high: 'Vários anúncios ativos há mais de 30 dias ou vendas públicas',
  },
  {
    column: 's_pain',
    label: 'Dor ou desejo específico (20%)',
    low: 'Público genérico',
    high: 'Problema concreto, a pessoa se reconhece na hora',
  },
  { column: 's_ticket', label: 'Potencial de ticket (20%)', low: 'Só um plano barato', high: 'Order bump e upsell naturais' },
  { column: 's_ease', label: 'Facilidade de produção (15%)', low: 'Mais de 10 dias', high: 'Até 3 dias com o que já existe' },
  {
    column: 's_diff',
    label: 'Diferenciação (15%)',
    low: 'Igual ao concorrente',
    high: 'Entregável difícil de achar ou copiar',
  },
];

export function StrategyTab({ offer }: { offer: Offer }) {
  const save = useAction((patch: OfferPatch) => updateOffer(offer.id, patch), 'text');
  const choice = usePatch(offer);
  const [more, setMore] = useState(() => extra.some(({ column }) => offer[column]));
  const text = (column: TextColumn, label: string, rows?: number) => (
    <AutoText
      key={column}
      id={column}
      label={label}
      rows={rows}
      value={offer[column]}
      onSave={(value) => save.runAsync({ [column]: value })}
    />
  );

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-2">
        {needed.map(({ column, label, rows }) => text(column, label, rows))}
        {more ? (
          extra.map(({ column, label, rows }) => text(column, label, rows))
        ) : (
          <button type="button" onClick={() => setMore(true)} className="min-h-11 self-start text-pencil underline underline-offset-4">
            Mais campos, todos opcionais
          </button>
        )}
      </section>

      <section className="flex flex-col gap-6">
        <SectionTitle>Pesquisa</SectionTitle>
        <AssetList offer={offer} kinds={['evidencia']} title="Evidências de demanda" fieldId="evidencia" />
        <AssetList offer={offer} kinds={['concorrente']} title="Concorrentes" fieldId="concorrente" withPrice />
      </section>

      <section className="flex max-w-[68ch] flex-col gap-4">
        <SectionTitle>Avaliação</SectionTitle>
        <YesNo
          id="legal_ok"
          label="Usa personagem, marca, imagem, projeto ou texto de outra pessoa sem licença?"
          // A pergunta é sobre o problema: "sim" reprova o filtro jurídico.
          value={offer.legal_ok === null ? null : !offer.legal_ok}
          onChange={(uses) => choice.push({ legal_ok: !uses })}
          hint={offer.legal_ok === false ? 'Filtro jurídico reprovado. A oferta não pode ser selecionada.' : undefined}
        />
        <YesNo
          id="feasible_ok"
          label="Dá para produzir em até 10 dias, sem custo acima do disponível para testes?"
          value={offer.feasible_ok}
          onChange={(ok) => choice.push({ feasible_ok: ok })}
        />
        {criteria.map(({ column, label, low, high }) => (
          <SelectField
            key={column}
            id={column}
            label={label}
            value={offer[column] === null ? undefined : String(offer[column])}
            onChange={(value) => choice.push({ [column]: Number(value) })}
            options={[
              { value: '0', label: `0: ${low}` },
              { value: '1', label: '1' },
              { value: '2', label: '2' },
              { value: '3', label: '3' },
              { value: '4', label: `4: ${high}` },
            ]}
          />
        ))}
        <p>{offer.score === null ? 'A nota aparece quando os cinco critérios estiverem preenchidos.' : `Nota: ${Math.round(offer.score)} de 100`}</p>
        <p className="text-second text-pencil">A nota organiza a fila. Não prevê venda.</p>
        <p role="alert" className="text-red empty:hidden">
          {choice.error?.message}
        </p>
      </section>
    </div>
  );
}

type YesNoProps = {
  id: string;
  label: string;
  value: boolean | null;
  onChange: (value: boolean) => void;
  hint?: string;
};

function YesNo({ id, label, value, onChange, hint }: YesNoProps) {
  return (
    <SelectField
      id={id}
      label={label}
      hint={hint}
      placeholder="Ainda não avaliado"
      value={value === null ? undefined : value ? 'sim' : 'nao'}
      onChange={(next) => onChange(next === 'sim')}
      options={[
        { value: 'sim', label: 'Sim' },
        { value: 'nao', label: 'Não' },
      ]}
    />
  );
}
