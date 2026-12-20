import React, { useMemo } from 'react';
import { Plus } from '@phosphor-icons/react';
import { Button, Calendar, EmptyState, SectionHeader, type Types } from '../ds';
import { VaccineReminderCard, type ReminderUrgency } from '../components/vaxie';
import { useVaxie } from '../state/vaxieStore';

type CalendarEvent = Types.CalendarEvent;

const DAY_MS = 1000 * 60 * 60 * 24;

function computeUrgency(expirationDate?: string): {
  urgency: ReminderUrgency;
  progress: number;
  statusText: string;
} {
  if (!expirationDate) return { urgency: 'single', progress: 100, statusText: 'Dose única' };
  const exp = new Date(expirationDate);
  if (Number.isNaN(exp.getTime())) return { urgency: 'single', progress: 100, statusText: 'Sem validade' };

  const diffDays = Math.ceil((exp.getTime() - Date.now()) / DAY_MS);
  if (diffDays <= 0) return { urgency: 'expired', progress: 14, statusText: 'Vencida' };
  if (diffDays <= 45) {
    return { urgency: 'warning', progress: 35, statusText: `Vence em ${diffDays} ${diffDays === 1 ? 'dia' : 'dias'}` };
  }
  const months = Math.max(1, Math.round(diffDays / 30));
  return { urgency: 'ok', progress: 92, statusText: `Vence em ${months} ${months === 1 ? 'mês' : 'meses'}` };
}

const TONE_BY_URGENCY: Record<ReminderUrgency, CalendarEvent['tone']> = {
  expired: 'alert',
  warning: 'watch',
  ok: 'ok',
  single: 'neutral',
};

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
