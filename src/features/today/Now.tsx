import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/Button';
import type { Step } from '@/lib/next-step';
import { notify } from '@/lib/notify';
import type { Today } from '@/lib/today';
import { useTasks } from '@/lib/useTasks';

type Props = {
  today: Today;
  step: Step | undefined;
  waiting: boolean;
  skipped: number;
  onNumbers: () => void;
  onSkip: (id: string) => void;
  onReset: () => void;
};

/** Um passo só por vez: a resposta para "por onde eu começo?". */
export function Now({ today, step, waiting, skipped, onNumbers, onSkip, onReset }: Props) {
  const navigate = useNavigate();
  const tasks = useTasks();

  function start(go: Step['go']) {
    if ('to' in go) return void navigate(go.to);
    // Os botões já existem mais abaixo na tela; daqui só se chega até eles.
    if ('finish' in go) return document.getElementById(`concluir-${go.finish}`)?.click();
    if (go.do === 'numbers') return onNumbers();
    const closed = document.getElementById('abrir-fechamento');
    if (closed) closed.click();
    else document.getElementById('proxima-entrega')?.focus();
  }

  async function plan({ title, offer, code }: NonNullable<Step['delivery']>) {
    const isMain = !today.deliveries.some((row) => row.is_main);
    const error = await tasks.add({ kind: 'entrega', title, offer_id: offer, planned_for: today.day, is_main: isMain }, code);
    if (error) notify(error.message);
  }

  const free = today.deliveries.length < 3;
  return (
    <section aria-label="Agora" className="flex flex-col gap-3 border border-ink bg-paper p-4 sm:p-5">
      <p className="text-second text-pencil">Agora</p>
      {step ? (
        <>
          <div aria-live="polite">
            <p className="text-title wrap-anywhere">{step.title}</p>
            <p className="max-w-[68ch] text-pencil">{step.why}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button kind="main" onClick={() => start(step.go)}>
              {step.button}
            </Button>
            {step.also && <Button onClick={() => void navigate(step.also?.to ?? '/hoje')}>{step.also.label}</Button>}
            {step.delivery && free && <Button onClick={() => step.delivery && void plan(step.delivery)}>Pôr nas entregas de hoje</Button>}
            <button type="button" onClick={() => onSkip(step.id)} className="min-h-11 px-2 text-pencil underline underline-offset-4 hov:bg-paper-mark">
              Agora não
            </button>
          </div>
        </>
      ) : (
        <div className="min-h-20">
          <p className="text-title">{waiting ? 'Vendo o que vem primeiro' : today.closed ? 'Dia fechado' : 'Nada urgente'}</p>
          {!waiting && <p className="text-pencil">{today.closed ? 'Pode parar por hoje.' : 'Escolha uma entrega abaixo, ou anote uma ideia.'}</p>}
          {!waiting && skipped > 0 && (
            <button type="button" onClick={onReset} className="min-h-11 text-pencil underline underline-offset-4">
              Mostrar o que pulei
            </button>
          )}
        </div>
      )}
    </section>
  );
}
