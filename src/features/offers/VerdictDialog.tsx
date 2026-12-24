import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Checkbox, TextArea, TextField } from '@/components/ui/Field';
import { SelectField } from '@/components/ui/SelectField';
import { addDays } from '@/lib/date';
import { useDay } from '@/lib/day';
import { codeOf, options, type OfferRow } from '@/lib/domain';
import { formatShare, suggestionText, verdictLabel, type Round, type Verdict } from '@/lib/finance';
import { formatMoney } from '@/lib/money';
import { notify } from '@/lib/notify';
import { useAction } from '@/lib/queries';
import { closeTest, continueTest } from '@/lib/rpc-finance';

const checks = ['Fiz uma compra de teste e ela funcionou', 'Os botões da página levam ao checkout certo', 'O evento de compra aparece no rastreio'];

/** Os números que causaram a sugestão, em uma frase. */
export const explainRound = (round: Round) =>
  `Gastou ${formatMoney(round.spent_cents)} de ${formatMoney(round.budget_cents)}, com ${round.orders} ${round.orders === 1 ? 'venda' : 'vendas'}` +
  (round.recovery === null ? '.' : ` e ${formatShare(round.recovery)} do gasto recuperado.`);

/** A mesma leitura do banco, só para abrir o campo antes. Quem decide se falta justificar é o banco. */
function agrees(round: Round, verdict: Verdict) {
  if (round.suggestion === 'parar' || round.suggestion === 'descartar') return verdict === 'descartar' || verdict === 'pausar';
  return verdict === round.suggestion;
}

type Props = { offer: OfferRow; round: Round; onClose: () => void };

export function VerdictDialog({ offer, round, onClose }: Props) {
  const today = useDay();
  const suggested = round.suggestion in verdictLabel ? (round.suggestion as Verdict) : undefined;
  const [verdict, setVerdict] = useState<Verdict | undefined>(suggested);
  const [learning, setLearning] = useState('');
  const [justification, setJustification] = useState('');
  const [reviewOn, setReviewOn] = useState(addDays(today, 14));
  const [missing, setMissing] = useState(false);

  const close = useAction(
    (chosen: Verdict) =>
      closeTest({
        round: round.id,
        verdict: chosen,
        learning: learning.trim(),
        justification: justification.trim() || null,
        reviewOn: chosen === 'pausar' ? reviewOn || null : null,
      }),
    'test',
    (_done, chosen) => {
      notify(`${codeOf(offer)}: veredito ${verdictLabel[chosen].toLowerCase()}`);
      onClose();
    },
  );
  const goOn = useAction(
    () => continueTest(round.id),
    'test',
    () => {
      notify('Teste continua com o dinheiro das vendas');
      onClose();
    },
  );

  const { code = '', message = null } = close.error ?? {};
  const differs = (verdict !== undefined && !agrees(round, verdict)) || code === 'JUSTIFIQUE';

  function submit() {
    const incomplete = !verdict || !learning.trim() || (differs && !justification.trim()) || (verdict === 'pausar' && !reviewOn);
    setMissing(incomplete);
    if (!incomplete) close.run(verdict);
  }

  return (
    <Dialog
      onClose={onClose}
      title="Dar veredito"
      description={`${codeOf(offer)} ${offer.name}, rodada ${round.number}`}
      submit="Gravar veredito"
      onSubmit={submit}
      sending={close.sending}
      error={(['JUSTIFIQUE', 'APRENDIZADO', 'DATA'].includes(code) ? null : message) ?? goOn.error?.message}
      dirty={Boolean(learning.trim() || justification.trim())}
    >
      <div>
        <p className="text-section">{suggestionText[round.suggestion]}</p>
        <p>{explainRound(round)}</p>
        {round.orders < 25 && <p className="text-second text-amber">Poucas vendas. O resultado real pode ser bem diferente.</p>}
      </div>
      {round.suggestion === 'parar' && (
        <div className="flex flex-col">
          <p>Antes de decidir, confira:</p>
          {checks.map((text) => (
            <Checkbox key={text} label={text} />
          ))}
        </div>
      )}
      {round.suggestion === 'continuar' && !round.self_funded && (
        <Button className="self-start" sending={goOn.sending && 'Salvando'} onClick={() => goOn.run(undefined)}>
          Continuar com o dinheiro das vendas
        </Button>
      )}
      <SelectField
        label="Sua decisão"
        value={verdict}
        onChange={setVerdict}
        options={options(verdictLabel)}
        error={missing && !verdict ? 'Escolha o veredito.' : null}
      />
      {verdict === 'pausar' && (
        <TextField label="Rever em" type="date" value={reviewOn} onChange={(event) => setReviewOn(event.target.value)} error={code === 'DATA' ? message : null} />
      )}
      {differs && (
        <TextArea
          label="Por que decidir diferente da regra?"
          hint={`A regra diz: ${suggestionText[round.suggestion].toLowerCase()}.`}
          rows={2}
          value={justification}
          onChange={(event) => setJustification(event.target.value)}
          error={code === 'JUSTIFIQUE' ? message : missing && !justification.trim() ? 'Explique a decisão.' : null}
        />
      )}
      <TextArea
        label="O que este teste ensinou?"
        value={learning}
        onChange={(event) => setLearning(event.target.value)}
        error={code === 'APRENDIZADO' ? message : missing && !learning.trim() ? 'Todo veredito precisa de um aprendizado.' : null}
      />
    </Dialog>
  );
}
