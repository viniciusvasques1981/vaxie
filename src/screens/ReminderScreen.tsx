import React, { useState } from 'react';
import { CalendarBlank, CaretDown, CaretUp, DownloadSimple, Plus } from '@phosphor-icons/react';
import { VaccineReminderCard, type ReminderUrgency } from '../components/vaxie';
import { exportRemindersIcs } from '../services/exportService';
import { useVaxie } from '../state/vaxieStore';

function computeUrgency(expirationDate?: string): {
  urgency: ReminderUrgency;
  progress: number;
  statusText: string;
} {
  if (!expirationDate) {
    return { urgency: 'single', progress: 100, statusText: 'Single Dose' };
  }
  const now = new Date();
  const exp = new Date(expirationDate);
  const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) {
    return { urgency: 'expired', progress: 14, statusText: 'Expired' };
  }
  if (diffDays <= 45) {
    return { urgency: 'warning', progress: 35, statusText: `Expires in ${diffDays} days` };
  }
  const months = Math.max(1, Math.round(diffDays / 30));
  return { urgency: 'ok', progress: 92, statusText: `Expires in ${months} months` };
}

export const ReminderScreen: React.FC<{
  onFindHealthCenter: () => void;
  onSelectVaccineInfo: (vaccineName: string) => void;
  onAddVaccine: () => void;
  onNotify: (msg: string) => void;
}> = ({ onFindHealthCenter, onSelectVaccineInfo, onAddVaccine, onNotify }) => {
  const { activeProfile, activeRecords, t } = useVaxie();
  const [calendarOpen, setCalendarOpen] = useState(true);

  const handleExportIcs = () => {
    exportRemindersIcs(activeProfile, activeRecords);
    onNotify('Arquivo .ics gerado para seu calendário!');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      {/* ZONA DE LEITURA (TOPO/CENTRO) */}
      <div style={{ padding: '14px var(--vaxie-gutter) 16px', display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
        <div className="vaxie-glass-card" style={{ borderRadius: 22, padding: '14px 16px' }}>
          <button
            type="button"
            aria-expanded={calendarOpen}
            onClick={() => setCalendarOpen((v) => !v)}
            style={{
              width: '100%',
              background: 'none',
              border: 'none',
              padding: 0,
              fontFamily: 'var(--font-sans)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
              minHeight: 44,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: 'var(--vaxie-teal-50)',
                  color: 'var(--vaxie-teal-600)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <CalendarBlank size={18} weight="bold" />
              </span>
              <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink)' }}>
                {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>
            </div>
            {calendarOpen ? <CaretUp size={18} /> : <CaretDown size={18} />}
          </button>

          {calendarOpen ? (
            <div style={{ marginTop: 12 }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(7, 1fr)',
                  textAlign: 'center',
                  fontSize: 11,
                  fontWeight: 700,
                  color: 'var(--muted)',
                  marginBottom: 6,
                }}
              >
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                  <div key={i}>{d}</div>
                ))}
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(7, 1fr)',
                  gap: 4,
                  textAlign: 'center',
                  fontSize: 13,
                }}
              >
                {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                  const isExpiredMark = day === 4;
                  const isUpcomingMark = day === 31;
                  return (
                    <div
                      key={day}
                      style={{
                        width: 32,
                        height: 32,
                        margin: '0 auto',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '50%',
                        fontWeight: isExpiredMark || isUpcomingMark ? 700 : 500,
                        background: isExpiredMark
                          ? '#C25B5B'
                          : isUpcomingMark
                            ? '#FBB04C'
                            : 'transparent',
                        color: isExpiredMark || isUpcomingMark ? '#FFFFFF' : 'var(--ink)',
                      }}
                    >
                      {day}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>

        {activeRecords.length > 0 ? (
          <>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: 'var(--vaxie-teal-700)' }}>
              {t('nextDoses')}
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {activeRecords.map((rec) => {
                const { urgency, progress, statusText } = computeUrgency(rec.expirationDate);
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
            </div>
          </>
        ) : null}
      </div>

      {/* ZONA DO POLEGAR (BASE): Botões completos com texto e respiro */}
      <div className="vaxie-thumb-dock vaxie-thumb-dock-mint" style={{ marginBottom: 'calc(var(--vaxie-tabbar-height) + var(--vaxie-safe-bottom))' }}>
        <button
          type="button"
          className="vaxie-btn-motion"
          onClick={handleExportIcs}
          style={{
            flex: 1,
            minHeight: 46,
            border: '1px solid var(--line)',
            background: '#FFFFFF',
            color: 'var(--vaxie-teal-700)',
            borderRadius: 999,
            padding: '0 12px',
            fontSize: 13,
            fontWeight: 600,
            fontFamily: 'var(--font-sans)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(20,62,61,0.08)',
          }}
        >
          <DownloadSimple size={16} weight="bold" />
          <span>Salvar .ics</span>
        </button>

        <button
          type="button"
          className="vaxie-btn-motion vaxie-btn-teal-glow"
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
