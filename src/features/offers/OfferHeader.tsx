import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { DailyNumbers } from '@/components/app/DailyNumbers';
import { NextAction } from '@/components/app/NextAction';
import { Button } from '@/components/ui/Button';
import { CalcHint } from '@/components/ui/CalcHint';
import { Dialog } from '@/components/ui/Dialog';
import { TextField } from '@/components/ui/Field';
import { Tag } from '@/components/ui/List';
import { Menu, type MenuItem } from '@/components/ui/Menu';
import { SelectField } from '@/components/ui/SelectField';
import { useDay, useDaysSince } from '@/lib/day';
import { countDays, formatDay } from '@/lib/date';
import { codeOf, nextStage, priorityLabel, reached, stageLabel, statusLabel, type Offer, type Priority, type Stage, type Status } from '@/lib/domain';
import { openRound } from '@/lib/finance';
import { formatMoney } from '@/lib/money';
import { resultQuery, useAction } from '@/lib/queries';
import { roundsQuery } from '@/lib/queries-finance';
import { updateOffer } from '@/lib/rpc';
import { GateDialog } from './GateDialog';
import { OpenTestDialog } from './OpenTestDialog';
import { BackDialog, StatusDialog } from './StatusDialog';
import { VerdictDialog } from './VerdictDialog';

const START = '2020-01-01';
const mainAction: Record<Stage, string> = {
  ideia: 'Começar pesquisa',
  pesquisa: 'Selecionar',
  selecionada: 'Começar estruturação',
  estruturacao: 'Começar produção',
  producao: 'Marcar como pronta',
  pronta: 'Abrir teste',
  validacao: 'Dar veredito',
  otimizacao: 'Abrir nova rodada',
  validada: 'Registrar números',
};

type Open = { kind: 'gate' | 'back' | 'edit' | 'test' | 'verdict' | 'numbers' } | { kind: 'status'; status: Status };

export function OfferHeader({ offer }: { offer: Offer }) {
  const day = useDay();
  const daysSince = useDaysSince();
  const [chosen, setOpen] = useState<Open | null>(null);
  const [params, setParams] = useSearchParams();
  const to = nextStage(offer.stage);
  const active = offer.status === 'ativa';
  const tested = reached(offer.stage, 'pronta');
  const rounds = useQuery({ ...roundsQuery(offer.id), enabled: tested });
  const round = openRound(rounds.data);
  // O alerta de Hoje chega com o veredito já aberto.
  const asked = params.has('veredito');
  const askedTest = params.has('teste') && active && Boolean(rounds.data) && !round && (offer.stage === 'pronta' || offer.stage === 'otimizacao');
  const open: Open | null = chosen ?? (asked && active && round ? { kind: 'verdict' } : askedTest ? { kind: 'test' } : null);
  function close() {
    setOpen(null);
    if (!asked && !params.has('teste')) return;
    const next = new URLSearchParams(params);
    next.delete('veredito');
    next.delete('teste');
    setParams(next, { replace: true });
  }
  const action = ((): { label: string; kind: Open['kind'] } => {
    if (to) return { label: mainAction[offer.stage], kind: 'gate' };
    if (offer.stage === 'validada') return { label: mainAction.validada, kind: 'numbers' };
    return round ? { label: 'Dar veredito', kind: 'verdict' } : { label: mainAction[offer.stage], kind: 'test' };
  })();

  const total = useQuery(resultQuery(START, day));
  const contribution = total.data?.offers.find((row) => row.id === offer.id)?.contribution;

  const status = (label: string, next: Status, danger = false): MenuItem => ({
    label,
    danger,
    onSelect: () => setOpen({ kind: 'status', status: next }),
  });
  const items: MenuItem[] = [
    { label: 'Nome e prioridade', onSelect: () => setOpen({ kind: 'edit' }) },
    ...(active && offer.stage !== 'ideia' ? [{ label: 'Voltar de etapa', onSelect: () => setOpen({ kind: 'back' }) }] : []),
    ...(round || offer.stage === 'validada' ? [{ label: 'Registrar números', onSelect: () => setOpen({ kind: 'numbers' }) }] : []),
    ...(active ? [status('Pausar', 'pausada')] : []),
    ...(offer.status !== 'arquivada' ? [status('Arquivar', 'arquivada')] : []),
    ...(offer.status !== 'descartada' ? [status('Descartar', 'descartada', true)] : []),
  ];

  return (
    <>
      <header className="sticky top-0 z-10 -mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b bg-paper py-3">
        <div className="min-w-0 flex-1 basis-64">
          <h1 className="text-section wrap-anywhere sm:text-title">
            {codeOf(offer)} {offer.name}
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 text-second text-pencil">
            <span>
              {stageLabel[offer.stage]}, {countDays(daysSince(offer.stage_since))}
            </span>
            {!active && <Tag tone="amber">{statusLabel[offer.status]}</Tag>}
            {offer.review_on && <span>rever {formatDay(offer.review_on, day)}</span>}
            <CalcHint
              name="contribuição total"
              formula="Receita líquida − custo de anúncio − despesas da oferta"
              period="desde o início"
              source="números do dia e despesas"
            >
              <span className={contribution !== undefined && contribution < 0 ? 'text-red' : ''}>
                Contribuição: {contribution === undefined ? 'sem dados' : formatMoney(contribution)}
              </span>
            </CalcHint>
          </div>
        </div>
        <div className="flex gap-3">
          <Menu label="Mais" items={items} />
          {active ? (
            <Button kind="main" disabled={tested && !rounds.data} onClick={() => setOpen({ kind: action.kind } as Open)}>
              {action.label}
            </Button>
          ) : (
            <Button kind="main" onClick={() => setOpen({ kind: 'status', status: 'ativa' })}>
              Reativar
            </Button>
          )}
        </div>
      </header>

      <div className="grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <div>
          <p className="mb-1 text-second text-pencil">Próxima ação</p>
          <NextAction offer={offer} />
        </div>
        <Blocker offer={offer} />
      </div>

      {open?.kind === 'gate' && to && <GateDialog offer={offer} to={to} onClose={close} />}
      {open?.kind === 'test' && <OpenTestDialog offer={offer} onClose={close} />}
      {open?.kind === 'verdict' && round && <VerdictDialog offer={offer} round={round} onClose={close} />}
      {open?.kind === 'numbers' && <DailyNumbers offerId={offer.id} onClose={close} />}
      {open?.kind === 'back' && <BackDialog offer={offer} onClose={close} />}
      {open?.kind === 'edit' && <EditDialog offer={offer} onClose={close} />}
      {open?.kind === 'status' && <StatusDialog offer={offer} status={open.status} onClose={close} />}
    </>
  );
}

function Blocker({ offer }: { offer: Offer }) {
  const [text, setText] = useState(offer.blocker ?? '');
  const save = useAction((blocker: string | null) => updateOffer(offer.id, { blocker }), 'text');
  const commit = () => {
    const next = text.trim() || null;
    if (next !== offer.blocker) save.push(next);
  };
  return (
    <TextField
      label="Bloqueio"
      placeholder="Nada bloqueando"
      value={text}
      onChange={(event) => setText(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => event.key === 'Enter' && commit()}
      error={save.error?.message}
    />
  );
}

function EditDialog({ offer, onClose }: { offer: Offer; onClose: () => void }) {
  const [name, setName] = useState(offer.name);
  const [priority, setPriority] = useState(String(offer.priority));
  const save = useAction(
    () => updateOffer(offer.id, { name: name.trim(), priority: Number(priority) as Priority }),
    'offer',
    onClose,
  );
  return (
    <Dialog
      onClose={onClose}
      title="Nome e prioridade"
      submit="Salvar"
      onSubmit={() => name.trim() && save.run(undefined)}
      sending={save.sending}
      error={save.error?.message}
      dirty={name !== offer.name}
    >
      <TextField
        label="Nome"
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={name.trim() ? null : 'A oferta precisa de um nome.'}
      />
      <SelectField
        label="Prioridade"
        value={priority}
        onChange={setPriority}
        options={Object.entries(priorityLabel).map(([value, label]) => ({ value, label }))}
      />
    </Dialog>
  );
}
