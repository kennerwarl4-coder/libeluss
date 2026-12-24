import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { mondayOf } from '@/lib/date';
import { weekReviewQuery } from '@/lib/queries-planning';

/** No domingo, a revisão da semana é o primeiro item. Some depois de feita. */
export function WeekReminder({ day }: { day: string }) {
  const monday = mondayOf(day);
  const { data, isSuccess } = useQuery(weekReviewQuery(monday));
  if (!isSuccess || data?.completed_at) return null;
  return (
    <Link to={`/planejamento/semana/${monday}`} className="flex min-h-14 items-center border border-line bg-paper-mark px-3 underline underline-offset-4">
      Fazer a revisão da semana
    </Link>
  );
}
