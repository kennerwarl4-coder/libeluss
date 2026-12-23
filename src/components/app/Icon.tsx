// Traços da seção 9.6: duas passadas quase coincidentes imitam a caneta.
const paths = {
  hoje: ['M4 11.2 L12 4.3 L20.2 11', 'M6 10.2 L6.3 19.6 L17.8 19.3 L18 10', 'M10 19.3 L10.2 14 L14 14.2 L13.9 19.4', 'M4.6 11.5 L12.2 5'],
  ofertas: ['M5.2 4.6 L18.6 4.2 L19 19.8 L5 19.5 Z', 'M8.2 9 L15.8 8.8', 'M8.1 12.4 L15.6 12.3', 'M8.3 15.8 L12.6 15.7'],
  financas: ['M12.1 4.2 C7.4 4.1 4.1 7.6 4.2 12 C4.3 16.6 7.7 19.9 12 19.8 C16.6 19.7 19.9 16.4 19.8 11.9 C19.7 7.4 16.5 4.3 11.6 4.4', 'M14.6 9.2 C13.6 8.1 9.8 8.2 9.8 10.2 C9.8 12.5 14.6 11.4 14.5 13.9 C14.4 16 10.4 16 9.3 14.6', 'M12 6.8 L12.1 17.3'],
  planejamento: ['M4.6 6.4 L19.4 6 L19.6 19.4 L4.4 19.6 Z', 'M4.7 10.2 L19.3 10', 'M8.3 4.2 L8.4 7.8', 'M15.6 4 L15.7 7.7', 'M8.4 14.8 L10.7 16.8 L15.4 12.6'],
  conhecimento: ['M6 4.4 L18.4 4.2 L18.6 19.6 L6.1 19.8 Z', 'M9 4.5 L9.1 19.6', 'M4.4 8 L7.4 7.9', 'M4.3 12 L7.4 12.1', 'M4.4 16 L7.3 15.9', 'M11.8 8.6 L15.8 8.5'],
  anotar: ['M5 19.4 L6.2 15.2 L16.4 4.6 L19.4 7.4 L9 18 Z', 'M14.4 6.8 L17.2 9.6', 'M6.4 15.4 L8.9 17.8'],
  ajustes: ['M4.2 7.4 L19.8 7.1', 'M4.3 12.2 L19.7 12', 'M4.2 16.9 L19.8 16.8', 'M8.6 5.4 L8.7 9.3', 'M15.4 10.1 L15.5 14', 'M10.6 15 L10.7 18.8'],
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {paths[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
