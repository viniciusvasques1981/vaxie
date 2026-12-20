import React, { useState } from 'react';
import { CheckCircle, FilePdf, Plus, WarningDiamond } from '@phosphor-icons/react';
import { PassportCard, PniTimeline, VaxiePillRow } from '../components/vaxie';
import { SUS_PNI_SCHEDULE } from '../data/susSchedule';
import { exportPassportPdf } from '../services/exportService';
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
  onNotify: (msg: string) => void;
}> = ({ onSelectVaccine, onAddVaccine, onNotify }) => {
  const { activeProfile, activeRecords, t } = useVaxie();
  const [showAll, setShowAll] = useState(false);
  const [susView, setSusView] = useState<'timeline' | 'stage'>('timeline');

  const visibleRecords = showAll ? activeRecords : activeRecords.slice(0, 4);
  const susItems = SUS_PNI_SCHEDULE.filter((item) =>
    item.lifeStages.includes(activeProfile.lifeStage),
  );

  const handleExportPdf = async () => {
    await exportPassportPdf(activeProfile, activeRecords);
    onNotify('PDF do Passaporte gerado!');
  };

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
        ) : null}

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

      {/* ZONA DO POLEGAR (BASE): Botões completos com texto e respiro */}
      <div className="vaxie-thumb-dock" style={{ marginBottom: 'calc(var(--vaxie-tabbar-height) + var(--vaxie-safe-bottom))' }}>
        <button
          type="button"
          className="vaxie-btn-motion"
          onClick={handleExportPdf}
          style={{
            flex: 1,
            minHeight: 46,
            borderRadius: 999,
            border: '1px solid rgba(255,255,255,0.45)',
            background: 'rgba(255,255,255,0.18)',
            backdropFilter: 'blur(10px)',
            color: '#FFFFFF',
            fontFamily: 'var(--font-sans)',
            fontSize: 13,
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            cursor: 'pointer',
          }}
        >
          <FilePdf size={17} weight="bold" />
          <span>Exportar PDF</span>
        </button>

        <button
          type="button"
          className="vaxie-btn-motion vaxie-btn-amber-glow"
          onClick={onAddVaccine}
          style={{
            flex: 1.2,
            minHeight: 46,
            borderRadius: 999,
            border: 'none',
            fontFamily: 'var(--font-sans)',
            fontSize: 13,
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            cursor: 'pointer',
          }}
        >
          <Plus size={17} weight="bold" />
          <span>{t('registerVaccineTitle')}</span>
        </button>
      </div>
    </div>
  );
};
