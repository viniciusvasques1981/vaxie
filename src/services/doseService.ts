import { DOSE_RULES } from '../data/doseRules';
import { resolveVaccineReference } from '../data/susSchedule';
import type { DoseOption } from '../components/vaxie';
import type { VaccineRecord } from '../types/vaxie';
import { addMonths, repeatMonthsFor } from './boosterService';

/** Dose sugerida pela regra da vacina e pelas doses que o perfil já tem dela; undefined quando não há regra. */
export function suggestDose(vaccineName: string, profileRecords: VaccineRecord[]): DoseOption | undefined {
  const ref = resolveVaccineReference(vaccineName);
  const rule = ref ? DOSE_RULES[ref.id] : undefined;
  if (!ref || !rule) return undefined;
  if (rule.kind === 'single') return 'single dose';
  const previous = profileRecords.filter((r) => resolveVaccineReference(r.vaccineName)?.id === ref.id).length;
  if (rule.kind === 'periodic') return previous === 0 ? 'dose 1' : 'booster dose';
  if (previous === 0) return 'dose 1';
  if (previous === 1) return 'dose 2';
  // O seletor só tem 1ª e 2ª dose: a 3ª de um esquema de 3 doses fica como a pessoa escolher.
  return previous >= rule.doses ? 'booster dose' : undefined;
}

/**
 * Data do próximo reforço: data da aplicação + intervalo (escolha da pessoa ou regra da vacina).
 * Sem data da aplicação, ou sem intervalo, não há reforço a calcular.
 */
export function suggestBoosterDate(
  vaccineName: string,
  appliedDate: string | undefined,
  repeatMonths: number | undefined,
): string | undefined {
  if (!appliedDate) return undefined;
  const months = repeatMonthsFor({ vaccineName, repeatMonths } as VaccineRecord);
  return months ? addMonths(appliedDate, months) : undefined;
}
