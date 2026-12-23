// Dinheiro é sempre um inteiro em centavos. Nada aqui passa por número decimal.

export type MoneyResult = { ok: true; cents: number | null } | { ok: false; message: string };

const INVALID: MoneyResult = { ok: false, message: 'Valor não reconhecido. Exemplo: 1.234,50' };

// Reais com milhar opcional (1.234 ou 1234) e centavos opcionais depois da vírgula.
const WITH_COMMA = /^(\d+|[1-9]\d{0,2}(?:\.\d{3})+)(?:,(\d{1,2}))?$/;
// Um ponto só, seguido de um ou dois algarismos, também vale como centavos: 12.90
const WITH_POINT = /^(\d+)\.(\d{1,2})$/;

function parsePart(text: string): number | null {
  const match = WITH_COMMA.exec(text) ?? WITH_POINT.exec(text);
  if (!match?.[1]) return null;
  const reais = match[1].replaceAll('.', '');
  const cents = Number(reais + (match[2] ?? '').padEnd(2, '0'));
  return Number.isSafeInteger(cents) ? cents : null;
}

/** Vazio devolve null, que é diferente de zero. Aceita soma: 12,90+3 */
export function parseMoney(input: string): MoneyResult {
  let text = input.replace(/[\s\u00a0]+/g, ' ').trim();
  if (text === '') return { ok: true, cents: null };

  const negative = /^[-−]/.test(text);
  if (negative) text = text.slice(1).trim();
  text = text.replace(/^R\$ ?/i, '');

  let total = 0;
  for (const part of text.split('+')) {
    const cents = parsePart(part.trim());
    if (cents === null) return INVALID;
    total += cents;
  }
  // "-10+5" é ambíguo: melhor recusar do que adivinhar com dinheiro.
  if (!Number.isSafeInteger(total) || (negative && text.includes('+'))) return INVALID;
  return { ok: true, cents: negative && total !== 0 ? -total : total };
}

/** 123456 vira 1.234,56, sem o cifrão. Para tabelas e campos. */
export function formatAmount(cents: number): string {
  const digits = String(Math.abs(cents)).padStart(3, '0');
  const reais = digits.slice(0, -2).replace(/\B(?=(\d{3})+$)/g, '.');
  return `${cents < 0 ? '−' : ''}${reais},${digits.slice(-2)}`;
}

/** 123456 vira R$ 1.234,56 e -4000 vira −R$ 40,00. */
export function formatMoney(cents: number): string {
  return `${cents < 0 ? '−' : ''}R$\u00a0${formatAmount(Math.abs(cents))}`;
}
