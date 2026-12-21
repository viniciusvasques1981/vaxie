import React, { useMemo } from 'react';
import { Calendar, SectionHeader, type Types } from '../../ds';
import type { VaccineRecord } from '../../types/vaxie';
import { VaccineReminderCard, type ReminderUrgency } from './VaccineReminderCard';
import { useVaxie } from '../../state/vaxieStore';

type CalendarEvent = Types.CalendarEvent;

const DAY_MS = 1000 * 60 * 60 * 24;

export function computeUrgency(
  expirationDate: string | undefined,
  t: (key: string, vars?: Record<string, string | number>) => string,
): {
  urgency: ReminderUrgency;
  progress: number;
  statusText: string;
} {
  if (!expirationDate) return { urgency: 'single', progress: 100, statusText: t("Dose única") };
  const exp = new Date(expirationDate);
  if (Number.isNaN(exp.getTime())) return { urgency: 'single', progress: 100, statusText: t("Sem validade") };

  const diffDays = Math.ceil((exp.getTime() - Date.now()) / DAY_MS);
  if (diffDays <= 0) return { urgency: 'expired', progress: 14, statusText: t("Vencida") };
  if (diffDays <= 45) {
    return {
      urgency: 'warning',
      progress: 35,
      statusText: t(diffDays === 1 ? 'Vence em {n} dia' : 'Vence em {n} dias', { n: diffDays }),
    };
  }
  const months = Math.max(1, Math.round(diffDays / 30));
  return {
    urgency: 'ok',
    progress: 92,
    statusText: t(months === 1 ? 'Vence em {n} mês' : 'Vence em {n} meses', { n: months }),
  };
}

export const TONE_BY_URGENCY: Record<ReminderUrgency, CalendarEvent['tone']> = {
  expired: 'alert',
  warning: 'watch',
  ok: 'ok',
  single: 'neutral',
};

export interface ExpiryAlertsProps {
  records: VaccineRecord[];
  title: string;
  onFindHealthCenter: () => void;
  onSelectVaccineInfo: (vaccineName: string) => void;
}

/** Alertas de vencimento e reforço: só as vacinas com validade informada, da mais urgente para a mais distante. */
export const ExpiryAlerts: React.FC<ExpiryAlertsProps> = ({
  records,
  title,
  onFindHealthCenter,
  onSelectVaccineInfo,
}) => {
  const { t } = useVaxie();
  const withExpiration = useMemo(
    () =>
      records
        .filter((r): r is VaccineRecord & { expirationDate: string } => Boolean(r.expirationDate))
        .sort((a, b) => new Date(a.expirationDate).getTime() - new Date(b.expirationDate).getTime()),
    [records],
  );

  const events = useMemo(() => {
    const byDay: Record<string, CalendarEvent[]> = {};
    withExpiration.forEach((rec) => {
      const { urgency, statusText } = computeUrgency(rec.expirationDate, t);
      const day = rec.expirationDate.slice(0, 10);
      (byDay[day] ??= []).push({ tone: TONE_BY_URGENCY[urgency], label: `${t(rec.vaccineName)}: ${statusText}` });
    });
    return byDay;
  }, [withExpiration]);

  return (
    <section className="vx-section">
      <SectionHeader title={title} />
      {withExpiration.length > 0 ? (
        <>
          {withExpiration.map((rec) => {
            const { urgency, progress, statusText } = computeUrgency(rec.expirationDate, t);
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
          <Calendar
            events={events}
            legend={[
              { tone: 'alert', label: t("Vencida") },
              { tone: 'watch', label: t("Vence em breve") },
              { tone: 'ok', label: t("No prazo") },
            ]}
          />
        </>
      ) : (
        <p className="vx-caption">
          {t("Nenhum vencimento ou reforço registrado. Informe a validade ao registrar a vacina para acompanhar os prazos aqui.")}
        </p>
      )}
    </section>
  );
};
