import React from 'react';
import { ChildSchedule, PniTimeline } from '../components/vaxie';
import { useVaxie } from '../state/vaxieStore';

/** Calendário Nacional de Vacinação (PNI): linha do tempo por idade. */
export const PniScreen: React.FC<{ onSelectVaccine: (vaccineName: string) => void }> = ({ onSelectVaccine }) => {
  const { activeProfile, activeRecords } = useVaxie();

  return (
    <div className="vx-page has-fab">
      {/^(brasil|brazil)$/i.test(activeProfile.country?.trim() ?? '') ? (
        <ChildSchedule profileId={activeProfile.id} birthDate={activeProfile.birthDate} records={activeRecords} />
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
