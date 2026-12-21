import React from 'react';
import { ChildSchedule, PetSchedule, PniTimeline } from '../components/vaxie';
import { useVaxie } from '../state/vaxieStore';

/** Calendário Nacional de Vacinação (PNI): linha do tempo por idade. */
export const PniScreen: React.FC<{ onSelectVaccine: (vaccineName: string) => void; onScheduleDone: (saved: number) => void }> = ({
  onSelectVaccine,
  onScheduleDone,
}) => {
  const { activeProfile, activeRecords } = useVaxie();

  if (activeProfile.species) {
    return (
      <div className="vx-page has-fab">
        <PetSchedule
          name={activeProfile.name}
          birthDate={activeProfile.birthDate}
          species={activeProfile.species}
          records={activeRecords}
          onSelectVaccine={onSelectVaccine}
        />
      </div>
    );
  }

  return (
    <div className="vx-page has-fab">
      {/^(brasil|brazil)$/i.test(activeProfile.country?.trim() ?? '') && activeProfile.scheduleReviewed !== true ? (
        <ChildSchedule
          profileId={activeProfile.id}
          birthDate={activeProfile.birthDate}
          records={activeRecords}
          onDone={onScheduleDone}
        />
      ) : null}
      <PniTimeline
        birthDate={activeProfile.birthDate}
        lifeStage={activeProfile.lifeStage}
        records={activeRecords}
        onSelectVaccine={onSelectVaccine}
      />
    </div>
  );
};
