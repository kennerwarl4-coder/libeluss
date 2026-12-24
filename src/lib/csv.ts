/** Texto que a planilha leria como fórmula vira texto comum. Número negativo continua número. */
const harmless = (text: string) => (/^[=+\-@\t\r]/.test(text) && !/^-?[\d.,]+$/.test(text) ? `'${text}` : text);
const cell = (value: string | number | null) => {
  const text = harmless(String(value ?? ''));
  return /[";\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

/** Ponto e vírgula e marca de UTF-8: abre certo no Excel em português. */
export const toCsv = (head: string[], rows: (string | number | null)[][]) =>
  `\ufeff${[head, ...rows].map((row) => row.map(cell).join(';')).join('\r\n')}\r\n`;

/** Centavos para 1234,50, sem separador de milhar. */
export const csvMoney = (cents: number) => {
  const digits = String(Math.abs(cents)).padStart(3, '0');
  return `${cents < 0 ? '-' : ''}${digits.slice(0, -2)},${digits.slice(-2)}`;
};
