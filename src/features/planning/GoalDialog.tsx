import { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { TextField } from '@/components/ui/Field';
import { MoneyField } from '@/components/ui/MoneyField';
import { SelectField } from '@/components/ui/SelectField';
import { addDays } from '@/lib/date';
import { useDay } from '@/lib/day';
import { options } from '@/lib/domain';
import { notify } from '@/lib/notify';
import { goalsInTheWay, isMoneyGoal, metricLabel, type Goal, type GoalMetric } from '@/lib/planning';
import { useAction } from '@/lib/queries';
import { addGoal, updateGoal, type GoalInput } from '@/lib/rpc-planning';

type Props = { kind: Goal['kind']; goal?: Goal; goals: Goal[]; onClose: () => void };

export function GoalDialog({ kind, goal, goals, onClose }: Props) {
  const today = useDay();
  const mark = kind === 'marco';
  const [title, setTitle] = useState(goal?.title ?? '');
  const [metric, setMetric] = useState<GoalMetric>(goal?.metric ?? 'manual');
  const [target, setTarget] = useState<number | null>(goal?.target_value ?? null);
  const [targetText, setTargetText] = useState(goal?.target_value?.toString().replace('.', ',') ?? '');
  const [unit, setUnit] = useState(goal?.unit ?? '');
  const [from, setFrom] = useState(goal?.starts_on ?? today);
  const [to, setTo] = useState(goal?.due_on ?? addDays(today, 30));
  const [criterion, setCriterion] = useState(goal?.criterion ?? '');
  const [problem, setProblem] = useState<string | null>(null);

  const money = isMoneyGoal(metric);
  const save = useAction(
    (input: GoalInput) => (goal ? updateGoal(goal.id, input) : addGoal(input)),
    'goal',
    () => {
      notify(mark ? 'Marco salvo' : 'Meta salva');
      onClose();
    },
  );

  function submit() {
    const typed = Number(targetText.trim().replace(',', '.'));
    const value = mark ? null : money ? target : targetText.trim() && Number.isFinite(typed) ? typed : null;
    const start = mark && !goal ? (to < today ? to : today) : from;
    if (!title.trim()) return setProblem('Dê um nome.');
    if (!mark && !value) return setProblem('Informe o alvo, em número.');
    if (!criterion.trim()) return setProblem('Escreva como saber que terminou.');
    if (!to || !start || to < start) return setProblem('O prazo precisa vir depois do começo.');
    const inTheWay = mark ? [] : goalsInTheWay(goals, start, to, goal?.id);
    if (inTheWay.length > 0) {
      return setProblem(`Já são 3 metas neste período: ${inTheWay.map((row) => row.title).join('; ')}. Encerre uma ou mude as datas dela.`);
    }
    setProblem(null);
    save.run({
      kind,
      title: title.trim(),
      metric: mark ? 'manual' : metric,
      target_value: value,
      unit: metric === 'manual' ? unit.trim() : metric === 'dias_validos' ? 'dias' : '',
      starts_on: start,
      due_on: to,
      criterion: criterion.trim(),
    });
  }

  return (
    <Dialog
      onClose={onClose}
      title={goal ? 'Editar' : mark ? 'Novo marco' : 'Nova meta'}
      submit="Salvar"
      onSubmit={submit}
      sending={save.sending}
      error={problem ?? save.error?.message}
      dirty={title !== (goal?.title ?? '') || criterion !== (goal?.criterion ?? '')}
    >
      <TextField label="Nome" autoFocus autoComplete="off" value={title} onChange={(event) => setTitle(event.target.value)} />
      {!mark && (
        <>
          <SelectField
            label="Como medir"
            value={metric}
            onChange={setMetric}
            options={options(metricLabel)}
            hint={metric === 'manual' ? 'Você digita o valor atual na lista.' : 'O valor atual é calculado sozinho.'}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {money ? (
              <MoneyField label="Alvo" value={target} onChange={setTarget} />
            ) : (
              <TextField label="Alvo" inputMode="decimal" value={targetText} onChange={(event) => setTargetText(event.target.value)} />
            )}
            {metric === 'manual' && (
              <TextField label="Unidade, se tiver" placeholder="vendas" value={unit} onChange={(event) => setUnit(event.target.value)} />
            )}
          </div>
        </>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {!mark && <TextField label="Começa em" type="date" value={from} onChange={(event) => setFrom(event.target.value)} />}
        <TextField label={mark ? 'Data' : 'Prazo'} type="date" value={to} onChange={(event) => setTo(event.target.value)} />
      </div>
      <TextField label="Como saber que terminou" value={criterion} onChange={(event) => setCriterion(event.target.value)} />
    </Dialog>
  );
}
