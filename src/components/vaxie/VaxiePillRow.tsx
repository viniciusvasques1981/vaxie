import React from 'react';
import {
  CaretRight,
  CheckCircle,
  GlobeHemisphereWest,
  Info,
  MagnifyingGlass,
  Syringe,
  UserCircle,
} from '@phosphor-icons/react';

export interface VaxiePillRowProps {
  label: string;
  subtitle?: string;
  iconName?: 'syringe' | 'globe' | 'search' | 'info' | 'user';
  iconColor?: string;
  showChevron?: boolean;
  selected?: boolean;
  badgeCount?: number;
  disabled?: boolean;
  onClick?: () => void;
}

export const VaxiePillRow: React.FC<VaxiePillRowProps> = ({
  label,
  subtitle,
  iconName = 'syringe',
  iconColor = 'var(--vaxie-teal-500)',
  showChevron = true,
  selected = false,
  badgeCount,
  disabled = false,
  onClick,
}) => {
  const renderIcon = () => {
    switch (iconName) {
      case 'user':
        return <UserCircle size={20} weight={selected ? 'fill' : 'regular'} />;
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
        minHeight: subtitle ? 56 : 'var(--vaxie-touch-min)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        background: disabled
          ? 'rgba(255, 255, 255, 0.55)'
          : selected
            ? '#EFF9F8'
            : 'rgba(255, 255, 255, 0.94)',
        backdropFilter: 'blur(10px)',
        border: selected
          ? '1.5px solid var(--vaxie-teal-500)'
          : '1px solid rgba(255, 255, 255, 0.78)',
        borderRadius: subtitle ? 18 : 999,
        padding: subtitle ? '10px 16px' : '10px 16px',
        fontFamily: 'var(--font-sans)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.55 : 1,
        textAlign: 'left',
        boxShadow: disabled ? 'none' : '0 4px 14px rgba(20, 62, 61, 0.08)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        <span style={{ color: disabled ? '#8DA3A3' : iconColor, display: 'inline-flex', flexShrink: 0 }}>
          {renderIcon()}
        </span>
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: disabled ? '#6E8282' : '#243434',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {label}
          </div>
          {subtitle ? (
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 1 }}>{subtitle}</div>
          ) : null}
        </div>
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

        {selected ? (
          <CheckCircle size={20} weight="fill" color="var(--vaxie-teal-500)" />
        ) : showChevron && !disabled ? (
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
