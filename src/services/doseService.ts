import { FIRST_AVAILABLE_BR, type Availability } from '../data/availability';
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
 * Intervalo até a 2ª dose, nas séries em que a bula ou o Ministério da Saúde fixam um.
 * Qdenga (Takeda): 2 doses com 3 meses de intervalo (Anvisa, RE 661/2023).
 */
const SERIES_INTERVAL_MONTHS: Record<string, number> = { 'ref-dng': 3 };

/**
 * Data do próximo reforço: data da aplicação + intervalo (escolha da pessoa ou regra da vacina).
 * Sem data da aplicação, ou sem intervalo, não há reforço a calcular.
 */
export function suggestBoosterDate(
  vaccineName: string,
  appliedDate: string | undefined,
  repeatMonths: number | undefined,
  dose?: DoseOption,
): string | undefined {
  if (!appliedDate) return undefined;
  const refId = resolveVaccineReference(vaccineName)?.id;
  const gap = refId && dose === 'dose 1' && repeatMonths === undefined ? SERIES_INTERVAL_MONTHS[refId] : undefined;
  if (gap) return addMonths(appliedDate, gap);
  const months = repeatMonthsFor({ vaccineName, repeatMonths } as VaccineRecord);
  return months ? addMonths(appliedDate, months) : undefined;
}

/** Vacinas já existentes no nascimento primeiro; nenhuma sai da lista (a pessoa pode ter tomado no exterior). */
export function orderByAvailability<T extends { id: string }>(catalog: T[], birthDate: string | undefined, brazil: boolean): T[] {
  if (!brazil || !birthDate) return catalog;
  const late = (r: T) => {
    const info = FIRST_AVAILABLE_BR[r.id];
    return info && info.from > birthDate ? 1 : 0;
  };
  return [...catalog].sort((a, b) => late(a) - late(b));
}

/** Aviso quando a data informada é anterior à primeira data em que a vacina pôde ser aplicada no Brasil. */
export function availabilityWarning(vaccineName: string, appliedDate: string | undefined): Availability | undefined {
  if (!appliedDate) return undefined;
  const ref = resolveVaccineReference(vaccineName);
  const info = ref ? FIRST_AVAILABLE_BR[ref.id] : undefined;
  return info && appliedDate < info.from ? info : undefined;
}
