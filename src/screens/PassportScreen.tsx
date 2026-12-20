import React, { useState } from 'react';
import { CheckCircle, Plus, Syringe, WarningDiamond } from '@phosphor-icons/react';
import { PassportCard, PniTimeline, VaxiePillRow } from '../components/vaxie';
import { SUS_PNI_SCHEDULE } from '../data/susSchedule';
import { useVaxie } from '../state/vaxieStore';

function calcAge(birthDate: string): number {
  const b = new Date(birthDate);
  if (Number.isNaN(b.getTime())) return 30;
  const diff = Date.now() - b.getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25)));
}

export const PassportScreen: React.FC<{
  onSelectVaccine: (vaccineName: string) => void;
  onAddVaccine: () => void;
  onNotify?: (msg: string) => void;
}> = ({ onSelectVaccine, onAddVaccine }) => {
  const { activeProfile, activeRecords, t } = useVaxie();
  const [showAll, setShowAll] = useState(false);
  const [susView, setSusView] = useState<'timeline' | 'stage'>('timeline');

  const visibleRecords = showAll ? activeRecords : activeRecords.slice(0, 4);
  const susItems = SUS_PNI_SCHEDULE.filter((item) =>
    item.lifeStages.includes(activeProfile.lifeStage),
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      {/* ZONA DE LEITURA (TOPO/CENTRO) */}
      <div style={{ padding: '14px var(--vaxie-gutter) 16px', display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
        <PassportCard
          name={activeProfile.name}
          age={calcAge(activeProfile.birthDate)}
          birthDate={activeProfile.birthDate}
          country={activeProfile.country}
          documentId={activeProfile.documentId}
          cnsNumber={activeProfile.cnsNumber}
          bloodType={activeProfile.health?.bloodType}
          avatarUrl={activeProfile.avatarUrl}
          qrPayload={JSON.stringify({
            vaxie: 1,
            id: activeProfile.id,
            name: activeProfile.name,
            vaccines: activeRecords.length,
          })}
        />

        {activeProfile.health?.bloodType || activeProfile.health?.allergies ? (
          <div
            className="vaxie-glass-teal-card"
            style={{
              borderRadius: 16,
              padding: '10px 14px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px 16px',
              fontSize: 12,
              color: '#FFFFFF',
            }}
          >
            {activeProfile.health.bloodType ? (
              <span>
                <strong>Tipo sanguíneo:</strong> {activeProfile.health.bloodType}
              </span>
            ) : null}
            {activeProfile.health.allergies ? (
              <span>
                <strong>Alergias:</strong> {activeProfile.health.allergies}
              </span>
            ) : null}
          </div>
        ) : null}

        {visibleRecords.length > 0 ? (
          <>
            <h2 style={{ margin: '2px 0 0', fontSize: 17, fontWeight: 700, color: '#FFFFFF' }}>
              {t('latestVaccines')}
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {visibleRecords.map((rec) => (
                <VaxiePillRow
                  key={rec.id}
                  label={`${rec.vaccineName} (${rec.dose})`}
                  onClick={() => onSelectVaccine(rec.vaccineName)}
                />
              ))}
              {activeRecords.length > 4 && !showAll ? (
                <VaxiePillRow
                  label={t('seeMore')}
                  iconName="search"
                  iconColor="#4A5555"
                  showChevron={false}
                  onClick={() => setShowAll(true)}
                />
              ) : null}
            </div>
          </>
        ) : (
          <div
            className="vaxie-glass-teal-card"
            style={{
              borderRadius: 18,
              padding: '18px 16px',
              textAlign: 'center',
              color: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.16)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Syringe size={20} weight="fill" color="#FBB04C" />
            </div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>
              Nenhuma vacina registrada ainda
            </div>
            <p style={{ margin: 0, fontSize: 12.5, opacity: 0.9, lineHeight: 1.45, maxWidth: 270 }}>
              Comece registrando sua primeira dose ou tirando foto da carteirinha / print do Meu SUS Digital.
            </p>
            <button
              type="button"
              className="vaxie-btn-motion vaxie-btn-amber-glow"
              onClick={onAddVaccine}
              style={{
                minHeight: 42,
                padding: '0 18px',
                borderRadius: 999,
                border: 'none',
                fontFamily: 'var(--font-sans)',
                fontSize: 13,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
                marginTop: 4,
              }}
            >
              <Plus size={16} weight="bold" />
              <span>Registrar primeira vacina</span>
            </button>
          </div>
        )}

        {/* Calendário Nacional Gratuito SUS (PNI) */}
        <div style={{ marginTop: 4 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              marginBottom: 10,
              flexWrap: 'wrap',
            }}
          >
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#FFFFFF' }}>
              {t('susCalendar')}
            </h2>
            <div
              style={{
                display: 'inline-flex',
                gap: 4,
                padding: 3,
                borderRadius: 999,
                background: 'rgba(255, 255, 255, 0.14)',
              }}
            >
              {(
                [
                  { id: 'timeline', label: 'Linha do tempo' },
                  { id: 'stage', label: 'Minha fase' },
                ] as const
              ).map((tab) => {
                const active = susView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    className="vaxie-chip-hit"
                    onClick={() => setSusView(tab.id)}
                    style={{
                      height: 28,
                      padding: '0 10px',
                      borderRadius: 999,
                      border: 'none',
                      background: active ? '#FFFFFF' : 'transparent',
                      color: active ? 'var(--vaxie-teal-700)' : '#FFFFFF',
                      fontFamily: 'var(--font-sans)',
                      fontSize: 11,
                      fontWeight: active ? 700 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {susView === 'timeline' ? (
            <PniTimeline
              birthDate={activeProfile.birthDate}
              lifeStage={activeProfile.lifeStage}
              records={activeRecords}
              onSelectVaccine={onSelectVaccine}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {susItems.map((item) => {
                const hasTaken = activeRecords.some(
                  (r) =>
                    r.pniCode === item.pniCode ||
                    r.vaccineName.toLowerCase().includes(item.name.split(' ')[0].toLowerCase()),
                );
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="vaxie-glass-teal-card vaxie-row-motion"
                    onClick={() => onSelectVaccine(item.name)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      color: '#FFFFFF',
                      fontFamily: 'var(--font-sans)',
                      borderRadius: 16,
                      padding: '12px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      cursor: 'pointer',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{item.name}</div>
                      <div style={{ fontSize: 12, opacity: 0.88 }}>{item.dosesDescription}</div>
                    </div>
                    {hasTaken ? (
                      <CheckCircle size={22} weight="fill" color="#DFF4F3" />
                    ) : (
                      <WarningDiamond size={22} weight="fill" color="#FBB04C" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ZONA DO POLEGAR (BASE): Botão circular + padronizado */}
      <div
        className="vaxie-thumb-dock"
        style={{
          marginBottom: 'calc(var(--vaxie-tabbar-height) + var(--vaxie-safe-bottom))',
          justifyContent: 'flex-end',
          background: 'transparent',
          backdropFilter: 'none',
          WebkitBackdropFilter: 'none',
          pointerEvents: 'none',
        }}
      >
        <button
          type="button"
          aria-label="Registrar vacina"
          className="vaxie-btn-motion vaxie-btn-amber-glow"
          onClick={onAddVaccine}
          style={{
            width: 52,
            height: 52,
            borderRadius: '50%',
            border: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            pointerEvents: 'auto',
          }}
        >
          <Plus size={24} weight="bold" />
        </button>
      </div>
    </div>
  );
};
