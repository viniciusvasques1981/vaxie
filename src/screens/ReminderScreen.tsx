import React, { useState } from 'react';
import { CalendarBlank, CaretDown, CaretUp, DownloadSimple } from '@phosphor-icons/react';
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
  onNotify: (msg: string) => void;
}> = ({ onFindHealthCenter, onSelectVaccineInfo, onNotify }) => {
  const { activeProfile, activeRecords, t } = useVaxie();
  const [calendarOpen, setCalendarOpen] = useState(true);

  const handleExportIcs = () => {
    exportRemindersIcs(activeProfile, activeRecords);
    onNotify('Arquivo .ics gerado para seu calendário!');
  };

  return (
    <div style={{ padding: '16px 18px 92px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Calendário retrátil inspirado em 003_-_Reminder_Open / Close */}
      <div className="vaxie-glass-card" style={{ borderRadius: 22, padding: '14px 16px' }}>
        <div
          onClick={() => setCalendarOpen((v) => !v)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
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
        </div>

        {calendarOpen ? (
          <div style={{ marginTop: 14 }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                textAlign: 'center',
                fontSize: 11,
                fontWeight: 700,
                color: 'var(--muted)',
                marginBottom: 8,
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
                      height: 30,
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

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: 'var(--vaxie-teal-700)' }}>
          {t('nextDoses')}
        </h2>
        <button
          type="button"
          className="vaxie-btn-motion"
          onClick={handleExportIcs}
          style={{
            border: '1px solid var(--line)',
            background: '#FFFFFF',
            color: 'var(--vaxie-teal-700)',
            borderRadius: 999,
            padding: '6px 12px',
            fontSize: 12,
            fontWeight: 600,
            fontFamily: 'var(--font-sans)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            cursor: 'pointer',
          }}
        >
          <DownloadSimple size={14} weight="bold" />
          <span>.ics</span>
        </button>
      </div>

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
    </div>
  );
};
