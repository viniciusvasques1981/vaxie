import React, { useMemo, useState } from 'react';
import { CaretDown } from '@phosphor-icons/react';
import { Calendar, SectionHeader, type Types } from '../../ds';
import type { VaccineRecord } from '../../types/vaxie';
import { VaccineReminderCard, type ReminderUrgency } from './VaccineReminderCard';
import { useVaxie } from '../../state/vaxieStore';
import { computeBoosters, repeatLabelKey, type Booster } from '../../services/boosterService';
import { isPet } from '../../data/petVaccines';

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

type Translate = (key: string, vars?: Record<string, string | number>) => string;

/** Texto de situação do reforço, com a recorrência quando houver. */
export function boosterStatus(b: Booster, t: Translate) {
  const base = computeUrgency(b.nextDue, t);
  if (!b.months) return base;
  const { key, vars } = repeatLabelKey(b.months);
  return { ...base, statusText: `${base.statusText} · ${t(key, vars)}` };
}

/** Eventos do calendário: a próxima data com a urgência, e as seguintes como previstas. */
export function boosterEvents(
  boosters: Booster[],
  t: Translate,
  ownerOf?: (profileId: string) => string | undefined,
): Record<string, CalendarEvent[]> {
  const byDay: Record<string, CalendarEvent[]> = {};
  boosters.forEach((b) => {
    const { urgency, statusText } = computeUrgency(b.nextDue, t);
    const who = ownerOf?.(b.record.profileId);
    const name = `${who ? `${who} · ` : ''}${t(b.record.vaccineName)}`;
    b.occurrences.forEach((day, i) => {
      const event: CalendarEvent =
        i === 0
          ? { tone: TONE_BY_URGENCY[urgency], label: `${name}: ${statusText}` }
          : { tone: 'neutral', label: `${name}: ${t('Reforço previsto')}` };
      (byDay[day] ??= []).push(event);
    });
  });
  return byDay;
}

/** Calendário compacto (o mês em células pequenas); o toque expande para o tamanho completo. */
const CollapsibleCalendar: React.FC<{ events: Record<string, CalendarEvent[]> }> = ({ events }) => {
  const { t } = useVaxie();
  const [open, setOpen] = useState(false);
  const label = open ? t("Recolher calendário") : t("Expandir calendário");
  return (
    <div className={`vx-cal${open ? '' : ' is-compact'}`}>
      {/* O toque na grade compacta expande; o botão abaixo cobre teclado e leitor de tela. */}
      <div className="vx-cal-body" onClick={
          open
            ? undefined
            : (e) => {
                if ((e.target as HTMLElement).closest('.pm-cal-grid')) setOpen(true);
              }
        }>
        <Calendar
          events={events}
          legend={
            open
              ? [
                  { tone: 'alert', label: t("Vencida") },
                  { tone: 'watch', label: t("Vence em breve") },
                  { tone: 'ok', label: t("No prazo") },
                ]
              : undefined
          }
        />
      </div>
      <button type="button" className="vx-cal-toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <CaretDown size={16} className="vx-cal-chevron" aria-hidden="true" />
        <span>{label}</span>
      </button>
    </div>
  );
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
  const { t, ownerLabel, profiles } = useVaxie();
  const petIds = useMemo(() => new Set(profiles.filter((p) => isPet(p)).map((p) => p.id)), [profiles]);
  const boosters = useMemo(() => computeBoosters(records), [records]);
  const events = useMemo(() => boosterEvents(boosters, t, ownerLabel), [boosters, t, ownerLabel]);

  return (
    <section className="vx-section">
      <SectionHeader title={title} />
      {boosters.length > 0 ? (
        <>
          <CollapsibleCalendar events={events} />
          {boosters.map((b) => {
            const rec = b.record;
            const { urgency, progress, statusText } = boosterStatus(b, t);
            return (
              <VaccineReminderCard
                key={rec.id}
                vaccineName={rec.vaccineName}
                ownerName={ownerLabel(rec.profileId)}
                urgency={urgency}
                progress={progress}
                statusText={statusText}
                onFindHealthCenter={petIds.has(rec.profileId) ? undefined : onFindHealthCenter}
                onInfoClick={() => onSelectVaccineInfo(rec.vaccineName)}
              />
            );
          })}
        </>
      ) : (
        <p className="vx-caption">
          {t("Nenhum vencimento ou reforço registrado. Informe a validade ao registrar a vacina para acompanhar os prazos aqui.")}
        </p>
      )}
    </section>
  );
};
