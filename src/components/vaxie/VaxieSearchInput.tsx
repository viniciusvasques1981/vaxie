import React, { useEffect, useRef } from "react";
import { SearchField } from "../../ds";

export interface VaxieSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  /** Nome acessível do campo; por padrão, o próprio placeholder. */
  ariaLabel?: string;
  /** Enter no teclado dispara a busca. */
  onSubmit?: () => void;
}

/**
 * Único padrão de busca do app: SearchField do DS (cápsula, lupa, limpar).
 * O SearchField do DS descarta `inputProps` quando não há sugestões, então o
 * nome acessível (WCAG 4.1.2) é aplicado no input depois da montagem.
 */
export const VaxieSearchInput: React.FC<VaxieSearchInputProps> = ({
  value,
  onChange,
  placeholder,
  ariaLabel,
  onSubmit,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const name = ariaLabel ?? placeholder;

  useEffect(() => {
    const input = wrapRef.current?.querySelector<HTMLInputElement>("input");
    if (!input) return;
    input.setAttribute("aria-label", name);
    input.enterKeyHint = "search";
  }, [name]);

  return (
    <div ref={wrapRef}>
      <SearchField
        value={value}
        onChange={(v) => onChange(v)}
        placeholder={placeholder}
        clearable
        onKeyDown={(e) => {
          if (e.key === "Enter") onSubmit?.();
        }}
      />
    </div>
  );
};
