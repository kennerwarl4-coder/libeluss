import { useQuery } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { TextField } from '@/components/ui/Field';
import { MoneyField } from '@/components/ui/MoneyField';
import { SectionTitle } from '@/components/ui/Sheet';
import type { Workspace } from '@/lib/domain';
import { formatAmount, parseMoney } from '@/lib/money';
import { notify } from '@/lib/notify';
import { useAction } from '@/lib/queries';
import { accountsQuery } from '@/lib/queries-finance';
import { setInitialBalance, updateWorkspace, type Preferences } from '@/lib/rpc-planning';

type Props = { workspace: Workspace };

/** Texto do campo para o valor gravado. null recusa o que foi digitado. */
type Read = (text: string) => string | number | null;

function useSave(workspace: Workspace) {
  return useAction((patch: Preferences) => updateWorkspace(workspace.id, patch), 'settings', () => notify('Salvo'));
}

type AutoProps = Props & { name: keyof Preferences; label: string; hint?: string; show?: (value: number) => string; read: Read; bad: string };

function Auto({ workspace, name, label, hint, show = String, read, bad }: AutoProps) {
  const current = workspace[name];
  const [text, setText] = useState<string>();
  const [problem, setProblem] = useState<string | null>(null);
  const save = useSave(workspace);
  const shown = text ?? (typeof current === 'number' ? show(current) : current);
  function commit() {
    if (text === undefined) return;
    const value = read(text.trim());
    if (value === null) return setProblem(bad);
    setProblem(null);
    if (value === current) return setText(undefined);
    save.runAsync({ [name]: value }).then(
      () => setText(undefined),
      () => undefined,
    );
  }
  return (
    <TextField
      label={label}
      hint={hint}
      inputMode={typeof current === 'number' ? 'decimal' : undefined}
      autoComplete="off"
      value={shown}
      onChange={(event) => setText(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => event.key === 'Enter' && commit()}
      error={problem ?? save.error?.message}
    />
  );
}

const words: Read = (text) => text || null;
const whole =
  (min: number, max: number): Read =>
  (text) =>
    /^\d+$/.test(text) && Number(text) >= min && Number(text) <= max ? Number(text) : null;
/** 12,15 vira 1215 pontos-base: a mesma leitura de dois decimais do dinheiro. */
const percent: Read = (text) => {
  const result = parseMoney(text.replace('%', ''));
  return result.ok && result.cents !== null && result.cents >= 0 && result.cents <= 10000 ? result.cents : null;
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <SectionTitle>{title}</SectionTitle>
      <div className="grid max-w-3xl gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export function Operation({ workspace }: Props) {
  return (
    <Section title="Operação">
      <Auto workspace={workspace} name="name" label="Nome" read={words} bad="Escreva um nome." />
      <Auto workspace={workspace} name="phase" label="Fase" read={words} bad="Escreva a fase." />
      <Auto
        workspace={workspace}
        name="closing_hour"
        label="Hora de fechamento"
        hint="Depois dela, o fechamento sobe para o topo de Hoje."
        read={whole(0, 23)}
        bad="Use uma hora de 0 a 23."
      />
      <Auto workspace={workspace} name="weekly_day_goal" label="Dias válidos por semana" read={whole(1, 7)} bad="Use de 1 a 7." />
    </Section>
  );
}

export function Money({ workspace }: Props) {
  const save = useSave(workspace);
  return (
    <Section title="Dinheiro">
      <MoneyField
        label="Taxa por venda"
        hint="Só sugere a taxa nos Números do dia."
        value={workspace.fee_per_order_cents}
        onChange={(cents) => cents !== null && save.push({ fee_per_order_cents: cents })}
      />
      <MoneyField
        label="Orçamento padrão de teste"
        value={workspace.test_budget_cents}
        onChange={(cents) => cents !== null && save.push({ test_budget_cents: cents })}
        error={save.error?.message}
      />
      <Auto
        workspace={workspace}
        name="ad_tax_bp"
        label="Imposto do anúncio, em %"
        hint="Vale para os números registrados daqui em diante."
        show={formatAmount}
        read={percent}
        bad="Use uma porcentagem de 0 a 100, como 12,15."
      />
      <Auto
        workspace={workspace}
        name="tax_bp"
        label="Provisão de imposto, em % da receita bruta"
        hint={workspace.tax_bp === 0 ? 'Ainda não configurado. Pergunte ao contador.' : undefined}
        show={formatAmount}
        read={percent}
        bad="Use uma porcentagem de 0 a 100, como 6,00."
      />
      <InitialBalance />
    </Section>
  );
}

function InitialBalance() {
  const { data: accounts } = useQuery(accountsQuery);
  const bank = accounts?.find((account) => account.kind === 'banco');
  const save = useAction((cents: number) => setInitialBalance(bank?.id ?? '', cents), 'settings', () => notify('Salvo'));
  if (!bank) return null;
  return (
    <MoneyField
      label="Saldo inicial da conta"
      hint="Só muda antes da primeira movimentação. Depois, use Conferir saldo em Finanças."
      value={bank.initial_cents}
      onChange={(cents) => cents !== null && save.push(cents)}
      allowNegative
      error={save.error?.message}
    />
  );
}

const limits = [
  { name: 'wip_research', label: 'Pesquisa', why: 'Pesquisar demais adia a escolha.' },
  { name: 'wip_selected', label: 'Selecionada', why: 'Fila curta mantém a pesquisa atual.' },
  { name: 'wip_build', label: 'Estruturação e Produção', why: 'Uma oferta por vez chega ao fim.' },
  { name: 'wip_ready', label: 'Pronta', why: 'Oferta pronta parada é dinheiro parado.' },
  { name: 'wip_prove', label: 'Validação e Otimização', why: 'Cada teste divide a verba e a atenção.' },
] as const;

export function Limits({ workspace }: Props) {
  return (
    <Section title="Limites da esteira">
      {limits.map(({ name, label, why }) => (
        <Auto key={name} workspace={workspace} name={name} label={label} hint={why} read={whole(1, 20)} bad="Use um número de 1 a 20." />
      ))}
    </Section>
  );
}
