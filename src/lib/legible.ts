// Modo legível: a escolha fica guardada só neste aparelho.
const KEY = 'legivel';

export function isLegible(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function applyLegible(on: boolean) {
  document.documentElement.classList.toggle('legivel', on);
}

export function saveLegible(on: boolean) {
  applyLegible(on);
  try {
    localStorage.setItem(KEY, on ? '1' : '0');
  } catch {
    // Navegador sem armazenamento: vale só até fechar a página.
  }
}
