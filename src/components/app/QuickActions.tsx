import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useMatch } from 'react-router';
import { Dialog } from '@/components/ui/Dialog';
import { TextArea, TextField } from '@/components/ui/Field';
import { SelectField } from '@/components/ui/SelectField';
import { Tabs } from '@/components/ui/Tabs';
import { codeOf, noteKinds, options, type NoteKind } from '@/lib/domain';
import { notify } from '@/lib/notify';
import { offersQuery, useAction } from '@/lib/queries';
import { addNote, createIdea } from '@/lib/rpc';
import { actions, type ActionId } from './actions';

const NONE = 'nenhuma';
const others = actions.filter(({ id }) => id !== 'idea' && id !== 'note');

type Props = { start?: 'idea' | 'note'; onOpen: (next: ActionId) => void; onClose: () => void };

/** Ações rápidas do botão "anotar". Dentro de uma oferta, a anotação já vem ligada a ela. */
export function QuickActions({ start = 'idea', onOpen, onClose }: Props) {
  const [tab, setTab] = useState<'idea' | 'note'>(start);
  const [name, setName] = useState('');
  const [problem, setProblem] = useState('');
  const [kind, setKind] = useState<NoteKind>('decisao');
  const [body, setBody] = useState('');
  const [missing, setMissing] = useState(false);
  const { data: offers = [] } = useQuery(offersQuery);

  const code = useMatch('/ofertas/:code')?.params.code;
  const here = offers.find((offer) => offer.lt_code === code || offer.op_code === code)?.id;
  const [chosen, setChosen] = useState<string>();
  const offer = chosen ?? here ?? NONE;

  const done = (text: string) => () => {
    notify(text);
    onClose();
  };
  const idea = useAction(() => createIdea(name.trim(), problem.trim() || null), 'offer', done('Ideia salva'));
  const note = useAction(
    () => addNote(offer === NONE ? null : offer, { kind, body: body.trim() }),
    'text',
    done('Anotação salva'),
  );
  const action = tab === 'idea' ? idea : note;

  function submit() {
    const empty = !(tab === 'idea' ? name : body).trim();
    setMissing(empty);
    if (!empty) action.run(undefined);
  }

  return (
    <Dialog
      onClose={onClose}
      title="Anotar"
      submit="Salvar"
      onSubmit={submit}
      sending={action.sending}
      error={action.error?.message}
      dirty={Boolean(name.trim() || problem.trim() || body.trim())}
    >
      <Tabs
        label="O que anotar"
        value={tab}
        onChange={(next) => {
          setTab(next);
          setMissing(false);
        }}
        tabs={[
          {
            value: 'idea',
            label: 'Nova ideia',
            content: (
              <div className="flex flex-col gap-4">
                <TextField
                  label="Nome da ideia"
                  autoFocus
                  autoComplete="off"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  error={missing ? 'Dê um nome para a ideia.' : null}
                />
                <TextArea
                  label="Problema que resolve, se já souber"
                  rows={2}
                  value={problem}
                  onChange={(event) => setProblem(event.target.value)}
                />
              </div>
            ),
          },
          {
            value: 'note',
            label: 'Decisão ou aprendizado',
            content: (
              <div className="flex flex-col gap-4">
                <SelectField label="Tipo" value={kind} onChange={setKind} options={options(noteKinds)} />
                <TextArea
                  label="Anotação"
                  autoFocus
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  error={missing ? 'Escreva a anotação.' : null}
                />
                <SelectField
                  label="Oferta"
                  value={offer}
                  onChange={setChosen}
                  options={[
                    { value: NONE, label: 'Sem oferta' },
                    ...offers
                      .filter((row) => row.status === 'ativa' || row.id === here)
                      .map((row) => ({ value: row.id, label: `${codeOf(row)} ${row.name}` })),
                  ]}
                />
              </div>
            ),
          },
        ]}
      />
      <div className="flex flex-wrap gap-x-5 border-t pt-2 text-second">
        {others.map(({ id, label }) => (
          <button key={id} type="button" onClick={() => onOpen(id)} className="min-h-11 text-pencil underline underline-offset-4 hov:bg-paper-mark">
            {label}
          </button>
        ))}
      </div>
    </Dialog>
  );
}
