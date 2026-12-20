import React from 'react';
import { CaretRight, GlobeHemisphereWest, Info, MagnifyingGlass, Syringe } from '@phosphor-icons/react';

export interface VaxiePillRowProps {
  label: string;
  iconName?: 'syringe' | 'globe' | 'search' | 'info';
  iconColor?: string;
  showChevron?: boolean;
  badgeCount?: number;
  disabled?: boolean;
  onClick?: () => void;
}

export const VaxiePillRow: React.FC<VaxiePillRowProps> = ({
  label,
  iconName = 'syringe',
  iconColor = 'var(--vaxie-teal-500)',
  showChevron = true,
  badgeCount,
  disabled = false,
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
      disabled={disabled}
      className={disabled ? undefined : 'vaxie-row-motion'}
      onClick={disabled ? undefined : onClick}
      style={{
        width: '100%',
        minHeight: 'var(--vaxie-touch-min)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        background: disabled ? 'rgba(255, 255, 255, 0.55)' : 'rgba(255, 255, 255, 0.92)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.7)',
        borderRadius: 999,
        padding: '10px 16px',
        fontFamily: 'var(--font-sans)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.55 : 1,
        boxShadow: disabled ? 'none' : '0 4px 14px rgba(20, 62, 61, 0.08)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        <span style={{ color: disabled ? '#8DA3A3' : iconColor, display: 'inline-flex', flexShrink: 0 }}>
          {renderIcon()}
        </span>
        <span
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: disabled ? '#6E8282' : '#334141',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        {typeof badgeCount === 'number' ? (
          <span
            style={{
              minWidth: 26,
              height: 22,
              padding: '0 8px',
              borderRadius: 999,
              background: badgeCount > 0 ? 'var(--vaxie-teal-50)' : '#E8EEEE',
              color: badgeCount > 0 ? 'var(--vaxie-teal-700)' : '#7D8E8E',
              fontSize: 12,
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {badgeCount}
          </span>
        ) : null}

        {showChevron && !disabled ? (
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
      </div>
    </button>
  );
};
