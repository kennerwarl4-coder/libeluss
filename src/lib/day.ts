import { useQuery } from '@tanstack/react-query';
import { createContext, useContext } from 'react';
import { dayOf, daysBetween } from './date';
import { workspaceQuery } from './queries';

/** Dia da operação, vindo do banco. Nunca o relógio do aparelho. */
export const DayContext = createContext('');
export const useDay = () => useContext(DayContext);

/** Conta quantos dias se passaram desde um instante, no fuso da operação. */
export function useDaysSince() {
  const day = useDay();
  const { data } = useQuery(workspaceQuery);
  return (instant: string) => Math.max(daysBetween(dayOf(instant, data?.timezone ?? 'America/Bahia'), day), 0);
}
