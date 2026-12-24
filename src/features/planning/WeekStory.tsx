import type { ReactNode } from 'react';
import { SectionTitle } from '@/components/ui/Sheet';
import { stageLabel, type Stage } from '@/lib/domain';
import { formatShare, verdictLabel } from '@/lib/finance';
import { formatMoney } from '@/lib/money';
import type { WeekNumbers } from '@/lib/planning';
import { movedLabel } from '@/lib/today';

/** A semana contada pelos números: ao vivo antes de fechar, congelada depois. */
export function WeekStory({ numbers }: { numbers: WeekNumbers }) {
  const { result, cash, previous_cash: before, deliveries, moved, system } = numbers;
  const known = result.has_data || result.general > 0;
  const change = before ? cash.bank - before.bank : null;
  const stats: [string, string, boolean?][] = [
    ['Receita bruta', result.gross === null ? 'sem dados' : formatMoney(result.gross)],
    ['Lucro líquido', known ? formatMoney(result.profit) : 'sem dados', known && result.profit < 0],
    ['Variação do saldo em conta', change === null ? 'primeira semana' : formatMoney(change), (change ?? 0) < 0],
    ['Dias válidos', String(numbers.valid_days)],
  ];
  const nothing = numbers.stages.length + numbers.verdicts.length + numbers.overrides.length === 0;
  return (
    <>
      <section className="flex flex-col gap-3">
        <SectionTitle>Números</SectionTitle>
        <dl className="max-w-lg border-t">
          {stats.map(([label, text, red]) => (
            <div key={label} className="flex justify-between gap-4 border-b py-2">
              <dt className="text-pencil">{label}</dt>
              <dd className={`text-right ${red ? 'text-red' : ''}`}>{text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="flex flex-col gap-3">
        <SectionTitle>O que mudou</SectionTitle>
        {nothing ? (
          <p className="text-pencil">Nenhuma oferta mudou de etapa nem recebeu veredito</p>
        ) : (
          <Lines>
            {numbers.stages.map((item, index) => (
              <li key={`e${index}`}>
                {item.code} {item.name}: de {stageLabel[item.change[0] as Stage]} para {stageLabel[item.change[1] as Stage]}
              </li>
            ))}
            {numbers.verdicts.map((item, index) => (
              <li key={`v${index}`}>
                {item.code}: veredito {verdictLabel[item.verdict].toLowerCase()}
                {item.recovery !== null && `, recuperou ${formatShare(item.recovery)} do gasto`}
              </li>
            ))}
            {numbers.overrides.map((text, index) => (
              <li key={`x${index}`}>
                <span className="text-amber">Exceção:</span> {text}
              </li>
            ))}
          </Lines>
        )}
      </section>
      <section className="flex flex-col gap-3">
        <SectionTitle>O que foi produzido</SectionTitle>
        {deliveries === 0 ? (
          <p className="text-pencil">Nenhuma entrega concluída</p>
        ) : (
          <>
            <Lines>
              {numbers.produced.map((item, index) => (
                <li key={index} className="wrap-anywhere">
                  {item.title}
                  <span className="block text-second text-pencil">
                    Prova: {item.proof}. Moveu: {movedLabel[item.moved].toLowerCase()}
                  </span>
                </li>
              ))}
            </Lines>
            <p>
              Avanço real: {moved} de {deliveries} {deliveries === 1 ? 'entrega moveu' : 'entregas moveram'} algo, {formatShare(moved / deliveries)}
            </p>
            {moved / deliveries < 0.5 && <p className="text-amber">Muito trabalho, pouco avanço.</p>}
            {system / deliveries > 0.2 && (
              <p className="text-amber">
                {system} de {deliveries} foram trabalho no próprio sistema. Mais de 20% é muito.
              </p>
            )}
          </>
        )}
      </section>
    </>
  );
}

const Lines = ({ children }: { children: ReactNode }) => (
  <ul className="border-t *:border-b *:py-2">{children}</ul>
);
