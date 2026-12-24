import { useQuery } from '@tanstack/react-query';
import { useState, type KeyboardEvent } from 'react';
import { controlClass } from '@/components/ui/control';
import { Dialog } from '@/components/ui/Dialog';
import { TextField } from '@/components/ui/Field';
import { Loaded } from '@/components/ui/Loaded';
import { cellNames, cellsOf, emptyCells, parsePaste, preview, readRow, suggestedFees, toMetric, warnings, type CellName, type Cells } from '@/lib/daily';
import { addDays, daysBetween, formatDay } from '@/lib/date';
import { useDay } from '@/lib/day';
import { codeOf, reached, type OfferRow, type Workspace } from '@/lib/domain';
import type { Metric } from '@/lib/finance';
import { formatAmount, formatMoney } from '@/lib/money';
import { notify } from '@/lib/notify';
import { offersQuery, useAction, workspaceQuery } from '@/lib/queries';
import { metricsQuery } from '@/lib/queries-finance';
import { saveMetrics } from '@/lib/rpc-finance';

const labels: Record<CellName, string> = { orders: 'Vendas', gross: 'Bruto', fees: 'Taxas', refunds: 'Reembolsos', media: 'Mídia' };

type Props = {
  onClose: () => void;
  /** Só esta oferta. Sem ela, entram todas em teste ou validadas. */
  offerId?: string;
  day?: string;
};

/** Números do dia: uma linha por oferta, tudo salvo de uma vez. */
export function DailyNumbers({ onClose, offerId, day: startDay }: Props) {
  const today = useDay();
  const [day, setDay] = useState(startDay ?? addDays(today, -1));
  const offers = useQuery(offersQuery);
  const metrics = useQuery({ ...metricsQuery(day, day), staleTime: 0 });
  const { data: workspace } = useQuery(workspaceQuery);

  const shown = offers.data?.filter((offer) =>
    offerId ? offer.id === offerId : offer.status === 'ativa' && reached(offer.stage, 'validacao'),
  );
  if (shown && workspace && metrics.data && metrics.isFetchedAfterMount && shown.length > 0) {
    return <Form key={day} {...{ onClose, day, setDay, workspace }} offers={shown} saved={metrics.data} />;
  }
  return (
    <Dialog wide onClose={onClose} title="Números do dia">
      {shown?.length === 0 ? (
        <p className="text-pencil">Nenhuma oferta em teste. Abra um teste para registrar números.</p>
      ) : (
        <Loaded query={metrics}>{() => null}</Loaded>
      )}
    </Dialog>
  );
}

type FormProps = {
  onClose: () => void;
  day: string;
  setDay: (day: string) => void;
  offers: OfferRow[];
  saved: Metric[];
  workspace: Workspace;
};

function Form({ onClose, day, setDay, offers, saved, workspace }: FormProps) {
  const today = useDay();
  const savedOf = (offer: string) => saved.find((metric) => metric.offer_id === offer);
  const [rows, setRows] = useState<Record<string, Cells>>(() =>
    Object.fromEntries(offers.map((offer) => [offer.id, cellsOf(savedOf(offer.id))])),
  );
  const [changed, setChanged] = useState<readonly string[]>([]);
  const [reason, setReason] = useState('');
  const [problem, setProblem] = useState<string | null>(null);

  const readings = offers.map((offer) => ({ offer, reading: readRow(rows[offer.id] ?? emptyCells, workspace.fee_per_order_cents) }));
  const toSave = readings.filter(({ offer, reading }) => changed.includes(offer.id) && !reading.blank);
  const old = daysBetween(day, today) > 7 && toSave.some(({ offer }) => savedOf(offer.id));

  const save = useAction(
    () => saveMetrics(day, toSave.map(({ offer, reading }) => toMetric(offer.id, reading)), old ? reason.trim() : null),
    'metrics',
    () => {
      notify(`Números de ${formatDay(day, today)} salvos`);
      onClose();
    },
  );

  function change(offer: string, next: Partial<Cells>) {
    setRows((now) => ({ ...now, [offer]: { ...(now[offer] ?? emptyCells), ...next } }));
    setChanged((now) => (now.includes(offer) ? now : [...now, offer]));
    setProblem(null);
  }

  function submit() {
    if (toSave.some(({ reading }) => reading.bad.length > 0)) return setProblem('Corrija os campos marcados antes de salvar.');
    if (toSave.length === 0) return setProblem('Preencha ou mude pelo menos uma oferta.');
    if (old && !reason.trim()) return setProblem('Corrigir números com mais de 7 dias exige motivo.');
    save.run(undefined);
  }

  /** Enter desce para a mesma coluna da próxima oferta. Ctrl + Enter salva. */
  function walk(event: KeyboardEvent<HTMLInputElement>, index: number, name: CellName) {
    if (event.key !== 'Enter' || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    document.getElementById(`${name}-${index + 1}`)?.focus();
  }

  return (
    <Dialog
      wide
      onClose={onClose}
      title="Números do dia"
      description="Mídia é o valor do Gerenciador, sem imposto. Você pode colar vendas, bruto e mídia de uma vez."
      submit="Salvar números"
      onSubmit={submit}
      sending={save.sending}
      error={problem ?? save.error?.message}
      dirty={changed.length > 0}
    >
      <div className="max-w-48">
        <TextField
          label="Dia"
          type="date"
          value={day}
          max={today}
          disabled={changed.length > 0}
          onChange={(event) => event.target.value && event.target.value <= today && setDay(event.target.value)}
          hint={changed.length > 0 ? 'Salve antes de trocar o dia.' : formatDay(day, today)}
        />
      </div>
      {readings.map(({ offer, reading }, index) => (
        <OfferLine
          key={offer.id}
          offer={offer}
          index={index}
          cells={rows[offer.id] ?? emptyCells}
          reading={reading}
          workspace={workspace}
          onChange={(next) => change(offer.id, next)}
          onKey={(event, name) => walk(event, index, name)}
        />
      ))}
      {old && (
        <TextField label="Motivo da correção" value={reason} onChange={(event) => setReason(event.target.value)} />
      )}
    </Dialog>
  );
}

type LineProps = {
  offer: OfferRow;
  index: number;
  cells: Cells;
  reading: ReturnType<typeof readRow>;
  workspace: Workspace;
  onChange: (next: Partial<Cells>) => void;
  onKey: (event: KeyboardEvent<HTMLInputElement>, name: CellName) => void;
};

function OfferLine({ offer, index, cells, reading, workspace, onChange, onKey }: LineProps) {
  const [pasted, setPasted] = useState<string | null>(null);
  const code = codeOf(offer);
  const fees = suggestedFees(cells, workspace.fee_per_order_cents);
  const { adCost, cpa, contribution } = preview(reading, workspace.ad_tax_bp);
  return (
    <fieldset className="flex flex-col gap-2 border-t pt-3">
      <legend className="float-left w-full">
        {code} {offer.name}
      </legend>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {cellNames.map((name) => (
          <div key={name} className="flex flex-col gap-1">
            <label htmlFor={`${name}-${index}`} className="text-second text-pencil">
              {labels[name]} <span className="sr-only">de {code}</span>
            </label>
            <input
              id={`${name}-${index}`}
              autoFocus={index === 0 && name === 'orders'}
              autoComplete="off"
              inputMode={name === 'orders' ? 'numeric' : 'decimal'}
              value={name === 'fees' && fees !== null ? formatAmount(fees) : cells[name]}
              aria-invalid={reading.bad.includes(name) ? true : undefined}
              onChange={(event) => onChange({ [name]: event.target.value, ...(name === 'fees' && { feesTouched: true }) })}
              onKeyDown={(event) => onKey(event, name)}
              onPaste={(event) => {
                const read = parsePaste(event.clipboardData.getData('text'));
                if (!read) return;
                event.preventDefault();
                onChange(read.cells);
                setPasted(read.summary);
              }}
              className={`${controlClass} text-right ${name === 'fees' && fees !== null ? 'text-pencil!' : ''}`}
            />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 text-second text-pencil">
        <button
          type="button"
          className="min-h-11 underline underline-offset-4"
          onClick={() => {
            onChange({ orders: '0', gross: '0,00', fees: '0,00', refunds: '0,00', feesTouched: true });
            document.getElementById(`media-${index}`)?.focus();
          }}
        >
          Sem vendas neste dia
        </button>
        {!reading.blank && reading.bad.length === 0 && (
          <p>
            Prévia: anúncio com imposto {formatMoney(adCost)}, CPA {cpa === null ? 'sem vendas' : formatMoney(cpa)}, contribuição{' '}
            <span className={contribution < 0 ? 'text-red' : ''}>{formatMoney(contribution)}</span>
          </p>
        )}
      </div>
      <div role="status" className="text-second">
        {pasted && <p>{pasted}</p>}
        {reading.bad.length > 0 && <p className="text-red">Não entendi: {reading.bad.map((name) => labels[name].toLowerCase()).join(', ')}</p>}
        {warnings(reading).map((text) => (
          <p key={text} className="text-amber">
            {text}
          </p>
        ))}
      </div>
    </fieldset>
  );
}
