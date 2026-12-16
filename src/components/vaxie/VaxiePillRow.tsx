import React from 'react';
import { CaretRight, GlobeHemisphereWest, Info, MagnifyingGlass, Syringe } from '@phosphor-icons/react';

export interface VaxiePillRowProps {
  label: string;
  iconName?: 'syringe' | 'globe' | 'search' | 'info';
  iconColor?: string;
  showChevron?: boolean;
  onClick?: () => void;
}

export const VaxiePillRow: React.FC<VaxiePillRowProps> = ({
  label,
  iconName = 'syringe',
  iconColor = 'var(--vaxie-teal-500)',
  showChevron = true,
  onClick,
}) => {
  const renderIcon = () => {
    switch (iconName) {
      case 'globe':
        return <GlobeHemisphereWest size={18} weight="regular" />;
      case 'search':
        return <MagnifyingGlass size={18} weight="regular" />;
      case 'info':
        return <Info size={18} weight="regular" />;
      case 'syringe':
      default:
        return <Syringe size={18} weight="regular" />;
    }
  };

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
        <span style={{ color: iconColor, display: 'inline-flex' }}>{renderIcon()}</span>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#334141' }}>{label}</span>
      </div>

      {showChevron ? (
        <span
          className="vaxie-chevron"
          style={{
            width: 24,
            height: 24,
            borderRadius: '50%',
            background: '#F2F5F5',
            color: '#4A5555',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CaretRight size={14} weight="bold" />
        </span>
      ) : null}
    </button>
  );
};
