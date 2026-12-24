import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { controlClass } from '@/components/ui/control';
import { Checkbox } from '@/components/ui/Field';
import { Loaded } from '@/components/ui/Loaded';
import { SectionTitle } from '@/components/ui/Sheet';
import { notify } from '@/lib/notify';
import { useAction } from '@/lib/queries';
import { routinesQuery } from '@/lib/queries-planning';
import { addRoutine, updateRoutine, type Routine } from '@/lib/rpc-planning';

const week = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

export function Routines() {
  const routines = useQuery(routinesQuery);
  const [title, setTitle] = useState('');
  const add = useAction(
    () => addRoutine(title.trim()),
    'routine',
    () => {
      setTitle('');
      notify('Rotina criada. Ela aparece em Hoje a partir da próxima abertura do dia');
    },
  );
  return (
    <section className="flex flex-col gap-4">
      <SectionTitle>Rotinas</SectionTitle>
      <Loaded query={routines}>
        {(rows) => (
          <ul className="border-t">
            {rows.map((routine) => (
              <Line key={routine.id} routine={routine} />
            ))}
          </ul>
        )}
      </Loaded>
      <form
        className="flex max-w-xl flex-wrap gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (title.trim()) add.run(undefined);
        }}
      >
        <input
          aria-label="Nova rotina"
          placeholder="Nova rotina"
          autoComplete="off"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className={`${controlClass} min-w-40 flex-1`}
        />
        <Button type="submit" sending={add.sending && 'Salvando'}>
          Adicionar
        </Button>
        <p role="alert" className="w-full text-red empty:hidden">
          {add.error?.message}
        </p>
      </form>
    </section>
  );
}

function Line({ routine }: { routine: Routine }) {
  const [text, setText] = useState(routine.title);
  // O que foi marcado aparece na hora; se o banco recusar, volta ao que está gravado.
  const [draft, setDraft] = useState<Partial<Routine>>({});
  const save = useAction((patch: Partial<Routine>) => updateRoutine(routine.id, patch), 'routine');
  const shown = { ...routine, ...draft };
  function change(patch: Partial<Routine>) {
    setDraft((now) => ({ ...now, ...patch }));
    save.runAsync(patch).catch(() => setDraft({}));
  }
  function rename() {
    const next = text.trim();
    if (!next) return setText(routine.title);
    if (next !== shown.title) change({ title: next });
  }
  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b py-3">
      <input
        aria-label={`Nome da rotina ${routine.title}`}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onBlur={rename}
        onKeyDown={(event) => event.key === 'Enter' && rename()}
        className={`${controlClass} min-w-48 flex-1 basis-64`}
      />
      <fieldset className="flex flex-wrap">
        <legend className="sr-only">Dias de {routine.title}</legend>
        {week.map((name, index) => {
          const day = index + 1;
          const on = shown.weekdays.includes(day);
          const last = on && shown.weekdays.length === 1;
          return (
            <label key={name} className="flex min-h-11 min-w-11 cursor-pointer flex-col items-center justify-center text-min">
              {name}
              <input
                type="checkbox"
                aria-label={`${name}: ${routine.title}`}
                checked={on}
                disabled={last}
                onChange={() => change({ weekdays: on ? shown.weekdays.filter((item) => item !== day) : [...shown.weekdays, day].sort() })}
                className="size-5 accent-ink"
              />
            </label>
          );
        })}
      </fieldset>
      <Checkbox label="Ativa" checked={shown.active} onChange={(event) => change({ active: event.target.checked })} />
      <p role="alert" className="w-full text-red empty:hidden">
        {save.error?.message}
      </p>
    </li>
  );
}
