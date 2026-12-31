import { Link } from 'react-router';
import source from '../../../COMO-USAR.md?raw';
import { PageTitle, SectionTitle, Sheet } from '@/components/ui/Sheet';
import { readMarkdown, type Inline } from '@/lib/markdown';

const blocks = readMarkdown(source);
const sections = blocks.filter((block) => block.kind === 'h2');
const plain = (content: Inline[]) => content.map((part) => part.text).join('');

/** O manual é o próprio COMO-USAR.md: um texto só, no sistema e no GitHub. */
export function ManualPage() {
  return (
    <Sheet>
      <PageTitle>Manual</PageTitle>
      <nav aria-label="Partes do manual">
        <ul className="grid gap-x-8 border-y py-2 sm:grid-cols-2 lg:max-w-3xl">
          {sections.map((block) => (
            <li key={block.id}>
              <button
                type="button"
                onClick={() => document.getElementById(block.id)?.scrollIntoView()}
                className="min-h-11 text-left underline decoration-line underline-offset-4 hov:bg-paper-mark"
              >
                {'content' in block && plain(block.content)}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <article className="flex max-w-[68ch] flex-col gap-4">
        {blocks.map((block) => {
          if ('items' in block) {
            const List = block.kind;
            return (
              <List key={block.id} className={`flex flex-col gap-2 pl-6 ${block.kind === 'ul' ? 'list-disc' : 'list-decimal'}`}>
                {block.items.map((item) => (
                  <li key={plain(item)}>
                    <Line content={item} />
                  </li>
                ))}
              </List>
            );
          }
          if (block.kind === 'h2') {
            return (
              <div key={block.id} id={block.id} className="scroll-mt-4 pt-6">
                <SectionTitle>{plain(block.content)}</SectionTitle>
              </div>
            );
          }
          if (block.kind === 'h3') {
            return (
              <h3 key={block.id} className="pt-2 font-regular underline decoration-line underline-offset-6">
                {plain(block.content)}
              </h3>
            );
          }
          return (
            <p key={block.id}>
              <Line content={block.content} />
            </p>
          );
        })}
      </article>
    </Sheet>
  );
}

function Line({ content }: { content: Inline[] }) {
  return content.map((part, index) => {
    if (part.to?.startsWith('/')) {
      return (
        <Link key={index} to={part.to} className="underline underline-offset-4">
          {part.text}
        </Link>
      );
    }
    return part.bold ? (
      <strong key={index} className="bg-paper-mark font-regular">
        {part.text}
      </strong>
    ) : (
      <span key={index}>{part.text}</span>
    );
  });
}
