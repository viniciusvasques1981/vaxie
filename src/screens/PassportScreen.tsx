import React, { useState } from 'react';
import { Plus, Syringe } from '@phosphor-icons/react';
import { Button, EmptyState, List, ListItem, SectionHeader } from '../ds';
import { ExpiryAlerts, PassportCard, PetPassportCard, ProfileFilter, doseLabel } from '../components/vaxie';
import { useVaxie } from '../state/vaxieStore';

function calcAge(birthDate: string): number {
  const b = new Date(birthDate);
  if (Number.isNaN(b.getTime())) return 30;
  return Math.max(0, Math.floor((Date.now() - b.getTime()) / (1000 * 60 * 60 * 24 * 365.25)));
}

export const PassportScreen: React.FC<{
  onSelectVaccine: (vaccineName: string) => void;
  onAddVaccine: () => void;
  onFindHealthCenter: () => void;
}> = ({ onSelectVaccine, onAddVaccine, onFindHealthCenter }) => {
  const { activeProfile, profiles, viewRecords: activeRecords, profileFilter, t, ownerLabel } = useVaxie();
  const [showAll, setShowAll] = useState(false);

  const visibleRecords = showAll ? activeRecords : activeRecords.slice(0, 4);
  const { bloodType, allergies } = activeProfile.health ?? {};

  return (
    <div className="vx-page has-fab">
      <ProfileFilter />
      {profileFilter === 'all' && profiles.length > 1 ? null : (
      activeProfile.species ? (
        <PetPassportCard
          name={activeProfile.name}
          birthDate={activeProfile.birthDate}
          species={activeProfile.species}
          avatarUrl={activeProfile.avatarUrl}
        />
      ) : (
      <PassportCard
        name={activeProfile.name}
        age={calcAge(activeProfile.birthDate)}
        birthDate={activeProfile.birthDate}
        country={activeProfile.country}
        documentId={activeProfile.documentId}
        cnsNumber={activeProfile.cnsNumber}
        bloodType={bloodType}
        avatarUrl={activeProfile.avatarUrl}
      />
      ))}

      {allergies && !(profileFilter === 'all' && profiles.length > 1) ? (
        <div className="vx-container is-tint">
          <span className="vx-caption">
            <strong className="vx-label">{t("Alergias:")}</strong> {allergies}
          </span>
        </div>
      ) : null}

      <section className="vx-section">
        <SectionHeader title={t('latestVaccines')} />
        {visibleRecords.length > 0 ? (
          <>
            <List inset label={t('latestVaccines')}>
              {visibleRecords.map((rec) => (
                <ListItem
                  key={rec.id}
                  icon={<Syringe size={20} />}
                  tone="ok"
                  title={t(rec.vaccineName)}
                  description={`${ownerLabel(rec.profileId) ? `${ownerLabel(rec.profileId)} · ` : ''}${
                    rec.appliedDate
                      ? rec.dateEstimated
                        ? `${t(doseLabel(rec.dose))} · ${t('Data estimada pelo calendário')}`
                        : t(doseLabel(rec.dose))
                      : `${t(doseLabel(rec.dose))} · ${t('Data não informada')}`
                  }`}
                  chevron
                  onClick={() => onSelectVaccine(rec.vaccineName)}
                />
              ))}
            </List>
            {activeRecords.length > 4 && !showAll ? (
              <Button variant="ghost" className="is-block" onClick={() => setShowAll(true)}>
                {t('seeMore')}
              </Button>
            ) : null}
          </>
        ) : (
          <EmptyState
            compact
            icon="shield-check"
            title={t("Nenhuma vacina registrada ainda")}
            actions={
              <Button variant="primary" icon={<Plus size={18} />} iconPosition="start" onClick={onAddVaccine}>
                {t("Registrar primeira vacina")}
              </Button>
            }
          >
            {t("Comece registrando a primeira dose ou fotografando a carteirinha.")}
          </EmptyState>
        )}
      </section>

      <ExpiryAlerts
        records={activeRecords}
        title={t('expiryAlerts')}
        onFindHealthCenter={onFindHealthCenter}
        onSelectVaccineInfo={onSelectVaccine}
      />
    </div>
  );
};
