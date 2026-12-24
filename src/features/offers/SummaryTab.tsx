import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { Empty } from '@/components/ui/Feedback';
import { List, Row, Struck, Tag } from '@/components/ui/List';
import { Loaded } from '@/components/ui/Loaded';
import { SectionTitle } from '@/components/ui/Sheet';
import { useDay } from '@/lib/day';
import { formatDay } from '@/lib/date';
import { codeOf, nextStage, stageLabel, type Note, type NoteKind, type Offer, type Stage } from '@/lib/domain';
import { openRound, suggestionText } from '@/lib/finance';
import { gateQuery } from '@/lib/queries';
import { roundsQuery } from '@/lib/queries-finance';
import { gateLink } from './gateLinks';
import { RoundMeters } from './ResultsTab';

const open = ['a_fazer', 'fazendo', 'bloqueada'];
const newest = (notes: Note[], kind: NoteKind) =>
  notes.filter((note) => note.kind === kind).sort((a, b) => b.created_at.localeCompare(a.created_at))[0];

export function SummaryTab({ offer }: { offer: Offer }) {
  const day = useDay();
  const to = nextStage(offer.stage);
  const tasks = offer.tasks.filter((task) => open.includes(task.status));
  return (
    <div className="flex flex-col gap-8">
      {to ? (
        <Missing offer={offer} to={to} />
      ) : (
        <TestSummary offer={offer} />
      )}
      <section className="flex flex-col gap-3">
        <SectionTitle>Entregas e tarefas abertas</SectionTitle>
        {tasks.length === 0 ? (
          <Empty>Nenhuma entrega aberta nesta oferta</Empty>
        ) : (
          <List>
            {tasks.map((task) => (
              <Row
                key={task.id}
                title={task.title}
                detail={task.planned_for ? formatDay(task.planned_for, day) : 'sem dia'}
                action={task.status === 'bloqueada' && <Tag tone="red">bloqueada</Tag>}
              />
            ))}
          </List>
        )}
      </section>
      <div className="grid gap-8 md:grid-cols-2">
        <Latest title="Última decisão" note={newest(offer.notes, 'decisao')} />
        <Latest title="Último aprendizado" note={newest(offer.notes, 'aprendizado')} />
      </div>
    </div>
  );
}

function TestSummary({ offer }: { offer: Offer }) {
  const rounds = useQuery(roundsQuery(offer.id));
  const round = openRound(rounds.data);
  if (!round) return <p>Daqui em diante a etapa muda por teste e veredito, nunca por escolha direta.</p>;
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle>Teste em andamento</SectionTitle>
      <p>{suggestionText[round.suggestion]}</p>
      <RoundMeters round={round} />
    </section>
  );
}

function Missing({ offer, to }: { offer: Offer; to: Stage }) {
  const gate = useQuery(gateQuery(offer.id, to));
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle>O que falta para {stageLabel[to]}</SectionTitle>
      <Loaded query={gate}>
        {(items) => (
          <ul className="border-t">
            {items.map((item) => (
              <li key={item.item} className="flex min-h-11 items-center border-b">
                {item.ok ? (
                  <span>
                    <Struck>{item.item}</Struck>
                  </span>
                ) : (
                  <Link
                    to={gateLink(codeOf(offer), item.item)}
                    className="flex min-h-11 items-center underline decoration-line underline-offset-4"
                  >
                    {item.item}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}
      </Loaded>
    </section>
  );
}

function Latest({ title, note }: { title: string; note: Note | undefined }) {
  const day = useDay();
  return (
    <section className="flex flex-col gap-2">
      <SectionTitle>{title}</SectionTitle>
      {note ? (
        <>
          <p className="max-w-[68ch] whitespace-pre-wrap">{note.body}</p>
          <p className="text-second text-pencil">{formatDay(note.day, day)}</p>
        </>
      ) : (
        <p className="text-pencil">Nada anotado ainda</p>
      )}
    </section>
  );
}
