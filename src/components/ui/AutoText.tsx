import { useCallback, useEffect, useRef, useState } from 'react';
import { controlClass } from './control';
import { Field, type FieldTexts } from './Field';

type State = 'idle' | 'dirty' | 'saving' | 'saved' | 'error';

/** Salva sozinho 800 ms depois de parar de digitar. Se falhar, o texto fica e nada se perde. */
function useAutosave(initial: string, save: (text: string) => Promise<unknown>) {
  const [text, setText] = useState(initial);
  const [state, setState] = useState<State>('idle');
  const latest = useRef(initial);
  const saved = useRef(initial);
  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  });

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    if (busy.current || latest.current === saved.current) return;
    busy.current = true;
    setState('saving');
    try {
      // O texto pode mudar durante o envio: grava até alcançar o que está na tela.
      while (latest.current !== saved.current) {
        const sending = latest.current;
        await saveRef.current(sending);
        saved.current = sending;
      }
      setState('saved');
    } catch {
      setState('error');
    } finally {
      busy.current = false;
    }
  }, []);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (latest.current !== saved.current) event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => {
      window.removeEventListener('beforeunload', warn);
      void flush();
    };
  }, [flush]);

  function change(next: string) {
    setText(next);
    latest.current = next;
    setState('dirty');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void flush(), 800);
  }
  return { text, state, change, flush };
}

type Props = FieldTexts & {
  value: string | null;
  onSave: (text: string | null) => Promise<unknown>;
  rows?: number;
};

export function AutoText({ value, onSave, rows = 2, ...texts }: Props) {
  const { text, state, change, flush } = useAutosave(value ?? '', (next) => onSave(next.trim() || null));
  const lines = Math.max(rows, text.split('\n').length, Math.ceil(text.length / 68));
  return (
    <div className="max-w-[68ch]">
      <Field {...texts}>
        {(control) => (
          <textarea
            {...control}
            rows={lines}
            value={text}
            onChange={(event) => change(event.target.value)}
            onBlur={() => void flush()}
            className={`${controlClass} resize-y`}
          />
        )}
      </Field>
      <p role="status" className="min-h-5 text-min font-regular text-pencil">
        {state === 'saving' && 'salvando'}
        {state === 'saved' && 'salvo'}
        {state === 'error' && (
          <button type="button" onClick={() => void flush()} className="min-h-11 text-red underline underline-offset-4">
            Não salvou. Tentar de novo
          </button>
        )}
      </p>
    </div>
  );
}
