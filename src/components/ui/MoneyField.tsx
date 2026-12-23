import { useState } from 'react';
import { formatAmount, parseMoney } from '@/lib/money';
import { controlClass } from './control';
import { Field, type FieldTexts } from './Field';

type Props = FieldTexts & {
  /** Centavos. null é campo vazio, diferente de zero. */
  value: number | null;
  onChange: (cents: number | null) => void;
  allowNegative?: boolean;
  disabled?: boolean;
  placeholder?: string;
};

const show = (cents: number | null) => (cents === null ? '' : formatAmount(cents));

// O espaço entre algarismos evita que o navegador corte a ponta inclinada do último.
/** Só informa o valor ao sair do campo ou no Enter. Texto inválido fica na tela, com o erro. */
export function MoneyField({ label, hint, error, value, onChange, allowNegative, disabled, placeholder }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  function commit() {
    if (draft === null) return;
    const result = parseMoney(draft);
    if (!result.ok) return setProblem(result.message);
    if (!allowNegative && result.cents !== null && result.cents < 0) return setProblem('Use um valor positivo.');
    setProblem(null);
    setDraft(null);
    if (result.cents !== value) onChange(result.cents);
  }

  return (
    <Field label={label} hint={hint} error={problem ?? error}>
      {(control) => (
        <div className="relative">
          <span aria-hidden className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-pencil">
            R$
          </span>
          <input
            {...control}
            inputMode="decimal"
            autoComplete="off"
            disabled={disabled}
            placeholder={placeholder}
            value={draft ?? show(value)}
            onChange={(event) => {
              setDraft(event.target.value);
              setProblem(null);
            }}
            onBlur={commit}
            onKeyDown={(event) => {
              if (event.key === 'Enter') commit();
            }}
            className={`${controlClass} figures pl-10! text-right tracking-[0.1em] in-[.legivel]:tracking-normal`}
          />
        </div>
      )}
    </Field>
  );
}
