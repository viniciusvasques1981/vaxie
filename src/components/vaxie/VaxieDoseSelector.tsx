import React from 'react';

export type DoseOption = 'dose 1' | 'dose 2' | 'single dose' | 'booster dose';

export interface VaxieDoseSelectorProps {
  value: DoseOption;
  onChange: (dose: DoseOption) => void;
  label?: string;
}

const DOSE_OPTIONS: DoseOption[] = ['dose 1', 'dose 2', 'single dose', 'booster dose'];

export const VaxieDoseSelector: React.FC<VaxieDoseSelectorProps> = ({
  value,
  onChange,
  label = 'Dose number',
}) => {
  return (
    <div style={{ fontFamily: 'var(--font-sans)' }}>
      {label ? (
        <div
          style={{
            fontSize: 13,
            fontWeight: 500,
            color: 'var(--vaxie-teal-700)',
            marginBottom: 8,
          }}
        >
          {label}
        </div>
      ) : null}
      <div
        role="radiogroup"
        aria-label={label}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 10,
        }}
      >
        {DOSE_OPTIONS.map((opt) => {
          const selected = opt === value;
          return (
            <button
              key={opt}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(opt)}
              style={{
                minHeight: 'var(--vaxie-touch-min)',
                borderRadius: 999,
                border: selected ? '2px solid var(--vaxie-teal-500)' : '1px solid var(--field-border)',
                background: selected ? 'var(--vaxie-teal-500)' : '#FFFFFF',
                color: selected ? '#FFFFFF' : '#334141',
                fontFamily: 'var(--font-sans)',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 120ms ease',
              }}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
};
