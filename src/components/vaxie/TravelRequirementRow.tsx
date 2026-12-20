import React from 'react';
import { CheckCircle, Syringe, WarningDiamond, XCircle } from '@phosphor-icons/react';

export type TravelVaccineStatus = 'compliant' | 'renewal' | 'missing';

export interface TravelRequirementRowProps {
  vaccineName: string;
  status: TravelVaccineStatus;
  statusNote?: string;
  onClick?: () => void;
}

export const TravelRequirementRow: React.FC<TravelRequirementRowProps> = ({
  vaccineName,
  status,
  statusNote,
  onClick,
}) => {
  const accentColor =
    status === 'compliant'
      ? 'var(--vaxie-teal-500)'
      : status === 'renewal'
        ? '#E08614'
        : 'var(--vaxie-coral-500)';

  const badgeText =
    statusNote ??
    (status === 'compliant' ? 'Em dia' : status === 'renewal' ? 'Renovar' : 'Não tomada');

  const badgeBg =
    status === 'compliant'
      ? 'rgba(59, 159, 157, 0.12)'
      : status === 'renewal'
        ? 'rgba(244, 158, 44, 0.16)'
        : 'rgba(194, 91, 91, 0.14)';

  return (
    <button
      type="button"
      className="vaxie-row-motion"
      onClick={onClick}
      style={{
        width: '100%',
        minHeight: 'var(--vaxie-touch-min)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        background: 'rgba(255, 255, 255, 0.94)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.7)',
        borderRadius: 999,
        padding: '10px 14px 10px 16px',
        fontFamily: 'var(--font-sans)',
        cursor: 'pointer',
        boxShadow: '0 4px 14px rgba(20, 62, 61, 0.08)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        <span style={{ color: accentColor, display: 'inline-flex', flexShrink: 0 }}>
          <Syringe size={18} weight="regular" />
        </span>
        <span
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: '#334141',
            textAlign: 'left',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {vaccineName}
        </span>
      </div>

      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: accentColor,
            background: badgeBg,
            padding: '3px 8px',
            borderRadius: 999,
          }}
        >
          {badgeText}
        </span>
        <span style={{ color: accentColor, display: 'inline-flex' }} aria-hidden="true">
          {status === 'compliant' ? (
            <CheckCircle size={22} weight="fill" />
          ) : status === 'renewal' ? (
            <WarningDiamond size={22} weight="fill" />
          ) : (
            <XCircle size={22} weight="fill" />
          )}
        </span>
      </div>
    </button>
  );
};
