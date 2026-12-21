import React, { useMemo } from 'react';
import { Plus } from '@phosphor-icons/react';
import { Button, Calendar, EmptyState, SectionHeader, type Types } from '../ds';
import { TONE_BY_URGENCY, VaccineReminderCard, computeUrgency } from '../components/vaxie';
import { useVaxie } from '../state/vaxieStore';

type CalendarEvent = Types.CalendarEvent;

export const ReminderScreen: React.FC<{
  onFindHealthCenter: () => void;
  onSelectVaccineInfo: (vaccineName: string) => void;
  onAddVaccine: () => void;
}> = ({ onFindHealthCenter, onSelectVaccineInfo, onAddVaccine }) => {
  const { activeRecords, t } = useVaxie();

  const events = useMemo(() => {
    const byDay: Record<string, CalendarEvent[]> = {};
    activeRecords.forEach((rec) => {
      if (!rec.expirationDate) return;
      const { urgency, statusText } = computeUrgency(rec.expirationDate);
      const day = rec.expirationDate.slice(0, 10);
      (byDay[day] ??= []).push({ tone: TONE_BY_URGENCY[urgency], label: `${rec.vaccineName}: ${statusText}` });
    });
    return byDay;
  }, [activeRecords]);

  return (
    <div className="vx-page has-fab">
      {activeRecords.length > 0 ? (
        <>
          <Calendar
            events={events}
            legend={[
              { tone: 'alert', label: 'Vencida' },
              { tone: 'watch', label: 'Vence em breve' },
              { tone: 'ok', label: 'No prazo' },
            ]}
          />

          <section className="vx-section">
            <SectionHeader title={t('nextDoses')} />
            {activeRecords.map((rec) => {
              const { urgency, progress, statusText } = computeUrgency(rec.expirationDate);
              return (
                <VaccineReminderCard
                  key={rec.id}
                  vaccineName={rec.vaccineName}
                  urgency={urgency}
                  progress={progress}
                  statusText={statusText}
                  onFindHealthCenter={onFindHealthCenter}
                  onInfoClick={() => onSelectVaccineInfo(rec.vaccineName)}
                />
              );
            })}
          </section>
        </>
      ) : (
        <EmptyState
          icon="calendar-blank"
          title="Sem alertas de reforço ainda"
          actions={
            <Button variant="primary" icon={<Plus size={18} />} iconPosition="start" onClick={onAddVaccine}>
              Registrar primeira vacina
            </Button>
          }
        >
          Registre as vacinas com data de validade para acompanhar prazos e reforços aqui.
        </EmptyState>
      )}

    </div>
  );
};
