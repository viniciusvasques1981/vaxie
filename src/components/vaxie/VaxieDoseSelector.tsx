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
            fontSize: 12,
            fontWeight: 600,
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
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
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
              className="vaxie-chip-hit"
              onClick={() => onChange(opt)}
              style={{
                height: 34,
                padding: '0 14px',
                borderRadius: 999,
                border: selected
                  ? '1.5px solid var(--vaxie-teal-500)'
                  : '1px solid #D4E7E6',
                background: selected ? 'var(--vaxie-teal-50)' : '#F5FAFA',
                color: selected ? 'var(--vaxie-teal-700)' : '#4A5F5F',
                fontFamily: 'var(--font-sans)',
                fontSize: 12,
                fontWeight: selected ? 600 : 500,
                cursor: 'pointer',
                transition:
                  'background-color 140ms ease, border-color 140ms ease, color 140ms ease, transform 140ms var(--vaxie-ease-spring)',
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
