import React from 'react';
import { VaxieChoice } from './VaxieChoice';
import { useVaxie } from '../../state/vaxieStore';

export type DoseOption = 'dose 1' | 'dose 2' | 'single dose' | 'booster dose';

/** O valor gravado continua em inglês (compatível com registros salvos); a tela mostra em português. */
export const DOSE_LABELS: Record<DoseOption, string> = {
  'dose 1': '1ª dose',
  'dose 2': '2ª dose',
  'single dose': 'Dose única',
  'booster dose': 'Reforço',
};

export function doseLabel(dose: string): string {
  return DOSE_LABELS[dose as DoseOption] ?? dose;
}

export interface VaxieDoseSelectorProps {
  value: DoseOption;
  onChange: (dose: DoseOption) => void;
  label?: string;
}

export const VaxieDoseSelector: React.FC<VaxieDoseSelectorProps> = ({ value, onChange, label }) => {
  const { t } = useVaxie();
  const options = (Object.keys(DOSE_LABELS) as DoseOption[]).map((id) => ({ id, label: t(DOSE_LABELS[id]) }));
  return <VaxieChoice<DoseOption> options={options} value={value} onChange={onChange} label={label ?? t('Dose')} />;
};
