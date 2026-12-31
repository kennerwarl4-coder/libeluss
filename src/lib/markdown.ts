// Lê o pedaço de Markdown que o manual usa: títulos, parágrafos e listas.
export type Inline = { text: string; bold?: boolean; to?: string };
export type Block = { kind: 'h2' | 'h3' | 'p'; content: Inline[]; id: string } | { kind: 'ul' | 'ol'; items: Inline[][]; id: string };

export const slug = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export function readInline(text: string): Inline[] {
  return text
    .split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/)
    .filter(Boolean)
    .map((part) => {
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
      if (link) return { text: link[1] ?? '', to: link[2] ?? '' };
      return part.startsWith('**') && part.endsWith('**') ? { text: part.slice(2, -2), bold: true } : { text: part };
    });
}

/** O título de nível 1 fica de fora: a tela já tem o seu. */
export function readMarkdown(source: string): Block[] {
  const blocks: Block[] = [];
  let open = false;
  for (const line of source.split(/\r?\n/)) {
    const heading = /^(#{2,3}) (.+)$/.exec(line);
    const item = /^(-|\d+\.) (.+)$/.exec(line);
    if (heading) {
      const text = heading[2] ?? '';
      blocks.push({ kind: heading[1] === '##' ? 'h2' : 'h3', content: readInline(text), id: slug(text) });
    } else if (item) {
      const kind = item[1] === '-' ? 'ul' : 'ol';
      const last = blocks.at(-1);
      const content = readInline(item[2] ?? '');
      if (open && last?.kind === kind) last.items.push(content);
      else blocks.push({ kind, items: [content], id: `lista-${blocks.length}` });
    } else if (line.trim() && !line.startsWith('# ')) {
      blocks.push({ kind: 'p', content: readInline(line), id: `texto-${blocks.length}` });
    }
    open = Boolean(item);
  }
  return blocks;
}
