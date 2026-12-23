import { useId, type ComponentProps, type ReactNode } from 'react';
import { controlClass } from './control';

type ControlProps = { id: string; 'aria-describedby': string | undefined; 'aria-invalid': true | undefined };

export type FieldTexts = {
  label: string;
  hint?: ReactNode;
  error?: string | null;
  /** Endereço fixo do campo, para um link levar o foco até ele. */
  id?: string;
};

type FieldProps = FieldTexts & { children: (props: ControlProps) => ReactNode };

/** Rótulo, ajuda e erro ligados ao campo, para o leitor de tela anunciar. */
export function Field({ label, hint, error, id: fixedId, children }: FieldProps) {
  const ownId = useId();
  const id = fixedId ?? ownId;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className="flex flex-col gap-1 bg-paper">
      <label htmlFor={id} className="text-second text-pencil">
        {label}
      </label>
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {hint && (
        <p id={`${id}-hint`} className="text-min font-regular text-pencil">
          {hint}
        </p>
      )}
      <p id={`${id}-error`} role="alert" className="text-second text-red empty:hidden">
        {error}
      </p>
    </div>
  );
}

export function TextField({ label, hint, error, id, ...rest }: FieldTexts & ComponentProps<'input'>) {
  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {(control) => <input type="text" {...rest} {...control} className={controlClass} />}
    </Field>
  );
}

export function TextArea({ label, hint, error, id, ...rest }: FieldTexts & ComponentProps<'textarea'>) {
  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {(control) => <textarea rows={3} {...rest} {...control} className={`${controlClass} max-w-[68ch] resize-y`} />}
    </Field>
  );
}

export function Checkbox({ label, ...rest }: { label: ReactNode } & ComponentProps<'input'>) {
  return (
    <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 bg-paper pr-2 has-disabled:cursor-not-allowed has-disabled:opacity-45">
      <input type="checkbox" {...rest} className="size-5 shrink-0 accent-ink" />
      <span>{label}</span>
    </label>
  );
}
