import React from 'react';
import { CheckCircle, Syringe, WarningDiamond } from '@phosphor-icons/react';

export interface TravelRequirementRowProps {
  vaccineName: string;
  status: 'compliant' | 'missing';
  onClick?: () => void;
}

export const TravelRequirementRow: React.FC<TravelRequirementRowProps> = ({
  vaccineName,
  status,
  onClick,
}) => {
  const isOk = status === 'compliant';
  const accentColor = isOk ? 'var(--vaxie-teal-500)' : 'var(--vaxie-coral-500)';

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
        background: 'rgba(255, 255, 255, 0.92)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.7)',
        borderRadius: 999,
        padding: '10px 16px',
        fontFamily: 'var(--font-sans)',
        cursor: 'pointer',
        boxShadow: '0 4px 14px rgba(20, 62, 61, 0.08)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ color: accentColor, display: 'inline-flex' }}>
          <Syringe size={18} weight="regular" />
        </span>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#334141' }}>{vaccineName}</span>
      </div>

      <span style={{ color: accentColor, display: 'inline-flex' }}>
        {isOk ? (
          <CheckCircle size={22} weight="regular" />
        ) : (
          <WarningDiamond size={22} weight="regular" />
        )}
      </span>
    </button>
  );
};
