import React from 'react';
import { Compass, EnvelopeSimple, Hospital, MapPin, Phone } from '@phosphor-icons/react';

export interface HealthCenterCardProps {
  name: string;
  address: string;
  distanceLabel: string;
  source?: 'sus' | 'google' | 'osm';
  onMapClick?: () => void;
  onEmailClick?: () => void;
  onPhoneClick?: () => void;
}

export const HealthCenterCard: React.FC<HealthCenterCardProps> = ({
  name,
  address,
  distanceLabel,
  source,
  onMapClick,
  onEmailClick,
  onPhoneClick,
}) => {
  return (
    <div
      style={{
        background: '#FFFFFF',
        borderRadius: 18,
        padding: '14px 16px',
        fontFamily: 'var(--font-sans)',
        boxShadow: '0 2px 10px rgba(32, 85, 84, 0.05)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          paddingBottom: 10,
          borderBottom: '1px solid #EEF4F4',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <span style={{ color: 'var(--vaxie-teal-500)', display: 'inline-flex', flexShrink: 0 }}>
            <Hospital size={20} weight="regular" />
          </span>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--vaxie-teal-500)' }}>{name}</span>
        </div>
        {source === 'sus' ? (
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: 999,
              background: 'var(--vaxie-teal-50)',
              color: 'var(--vaxie-teal-700)',
              flexShrink: 0,
            }}
          >
            UBS · SUS
          </span>
        ) : null}
      </div>

      <button
        type="button"
        onClick={onMapClick}
        style={{
          width: '100%',
          background: 'none',
          border: 'none',
          borderBottom: '1px solid #EEF4F4',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '10px 0',
          color: '#5A6A6A',
          fontSize: 13,
          fontFamily: 'var(--font-sans)',
          textAlign: 'left',
          cursor: onMapClick ? 'pointer' : 'default',
        }}
      >
        <MapPin size={18} weight="regular" style={{ flexShrink: 0, color: 'var(--vaxie-teal-500)' }} />
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
          {address}
        </span>
        {onMapClick ? (
          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--vaxie-teal-600)', flexShrink: 0 }}>
            Mapa
          </span>
        ) : null}
      </button>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#5A6A6A', fontSize: 13 }}>
          <Compass size={16} weight="regular" />
          <span>{distanceLabel}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {onEmailClick ? (
            <button
              type="button"
              aria-label={`Enviar e-mail para ${name}`}
              onClick={onEmailClick}
              style={{
                width: 'var(--vaxie-touch-min)',
                height: 'var(--vaxie-touch-min)',
                background: 'none',
                border: 'none',
                color: 'var(--vaxie-teal-500)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <EnvelopeSimple size={20} weight="regular" />
            </button>
          ) : null}
          {onPhoneClick ? (
            <button
              type="button"
              aria-label={`Ligar para ${name}`}
              onClick={onPhoneClick}
              style={{
                width: 'var(--vaxie-touch-min)',
                height: 'var(--vaxie-touch-min)',
                background: 'none',
                border: 'none',
                color: 'var(--vaxie-teal-500)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Phone size={20} weight="regular" />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
};
