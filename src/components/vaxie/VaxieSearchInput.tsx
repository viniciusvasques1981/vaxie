import React from 'react';
import { SearchField } from '../../ds';

export interface VaxieSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  /** Enter no teclado dispara a busca. */
  onSubmit?: () => void;
}

/** Único padrão de busca do app: SearchField do DS (cápsula, lupa, limpar). */
export const VaxieSearchInput: React.FC<VaxieSearchInputProps> = ({
  value,
  onChange,
  placeholder,
  onSubmit,
}) => (
  <SearchField
    value={value}
    onChange={(v) => onChange(v)}
    placeholder={placeholder}
    clearable
    inputProps={{ 'aria-label': placeholder, enterKeyHint: 'search' }}
    onKeyDown={(e) => {
      if (e.key === 'Enter') onSubmit?.();
    }}
  />
);
