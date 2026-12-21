import React, { useMemo } from 'react';
import { Plus } from '@phosphor-icons/react';
import { Button, Calendar, EmptyState, SectionHeader } from '../ds';
import { ProfileFilter, VaccineReminderCard, boosterEvents, boosterStatus } from '../components/vaxie';
import { NO_RECURRENCE_NOTES } from '../data/boosterRules';
import { isPet } from '../data/petVaccines';
import { resolveVaccineReference } from '../data/susSchedule';
import { computeBoosters } from '../services/boosterService';
import { useVaxie } from '../state/vaxieStore';

export const ReminderScreen: React.FC<{
  onFindHealthCenter: () => void;
  onSelectVaccineInfo: (vaccineName: string) => void;
  onAddVaccine: () => void;
}> = ({ onFindHealthCenter, onSelectVaccineInfo, onAddVaccine }) => {
  const { viewRecords: activeRecords, t, ownerLabel, profiles } = useVaxie();
  const petIds = useMemo(() => new Set(profiles.filter((p) => isPet(p)).map((p) => p.id)), [profiles]);

  const boosters = useMemo(() => computeBoosters(activeRecords), [activeRecords]);
  const events = useMemo(() => boosterEvents(boosters, t, ownerLabel), [boosters, t, ownerLabel]);
  const notes = useMemo(() => {
    const ids = new Set<string>();
    activeRecords.forEach((rec) => {
      const id = resolveVaccineReference(rec.vaccineName)?.id;
      if (id && NO_RECURRENCE_NOTES[id] && rec.repeatMonths === undefined) ids.add(id);
    });
    return [...ids].map((id) => NO_RECURRENCE_NOTES[id]);
  }, [activeRecords]);

  return (
    <div className="vx-page has-fab">
      <ProfileFilter />
      {activeRecords.length > 0 ? (
        <>
          <Calendar
            key={boosters[0]?.nextDue ?? 'empty'}
            defaultMonth={boosters[0]?.nextDue}
            events={events}
            legend={[
              { tone: 'alert', label: t("Vencida") },
              { tone: 'watch', label: t("Vence em breve") },
              { tone: 'ok', label: t("No prazo") },
              { tone: 'neutral', label: t("Reforço previsto") },
            ]}
          />

          <section className="vx-section">
            <SectionHeader title={t('nextDoses')} />
            {boosters.length > 0 ? (
              boosters.map((b) => {
                const { urgency, progress, statusText } = boosterStatus(b, t);
                return (
                  <VaccineReminderCard
                    key={b.record.id}
                    vaccineName={b.record.vaccineName}
                    ownerName={ownerLabel(b.record.profileId)}
                    urgency={urgency}
                    progress={progress}
                    statusText={statusText}
                    onFindHealthCenter={petIds.has(b.record.profileId) ? undefined : onFindHealthCenter}
                    onInfoClick={() => onSelectVaccineInfo(b.record.vaccineName)}
                  />
                );
              })
            ) : (
              <p className="vx-caption">
                {t('Nenhum reforço previsto. As vacinas com reforço periódico (como dT/dTpa e gripe) entram aqui a partir da data da última dose.')}
              </p>
            )}
            {notes.map((n) => (
              <p key={n} className="vx-caption">{t(n)}</p>
            ))}
          </section>
        </>
      ) : (
        <EmptyState
          icon="calendar-blank"
          title={t("Sem alertas de reforço ainda")}
          actions={
            <Button variant="primary" icon={<Plus size={18} />} iconPosition="start" onClick={onAddVaccine}>
              {t("Registrar primeira vacina")}
            </Button>
          }
        >
          {t("Registre as vacinas com data de validade para acompanhar prazos e reforços aqui.")}
        </EmptyState>
      )}

    </div>
  );
};
