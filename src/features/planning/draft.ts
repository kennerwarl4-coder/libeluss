// As respostas da revisão ficam neste aparelho enquanto são escritas.
import type { WeekAnswers } from '@/lib/planning';

const key = (monday: string) => `revisao-${monday}`;
const empty: WeekAnswers = { erro: '', melhorar: '', parar: '', prioridades: ['', '', ''] };

export function readDraft(monday: string): WeekAnswers {
  try {
    return { ...empty, ...(JSON.parse(localStorage.getItem(key(monday)) ?? '{}') as Partial<WeekAnswers>) };
  } catch {
    return empty;
  }
}

export function saveDraft(monday: string, answers: WeekAnswers) {
  try {
    localStorage.setItem(key(monday), JSON.stringify(answers));
  } catch {
    // Navegador sem armazenamento: vale só até fechar a página.
  }
}

export function clearDraft(monday: string) {
  try {
    localStorage.removeItem(key(monday));
  } catch {
    // Nada guardado, nada a limpar.
  }
}
