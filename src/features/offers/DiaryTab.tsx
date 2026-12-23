import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Empty } from '@/components/ui/Feedback';
import { TextArea } from '@/components/ui/Field';
import { Tag } from '@/components/ui/List';
import { Loaded } from '@/components/ui/Loaded';
import { SelectField } from '@/components/ui/SelectField';
import { useDay } from '@/lib/day';
import { dayOf, formatDay } from '@/lib/date';
import { noteKinds, options, type Note, type NoteKind, type Offer } from '@/lib/domain';
import { logQuery, useAction, workspaceQuery } from '@/lib/queries';
import { addNote, settleHypothesis } from '@/lib/rpc';
import { describeChange } from './history';

type Verdict = 'confirmada' | 'rejeitada';

export function DiaryTab({ offer }: { offer: Offer }) {
  const day = useDay();
  const [settling, setSettling] = useState<{ note: Note; verdict: Verdict } | null>(null);
  const [full, setFull] = useState(false);
  const notes = [...offer.notes].sort((a, b) => b.created_at.localeCompare(a.created_at));

  return (
    <div className="flex flex-col gap-6">
      <NewNote offer={offer} />
      {notes.length === 0 ? (
        <Empty>Anote a primeira decisão desta oferta</Empty>
      ) : (
        <ol className="border-t">
          {notes.map((note) => (
            <li key={note.id} className="flex flex-col gap-1 border-b py-3">
              <div className="flex flex-wrap items-center gap-3 text-second text-pencil">
                <span>{formatDay(note.day, day)}</span>
                <Tag>{noteKinds[note.kind]}</Tag>
                {note.is_override && <Tag tone="amber">exceção à regra</Tag>}
                {note.hypothesis && (
                  <Tag tone={note.hypothesis === 'confirmada' ? 'green' : note.hypothesis === 'rejeitada' ? 'red' : 'pencil'}>
                    {note.hypothesis}
                  </Tag>
                )}
              </div>
              <p className="max-w-[68ch] whitespace-pre-wrap wrap-anywhere">{note.body}</p>
              {note.evidence && <p className="max-w-[68ch] text-second text-pencil">Evidência: {note.evidence}</p>}
              {note.hypothesis === 'aberta' && (
                <div className="flex gap-3 pt-1">
                  <Button onClick={() => setSettling({ note, verdict: 'confirmada' })}>Confirmar</Button>
                  <Button onClick={() => setSettling({ note, verdict: 'rejeitada' })}>Rejeitar</Button>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
      <div>
        <Button kind="quiet" aria-expanded={full} onClick={() => setFull(!full)}>
          {full ? 'Esconder histórico completo' : 'Mostrar histórico completo'}
        </Button>
      </div>
      {full && <History offer={offer} />}
      {settling && <SettleDialog {...settling} onClose={() => setSettling(null)} />}
    </div>
  );
}

function NewNote({ offer }: { offer: Offer }) {
  const [kind, setKind] = useState<NoteKind>('decisao');
  const [body, setBody] = useState('');
  const save = useAction(() => addNote(offer.id, { kind, body: body.trim() }), 'text', () => setBody(''));
  const submit = () => body.trim() && save.run(undefined);
  return (
    <form
      className="flex max-w-[68ch] flex-col items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <div className="w-48">
        <SelectField label="Tipo" value={kind} onChange={setKind} options={options(noteKinds)} />
      </div>
      <div className="w-full">
        <TextArea
          label="Anotação"
          rows={2}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && (event.ctrlKey || event.metaKey) && submit()}
          error={save.error?.message}
        />
      </div>
      <Button kind="main" type="submit" sending={save.sending && 'Salvando'}>
        Anotar
      </Button>
    </form>
  );
}

function SettleDialog({ note, verdict, onClose }: { note: Note; verdict: Verdict; onClose: () => void }) {
  const [evidence, setEvidence] = useState('');
  const [missing, setMissing] = useState(false);
  const save = useAction(() => settleHypothesis(note.id, verdict, evidence.trim()), 'text', onClose);
  const word = verdict === 'confirmada' ? 'Confirmar' : 'Rejeitar';
  return (
    <Dialog
      onClose={onClose}
      title={`${word} hipótese`}
      description={note.body}
      submit={word}
      onSubmit={() => {
        setMissing(!evidence.trim());
        if (evidence.trim()) save.run(undefined);
      }}
      sending={save.sending}
      error={save.error?.message}
      dirty={evidence.trim() !== ''}
    >
      <TextArea
        label="Evidência"
        value={evidence}
        onChange={(event) => setEvidence(event.target.value)}
        error={missing ? 'Diga o que você viu para concluir isso.' : null}
      />
    </Dialog>
  );
}

function History({ offer }: { offer: Offer }) {
  const day = useDay();
  const log = useQuery({ ...logQuery(offer.id), staleTime: 0 });
  const { data: workspace } = useQuery(workspaceQuery);
  return (
    <Loaded query={log}>
      {(entries) => (
        <ol className="border-t" aria-label="Histórico completo">
          {entries.map((entry) => (
            <li key={entry.id} className="flex flex-wrap gap-x-4 border-b py-2 text-second">
              <span className="w-28 shrink-0 text-pencil">
                {formatDay(dayOf(entry.at, workspace?.timezone ?? 'America/Bahia'), day)}
              </span>
              <span className="min-w-0 flex-1 basis-60 wrap-anywhere">{describeChange(entry)}</span>
            </li>
          ))}
        </ol>
      )}
    </Loaded>
  );
}
