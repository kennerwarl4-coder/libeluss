import { useState } from 'react';
import { Button, type ButtonKind } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Empty, Loading } from '@/components/ui/Feedback';
import { Checkbox, TextArea, TextField } from '@/components/ui/Field';
import { MoneyField } from '@/components/ui/MoneyField';
import { SelectField } from '@/components/ui/SelectField';
import { SectionTitle } from '@/components/ui/Sheet';
import { formatMoney } from '@/lib/money';
import { notify } from '@/lib/notify';

const kinds: { kind: ButtonKind; label: string }[] = [
  { kind: 'main', label: 'Principal' },
  { kind: 'secondary', label: 'Secundário' },
  { kind: 'quiet', label: 'Discreto' },
  { kind: 'danger', label: 'Destrutivo' },
];
const states = [
  { name: 'normal', props: {} },
  { name: 'mouse em cima', props: { 'data-show': 'hover' } },
  { name: 'foco', props: { 'data-show': 'focus' } },
  { name: 'pressionado', props: { 'data-show': 'press' } },
  { name: 'desabilitado', props: { disabled: true } },
  { name: 'enviando', props: { sending: 'Salvando' } },
];
const stages = [
  { value: 'pronta', label: 'Pronta' },
  { value: 'validacao', label: 'Validação' },
  { value: 'validada', label: 'Validada' },
] as const;

export function Controls() {
  const [price, setPrice] = useState<number | null>(123450);
  const [empty, setEmpty] = useState<number | null>(null);
  const [stage, setStage] = useState<(typeof stages)[number]['value']>();
  const [open, setOpen] = useState(false);

  return (
    <>
      <section className="flex flex-col gap-4">
        <SectionTitle>Botões</SectionTitle>
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 lg:max-w-4xl">
          {states.flatMap((state) =>
            kinds.map(({ kind, label }) => (
              <div key={`${state.name}-${kind}`} className="flex flex-col items-start gap-1">
                <Button kind={kind} {...state.props}>
                  {label}
                </Button>
                <span className="text-min font-regular text-pencil">{state.name}</span>
              </div>
            )),
          )}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <SectionTitle>Campos</SectionTitle>
        <div className="grid items-start gap-6 md:grid-cols-2 lg:max-w-4xl">
          <TextField label="Nome da oferta" defaultValue="Faça em Drywall" />
          <TextField label="Campo com foco" data-show="focus" defaultValue="Texto digitado" />
          <TextField label="Motivo" error="Escreva o motivo." />
          <TextField label="Campo desabilitado" disabled defaultValue="Não muda" />
          <MoneyField
            label="Preço"
            value={price}
            onChange={setPrice}
            hint={`Experimente 12,90+3 e saia do campo. Valor guardado: ${price === null ? 'vazio' : formatMoney(price)}`}
          />
          <MoneyField
            label="Mídia"
            value={empty}
            onChange={setEmpty}
            hint={`Vazio é diferente de zero. Valor guardado: ${empty === null ? 'vazio' : formatMoney(empty)}`}
          />
          <SelectField label="Etapa" value={stage} onChange={setStage} options={stages} />
          <TextArea label="Aprendizado" hint="O que este teste ensinou?" />
          <Checkbox label="Dá para produzir em até 10 dias" defaultChecked />
          <Checkbox label="Opção desabilitada" disabled />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <SectionTitle>Diálogo e avisos</SectionTitle>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => setOpen(true)}>Abrir diálogo</Button>
          <Button onClick={() => notify('Tarefa concluída', () => notify('Tarefa reaberta'))}>Aviso com desfazer</Button>
          <Button onClick={() => notify('Salvo')}>Aviso simples</Button>
        </div>
        <Dialog
          open={open}
          onOpenChange={setOpen}
          title="Avançar para Selecionada"
          description="Ainda falta 1 item."
          action={
            <Button kind="main" onClick={() => setOpen(false)}>
              Avançar mesmo assim
            </Button>
          }
        >
          <TextArea label="Motivo" />
        </Dialog>
      </section>

      <section className="flex flex-col gap-4">
        <SectionTitle>Carregando e vazio</SectionTitle>
        <div className="grid items-start gap-8 md:grid-cols-2">
          <Loading />
          <Empty action={<Button>Ver oportunidades</Button>}>
            Nenhuma oferta em construção. Selecione uma oportunidade
          </Empty>
        </div>
      </section>
    </>
  );
}
