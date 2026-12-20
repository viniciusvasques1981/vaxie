import { Chip } from '../../ds';

export interface VaxieChoiceOption<T extends string = string> {
  id: T;
  label: string;
}

export interface VaxieChoiceProps<T extends string = string> {
  options: VaxieChoiceOption<T>[];
  value: T | '';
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
  return (
    <div className="vx-choice">
      {label ? <span className="vx-label">{label}</span> : null}
      <div className="vx-wrap" role="radiogroup" aria-label={label ?? ariaLabel}>
        {options.map((opt) => {
          const selected = opt.id === value;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={selected}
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
