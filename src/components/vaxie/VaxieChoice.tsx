import React from "react";
import { Chip } from "../../ds";

export interface VaxieChoiceOption<T extends string = string> {
  id: T;
  label: string;
}

export interface VaxieChoiceProps<T extends string = string> {
  options: VaxieChoiceOption<T>[];
  value: T | "";
  onChange: (id: T) => void;
  /** Rótulo visível acima do grupo; também é o nome acessível. */
  label?: string;
  ariaLabel?: string;
}

/**
 * Único padrão de escolha única (dose, perfil, fase de vida, tipo sanguíneo,
 * filtros e alternância de visão): chips do DS com alvo de toque de 44px.
 */
export function VaxieChoice<T extends string = string>({
  options,
  value,
  onChange,
  label,
  ariaLabel,
}: VaxieChoiceProps<T>) {
  const groupRef = React.useRef<HTMLDivElement>(null);
  const selectedIndex = options.findIndex((o) => o.id === value);
  // Roving tabindex: uma parada de Tab no grupo (a opção marcada, ou a primeira).
  const tabStop = selectedIndex >= 0 ? selectedIndex : 0;

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    const last = options.length - 1;
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown")
      next = index === last ? 0 : index + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp")
      next = index === 0 ? last : index - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    if (next < 0) return;
    e.preventDefault();
    onChange(options[next].id);
    groupRef.current
      ?.querySelectorAll<HTMLElement>('[role="radio"]')
      [next]?.focus();
  };

  return (
    <div className="vx-choice">
      {label ? <span className="vx-label">{label}</span> : null}
      <div
        ref={groupRef}
        className="vx-wrap"
        role="radiogroup"
        aria-label={label ?? ariaLabel}
      >
        {options.map((opt, index) => {
          const selected = opt.id === value;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={index === tabStop ? 0 : -1}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className="vx-choice-item"
              onClick={() => onChange(opt.id)}
            >
              <Chip selected={selected} label={opt.label} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
