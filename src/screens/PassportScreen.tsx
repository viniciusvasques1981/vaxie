import React, { useState } from 'react';
import { Plus, Syringe } from '@phosphor-icons/react';
import { Button, EmptyState, List, ListItem, SectionHeader } from '../ds';
import { PassportCard, PniTimeline, VaxieChoice, doseLabel } from '../components/vaxie';
import { SUS_PNI_SCHEDULE } from '../data/susSchedule';
import { useVaxie } from '../state/vaxieStore';

function calcAge(birthDate: string): number {
  const b = new Date(birthDate);
  if (Number.isNaN(b.getTime())) return 30;
  return Math.max(0, Math.floor((Date.now() - b.getTime()) / (1000 * 60 * 60 * 24 * 365.25)));
}

export const PassportScreen: React.FC<{
  onSelectVaccine: (vaccineName: string) => void;
  onAddVaccine: () => void;
}> = ({ onSelectVaccine, onAddVaccine }) => {
  const { activeProfile, activeRecords, t } = useVaxie();
  const [showAll, setShowAll] = useState(false);
  const [susView, setSusView] = useState<'timeline' | 'stage'>('timeline');

  const visibleRecords = showAll ? activeRecords : activeRecords.slice(0, 4);
  const susItems = SUS_PNI_SCHEDULE.filter((item) => item.lifeStages.includes(activeProfile.lifeStage));
  const { bloodType, allergies } = activeProfile.health ?? {};

  return (
    <div className="vx-page has-fab">
      <PassportCard
        name={activeProfile.name}
        age={calcAge(activeProfile.birthDate)}
        birthDate={activeProfile.birthDate}
        country={activeProfile.country}
        documentId={activeProfile.documentId}
        cnsNumber={activeProfile.cnsNumber}
        bloodType={bloodType}
        avatarUrl={activeProfile.avatarUrl}
        qrPayload={JSON.stringify({
          vaxie: 1,
          id: activeProfile.id,
          name: activeProfile.name,
          vaccines: activeRecords.length,
        })}
      />

      {bloodType || allergies ? (
        <div className="vx-container is-tint">
          {bloodType ? (
            <span className="vx-caption">
              <strong className="vx-label">Tipo sanguíneo:</strong> {bloodType}
            </span>
          ) : null}
          {allergies ? (
            <span className="vx-caption">
              <strong className="vx-label">Alergias:</strong> {allergies}
            </span>
          ) : null}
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
                  title={rec.vaccineName}
                  description={doseLabel(rec.dose)}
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
            title="Nenhuma vacina registrada ainda"
            actions={
              <Button variant="primary" icon={<Plus size={18} />} iconPosition="start" onClick={onAddVaccine}>
                Registrar primeira vacina
              </Button>
            }
          >
            Comece registrando a primeira dose ou fotografando a carteirinha.
          </EmptyState>
        )}
      </section>

      <section className="vx-section">
        <SectionHeader title={t('susCalendar')} />
        <VaxieChoice
          ariaLabel="Visão do calendário"
          value={susView}
          onChange={setSusView}
          options={[
            { id: 'timeline', label: 'Linha do tempo' },
            { id: 'stage', label: 'Minha fase' },
          ]}
        />
        {susView === 'timeline' ? (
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
      </section>

    </div>
  );
};
