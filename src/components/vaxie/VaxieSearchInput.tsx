import React from 'react';
import { MagnifyingGlass } from '@phosphor-icons/react';

export interface VaxieSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel?: string;
  onSubmit?: () => void;
}

/**
 * Campo de busca minimalista padronizado (pílula branca 48px, sem label externo).
 */
export const VaxieSearchInput: React.FC<VaxieSearchInputProps> = ({
  value,
  onChange,
  placeholder,
  ariaLabel,
  onSubmit,
}) => {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
      style={{
        position: 'relative',
        flex: 1,
        width: '100%',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <input
        type="search"
        value={value}
        aria-label={ariaLabel ?? placeholder}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: '100%',
          height: 48,
          borderRadius: 999,
          border: '1px solid #D4E7E6',
          padding: onSubmit ? '0 48px 0 18px' : '0 42px 0 18px',
          fontFamily: 'var(--font-sans)',
          fontSize: 14,
          outline: 'none',
          background: 'rgba(255, 255, 255, 0.96)',
          color: 'var(--ink)',
          boxShadow: '0 4px 14px rgba(20, 62, 61, 0.08)',
        }}
      />
      {onSubmit ? (
        <button
          type="submit"
          aria-label="Buscar"
          className="vaxie-btn-motion"
          style={{
            position: 'absolute',
            right: 5,
            width: 38,
            height: 38,
            borderRadius: '50%',
            border: 'none',
            background: 'var(--vaxie-teal-500)',
            color: '#FFFFFF',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <MagnifyingGlass size={18} weight="bold" />
        </button>
      ) : (
        <MagnifyingGlass
          size={18}
          aria-hidden="true"
          style={{
            position: 'absolute',
            right: 16,
            color: 'var(--vaxie-teal-600)',
            pointerEvents: 'none',
          }}
        />
      )}
    </form>
  );
};
