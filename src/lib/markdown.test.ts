import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readInline, readMarkdown, slug } from './markdown';

describe('manual', () => {
  it('lê títulos, parágrafos e listas', () => {
    const blocks = readMarkdown('# Fora\n\n## Fechar o dia\n\nTexto.\n\n1. Um\n2. Dois\n\n- A\n');
    expect(blocks.map((block) => block.kind)).toEqual(['h2', 'p', 'ol', 'ul']);
    expect(blocks[0]?.id).toBe('fechar-o-dia');
    expect(blocks[2]).toMatchObject({ items: [[{ text: 'Um' }], [{ text: 'Dois' }]] });
  });

  it('lê negrito e link', () => {
    expect(readInline('Abra [Hoje](/hoje) e leia **Agora**.')).toEqual([
      { text: 'Abra ' },
      { text: 'Hoje', to: '/hoje' },
      { text: ' e leia ' },
      { text: 'Agora', bold: true },
      { text: '.' },
    ]);
    expect(slug('Dia cheio, às vezes')).toBe('dia-cheio-as-vezes');
  });

  it('o COMO-USAR.md não tem marca que o leitor não entende, nem título repetido', () => {
    const blocks = readMarkdown(readFileSync('COMO-USAR.md', 'utf8'));
    const text = JSON.stringify(blocks);
    expect(text).not.toMatch(/\*\*|\]\(|`/);
    const ids = blocks.map((block) => block.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
