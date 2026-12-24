import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Empty, Ratio } from '@/components/ui/Feedback';
import { TextField } from '@/components/ui/Field';
import { Loaded } from '@/components/ui/Loaded';
import { MoneyField } from '@/components/ui/MoneyField';
import { SectionTitle } from '@/components/ui/Sheet';
import { Amount, Table } from '@/components/ui/Table';
import { formatDay } from '@/lib/date';
import { useDay } from '@/lib/day';
import { codeOf, type Workspace } from '@/lib/domain';
import { formatShare, suggestionText, verdictLabel, type Round } from '@/lib/finance';
import { formatMoney } from '@/lib/money';
import { notify } from '@/lib/notify';
import { offersQuery, useAction, workspaceQuery } from '@/lib/queries';
import { roundsQuery } from '@/lib/queries-finance';
import { renewPool } from '@/lib/rpc-finance';
import { poolUsed } from './balance';

export function TestsView() {
  const rounds = useQuery(roundsQuery());
  const workspace = useQuery(workspaceQuery);
  return (
    <div className="flex flex-col gap-8">
      <Loaded query={workspace}>{(data) => <Pool workspace={data} rounds={rounds.data} />}</Loaded>
      <section className="flex flex-col gap-3">
        <SectionTitle>Todas as rodadas</SectionTitle>
        <Loaded query={rounds}>{(data) => (data.length === 0 ? <Empty>Nenhuma oferta em teste</Empty> : <Rounds rounds={data} />)}</Loaded>
      </section>
    </div>
  );
}

function Pool({ workspace, rounds }: { workspace: Workspace; rounds: Round[] | undefined }) {
  const day = useDay();
  const [open, setOpen] = useState(false);
  const total = workspace.test_pool_cents;
  const used = rounds ? poolUsed(rounds, workspace.test_pool_since) : null;
  return (
    <section className="flex max-w-xl flex-col items-start gap-3 bg-paper p-2">
      <SectionTitle>Verba de testes</SectionTitle>
      {used !== null && (
        <div className="w-full">
          <Ratio label="Usada" value={used} max={total} text={`${formatMoney(used)} de ${formatMoney(total)}`} />
          <p className="mt-2">Livre: {formatMoney(Math.max(total - used, 0))}</p>
        </div>
      )}
      <p className="text-second text-pencil">Conta os testes abertos desde {formatDay(workspace.test_pool_since, day)}.</p>
      <Button onClick={() => setOpen(true)}>Renovar verba</Button>
      {open && <RenewDialog workspace={workspace} onClose={() => setOpen(false)} />}
    </section>
  );
}

function RenewDialog({ workspace, onClose }: { workspace: Workspace; onClose: () => void }) {
  const day = useDay();
  const [cents, setCents] = useState<number | null>(workspace.test_pool_cents);
  const [since, setSince] = useState(day);
  const [missing, setMissing] = useState(false);
  const save = useAction(
    () => renewPool(workspace.id, cents ?? 0, since),
    'money',
    () => {
      notify('Verba de testes renovada');
      onClose();
    },
  );
  return (
    <Dialog
      onClose={onClose}
      title="Renovar verba"
      description="Começa uma verba nova. Testes abertos antes desta data deixam de contar."
      submit="Renovar"
      onSubmit={() => {
        const incomplete = cents === null || !since;
        setMissing(incomplete);
        if (!incomplete) save.run(undefined);
      }}
      sending={save.sending}
      error={save.error?.message}
    >
      <MoneyField label="Valor da verba" value={cents} onChange={setCents} error={missing && cents === null ? 'Informe o valor.' : null} />
      <TextField label="Vale a partir de" type="date" value={since} onChange={(event) => setSince(event.target.value)} error={missing && !since ? 'Escolha a data.' : null} />
    </Dialog>
  );
}

function Rounds({ rounds }: { rounds: Round[] }) {
  const { data: offers = [] } = useQuery(offersQuery);
  const name = (round: Round) => {
    const offer = offers.find((row) => row.id === round.offer_id);
    if (!offer) return '';
    return (
      <Link to={`/ofertas/${codeOf(offer)}?aba=resultados`} className="underline decoration-line underline-offset-4">
        {codeOf(offer)}, rodada {round.number}
      </Link>
    );
  };
  return (
    <Table
      caption="Rodadas de teste"
      rows={rounds}
      rowKey={(round) => round.id}
      columns={[
        { key: 'offer', label: 'Oferta', cell: name },
        { key: 'verdict', label: 'Veredito', cell: (round) => (round.verdict ? verdictLabel[round.verdict] : suggestionText[round.suggestion]) },
        { key: 'budget', label: 'Orçamento (R$)', figures: true, cell: (round) => <Amount cents={round.budget_cents} /> },
        { key: 'spent', label: 'Gasto (R$)', figures: true, cell: (round) => <Amount cents={round.spent_cents} /> },
        { key: 'recovery', label: 'Recuperou', figures: true, cell: (round) => (round.recovery === null ? 'sem dados' : formatShare(round.recovery)) },
      ]}
    />
  );
}
