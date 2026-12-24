import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { Empty } from '@/components/ui/Feedback';
import { List, Row, Tag } from '@/components/ui/List';
import { Loaded } from '@/components/ui/Loaded';
import { addDays, formatDay, formatShort, mondayOf } from '@/lib/date';
import { useDay } from '@/lib/day';
import { reviewsQuery } from '@/lib/queries-planning';

export function ReviewsView() {
  const today = useDay();
  const monday = mondayOf(today);
  const reviews = useQuery(reviewsQuery);
  const link = 'flex min-h-11 items-center underline underline-offset-4';
  return (
    <Loaded query={reviews} rows={4}>
      {(rows) => {
        // A semana atual abre na sexta e aparece mesmo antes de o banco criar a revisão dela.
        const listed = rows.some((review) => review.kind === 'semanal' && review.starts_on === monday);
        return (
          <div className="flex flex-col items-start gap-4">
            {!listed &&
              (today >= addDays(monday, 4) ? (
                <Link to={`/planejamento/semana/${monday}`} className={link}>
                  Fazer a revisão desta semana
                </Link>
              ) : (
                <p className="text-pencil">A revisão desta semana abre na sexta.</p>
              ))}
            {rows.length === 0 ? (
              <Empty>Nenhum dia fechado ainda. O fechamento fica na tela Hoje.</Empty>
            ) : (
              <div className="w-full">
                <List label="Revisões">
                  {rows.map((review) =>
                    review.kind === 'semanal' ? (
                      <Row
                        key={review.id}
                        title={
                          <Link to={`/planejamento/semana/${review.starts_on}`} className={link}>
                            Semana de {formatShort(review.starts_on)} a {formatShort(addDays(review.starts_on, 6))}
                          </Link>
                        }
                        detail={review.answers.prioridades?.join('; ')}
                        action={review.completed_at ? <Tag>fechada</Tag> : <Tag tone="amber">aberta</Tag>}
                      />
                    ) : (
                      <Row
                        key={review.id}
                        title={<span className="line-clamp-1">{(review.answers.saiu || 'Sem nada anotado').replaceAll('\n', '; ')}</span>}
                        detail={[formatDay(review.starts_on, today), review.answers.dificuldade, review.answers.proxima && `próxima: ${review.answers.proxima}`]
                          .filter(Boolean)
                          .join('. ')}
                      />
                    ),
                  )}
                </List>
              </div>
            )}
          </div>
        );
      }}
    </Loaded>
  );
}
