import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { NextAction } from '@/components/app/NextAction';
import { useTaskMove } from '@/components/app/useTaskMove';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { List, Row } from '@/components/ui/List';
import { Loaded } from '@/components/ui/Loaded';
import { Menu } from '@/components/ui/Menu';
import { SectionTitle } from '@/components/ui/Sheet';
import { addDays, formatDay } from '@/lib/date';
import { offersQuery } from '@/lib/queries';
import type { Alert, Late, Today } from '@/lib/today';
import { useExport } from '@/lib/useExport';

type Props = { today: Today; onNumbers: () => void };

/** O que pede atenção, do mais grave ao menos grave. Cada botão resolve ou leva a quem resolve. */
export function Alerts({ today, onNumbers }: Props) {
  const navigate = useNavigate();
  const [editing, setEditing] = useState<string | null>(null);
  const [late, setLate] = useState(false);
  const backup = useExport();
  if (today.alerts.length === 0 && !late) return null;

  function resolve(alert: Alert) {
    // O título de um alerta de oferta começa pelo código dela.
    const offer = `/ofertas/${/^(LT|OP)-\d+/.exec(alert.title)?.[0] ?? ''}`;
    switch (alert.kind) {
      case 'reserva':
      case 'caixa':
        return void navigate('/financas');
      case 'teste':
        return void navigate(`${offer}?aba=resultados&veredito=1`);
      case 'teste_80':
        return void navigate(`${offer}?aba=resultados`);
      case 'sem_numeros':
        return onNumbers();
      case 'sem_acao':
      case 'acao_vencida':
        return setEditing(editing === alert.offer_id ? null : alert.offer_id);
      case 'atraso':
        return setLate(true);
      case 'exportar':
        return backup.run(undefined);
      case 'concentracao':
        return void navigate('/ofertas');
      default:
        return void navigate(offer);
    }
  }

  const more = today.alerts_total - today.alerts.length;
  return (
    <section className="flex flex-col gap-4">
      <SectionTitle>Atenção</SectionTitle>
      <List label="Alertas">
        {today.alerts.map((alert, index) => (
          <Row
            key={alert.kind + alert.title}
            tone={index === 0 && alert.severity === 1 ? 'note' : 'mark'}
            title={alert.title}
            detail={editing !== null && editing === alert.offer_id && ['sem_acao', 'acao_vencida'].includes(alert.kind) && <EditAction offer={editing} />}
            action={
              <Button aria-label={`${alert.action}: ${alert.title}`} sending={alert.kind === 'exportar' && backup.sending && 'Baixando'} onClick={() => resolve(alert)}>
                {alert.action}
              </Button>
            }
          />
        ))}
      </List>
      {more > 0 && <p className="w-fit bg-paper pr-3 text-second text-pencil">mais {more}</p>}
      <p role="alert" className="text-red empty:hidden">
        {backup.error?.message}
      </p>
      {late && <LateDialog today={today} onClose={() => setLate(false)} />}
    </section>
  );
}

function EditAction({ offer }: { offer: string }) {
  const offers = useQuery(offersQuery);
  return (
    <Loaded query={offers} rows={1}>
      {(rows) => {
        const row = rows.find((item) => item.id === offer);
        return row ? <NextAction key={row.id} offer={row} /> : null;
      }}
    </Loaded>
  );
}

function LateDialog({ today, onClose }: { today: Today; onClose: () => void }) {
  const { move, cancel, dialog } = useTaskMove();
  return (
    <>
      <Dialog title="Itens atrasados" description="Dê um destino para cada um." onClose={onClose}>
        {today.late.length === 0 ? (
          <p>Nenhum atrasado</p>
        ) : (
          <List label="Atrasados">
            {today.late.map((item: Late) => (
              <Row
                key={item.id}
                title={item.title}
                detail={`era para ${formatDay(item.planned_for, today.day)}`}
                action={
                  <>
                    <Button aria-label={`Fazer hoje: ${item.title}`} onClick={() => void move(item, today.day)}>
                      Hoje
                    </Button>
                    <Button aria-label={`Fazer amanhã: ${item.title}`} onClick={() => void move(item, addDays(today.day, 1))}>
                      Amanhã
                    </Button>
                    <Menu
                      label="Mais"
                      items={[
                        { label: 'Semana, sem dia', onSelect: () => void move(item, null) },
                        { label: 'Cancelar', danger: true, onSelect: () => void cancel(item) },
                      ]}
                    />
                  </>
                }
              />
            ))}
          </List>
        )}
      </Dialog>
      {dialog}
    </>
  );
}
