import React from 'react';
import { Info, MagnifyingGlass, Virus } from '@phosphor-icons/react';

export type ReminderUrgency = 'expired' | 'warning' | 'ok' | 'single';

export interface VaccineReminderCardProps {
  vaccineName: string;
  urgency: ReminderUrgency;
  progress: number;
  statusText?: string;
  onFindHealthCenter?: () => void;
  onInfoClick?: () => void;
}

const URGENCY_COLORS: Record<ReminderUrgency, string> = {
  expired: '#C25B5B',
  warning: '#FBB04C',
  ok: '#47B5B3',
  single: '#4A5555',
};

export const VaccineReminderCard: React.FC<VaccineReminderCardProps> = ({
  vaccineName,
  urgency,
  progress,
  statusText,
  onFindHealthCenter,
  onInfoClick,
}) => {
  const barColor = URGENCY_COLORS[urgency];

  return (
    <div
      className="vaxie-glass-card vaxie-row-motion"
      style={{
        borderRadius: 18,
        padding: '14px 16px',
        fontFamily: 'var(--font-sans)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <span style={{ color: 'var(--vaxie-teal-500)', display: 'inline-flex' }}>
          <Virus size={20} weight="duotone" />
        </span>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#334141' }}>{vaccineName}</span>
      </div>

      <div
        style={{
          height: 6,
          width: '100%',
          background: '#E8F0F0',
          borderRadius: 999,
          overflow: 'hidden',
          marginBottom: 12,
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${Math.max(4, Math.min(100, progress))}%`,
            background: barColor,
            borderRadius: 999,
            transition: 'width 450ms var(--vaxie-ease-spring)',
          }}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        {urgency === 'expired' ? (
          <button
            type="button"
            className="vaxie-btn-motion vaxie-btn-coral-glow"
            onClick={onFindHealthCenter}
            style={{
              flex: 1,
              minHeight: 36,
              border: 'none',
              borderRadius: 999,
              padding: '7px 12px',
              fontSize: 12,
              fontWeight: 500,
              fontFamily: 'var(--font-sans)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              cursor: 'pointer',
            }}
          >
            <span>Search a Health Center</span>
            <MagnifyingGlass size={14} weight="bold" />
          </button>
        ) : (
          <span style={{ fontSize: 12, color: '#5A6A6A' }}>{statusText}</span>
        )}

        <button
          type="button"
          onClick={onInfoClick}
          style={{
            minHeight: 36,
            background: '#F2F5F5',
            color: '#3D4A4A',
            border: 'none',
            borderRadius: 999,
            padding: '6px 12px',
            fontSize: 12,
            fontWeight: 600,
            fontFamily: 'var(--font-sans)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <Info size={15} weight="regular" />
          <span>info</span>
        </button>
      </div>
    </div>
  );
};
