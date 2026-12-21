import React, { useState } from 'react';
import { Syringe } from '@phosphor-icons/react';
import { List, ListItem } from '../ds';
import { PniTimeline, VaxieChoice } from '../components/vaxie';
import { SUS_PNI_SCHEDULE } from '../data/susSchedule';
import { useVaxie } from '../state/vaxieStore';

/** Calendário Nacional de Vacinação (PNI): linha do tempo por idade e vacinas da fase. */
export const PniScreen: React.FC<{ onSelectVaccine: (vaccineName: string) => void }> = ({ onSelectVaccine }) => {
  const { activeProfile, activeRecords } = useVaxie();
  const [view, setView] = useState<'timeline' | 'stage'>('timeline');
  const susItems = SUS_PNI_SCHEDULE.filter((item) => item.lifeStages.includes(activeProfile.lifeStage));

  return (
    <div className="vx-page has-fab">
      <VaxieChoice
        ariaLabel="Visão do calendário"
        value={view}
        onChange={setView}
        options={[
          { id: 'timeline', label: 'Linha do tempo' },
          { id: 'stage', label: 'Minha fase' },
        ]}
      />
      {view === 'timeline' ? (
        <PniTimeline
          birthDate={activeProfile.birthDate}
          lifeStage={activeProfile.lifeStage}
          records={activeRecords}
          onSelectVaccine={onSelectVaccine}
        />
      ) : (
        <List inset label="Vacinas da minha fase">
          {susItems.map((item) => {
            const taken = activeRecords.some(
              (r) =>
                r.pniCode === item.pniCode ||
                r.vaccineName.toLowerCase().includes(item.name.split(' ')[0].toLowerCase()),
            );
            return (
              <ListItem
                key={item.id}
                icon={<Syringe size={20} />}
                tone={taken ? 'ok' : 'watch'}
                title={item.name}
                description={item.dosesDescription}
                meta={taken ? 'Em dia' : 'Pendente'}
                chevron
                onClick={() => onSelectVaccine(item.name)}
              />
            );
          })}
        </List>
      )}
    </div>
  );
};
