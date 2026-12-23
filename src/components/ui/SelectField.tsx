import { Select } from 'radix-ui';
import { controlClass } from './control';
import { Field, type FieldTexts } from './Field';

type Props<T extends string> = FieldTexts & {
  value: T | undefined;
  onChange: (value: T) => void;
  options: readonly { value: T; label: string }[];
  placeholder?: string;
  disabled?: boolean;
};

export function SelectField<T extends string>(props: Props<T>) {
  const { label, hint, error, id, value, onChange, options, placeholder = 'Escolher', disabled } = props;
  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {(control) => (
        <Select.Root value={value ?? ''} onValueChange={(next) => onChange(next as T)} disabled={disabled}>
          <Select.Trigger {...control} className={`${controlClass} flex items-center justify-between gap-3 text-left`}>
            <Select.Value placeholder={placeholder} />
            <Select.Icon asChild>
              <svg
                viewBox="0 0 12 12"
                className="size-3 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M1.6 4 L6.1 8.4 L10.4 3.8" />
              </svg>
            </Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Content
              position="popper"
              sideOffset={4}
              className="z-50 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) rounded-sheet border border-ink bg-paper"
            >
              <Select.Viewport>
                {options.map((option) => (
                  <Select.Item
                    key={option.value}
                    value={option.value}
                    className="flex min-h-11 cursor-pointer items-center justify-between gap-4 border-b px-3 outline-none last:border-b-0 data-highlighted:bg-paper-mark data-highlighted:underline"
                  >
                    <Select.ItemText>{option.label}</Select.ItemText>
                    <Select.ItemIndicator className="text-min font-regular text-pencil">atual</Select.ItemIndicator>
                  </Select.Item>
                ))}
              </Select.Viewport>
            </Select.Content>
          </Select.Portal>
        </Select.Root>
      )}
    </Field>
  );
}
