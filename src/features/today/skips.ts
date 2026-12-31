const KEY = 'agora-nao';

/** "Agora não" vale só para o dia e só neste aparelho. */
export function readSkips(day: string): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { day: string; ids: string[] } | null;
    return saved?.day === day ? saved.ids : [];
  } catch {
    return [];
  }
}

export function saveSkips(day: string, ids: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ day, ids }));
  } catch {
    // Sem espaço no aparelho, o passo só volta ao recarregar.
  }
}
