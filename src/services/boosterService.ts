import { BOOSTER_RULES } from '../data/boosterRules';
import { resolveVaccineReference } from '../data/susSchedule';
import type { VaccineRecord } from '../types/vaxie';

export interface Booster {
  /** Registro mais recente da vacina. */
  record: VaccineRecord;
  /** Intervalo em meses; null quando a vacina não se repete. */
  months: number | null;
  /** Próxima data (AAAA-MM-DD): validade informada ou última dose + intervalo. */
  nextDue: string;
  /** Datas previstas a partir da próxima (inclui a própria), para o calendário. */
  occurrences: string[];
}

const MAX_OCCURRENCES = 12;
const HORIZON_YEARS = 15;

export function addMonths(iso: string, months: number): string {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  const total = y * 12 + (m - 1) + months;
  const ny = Math.floor(total / 12);
  const nm = total % 12;
  const last = new Date(Date.UTC(ny, nm + 1, 0)).getUTCDate();
  return `${ny}-${String(nm + 1).padStart(2, '0')}-${String(Math.min(d, last)).padStart(2, '0')}`;
}

/** Intervalo de repetição do registro: escolha do usuário, senão a regra da vacina, senão nenhum. */
export function repeatMonthsFor(rec: VaccineRecord): number | null {
  if (rec.repeatMonths !== undefined) return rec.repeatMonths > 0 ? rec.repeatMonths : null;
  const ref = resolveVaccineReference(rec.vaccineName);
  return BOOSTER_RULES.find((r) => r.refId === ref?.id)?.months ?? null;
}

function groupKey(rec: VaccineRecord): string {
  return `${rec.profileId}|${resolveVaccineReference(rec.vaccineName)?.id ?? rec.vaccineName.trim().toLowerCase()}`;
}

function dateMs(iso?: string): number {
  const ms = iso ? new Date(iso).getTime() : NaN;
  return Number.isNaN(ms) ? -Infinity : ms;
}

/** Um reforço por vacina (a dose mais recente), ordenado da data mais próxima para a mais distante. */
export function computeBoosters(records: VaccineRecord[], now: Date = new Date()): Booster[] {
  const latest = new Map<string, VaccineRecord>();
  records.forEach((rec) => {
    const key = groupKey(rec);
    const cur = latest.get(key);
    if (!cur || dateMs(rec.appliedDate) > dateMs(cur.appliedDate)) latest.set(key, rec);
  });

  const today = now.toISOString().slice(0, 10);
  const limit = addMonths(today, HORIZON_YEARS * 12);
  const result: Booster[] = [];

  latest.forEach((record) => {
    const months = repeatMonths(record);
    const nextDue =
      record.expirationDate?.slice(0, 10) ??
      (months && record.appliedDate ? addMonths(record.appliedDate, months) : undefined);
    if (!nextDue) return;

    const occurrences = [nextDue];
    if (months) {
      let d = nextDue;
      while (occurrences.length < MAX_OCCURRENCES) {
        d = addMonths(d, months);
        if (d > limit) break;
        occurrences.push(d);
      }
    }
    result.push({ record, months, nextDue, occurrences });
  });

  return result.sort((a, b) => a.nextDue.localeCompare(b.nextDue));
}

function repeatMonths(rec: VaccineRecord): number | null {
  return repeatMonthsFor(rec);
}

/** Registros com a validade substituída pela próxima data de reforço (para alertas e cartões). */
export function dueRecords(records: VaccineRecord[], now: Date = new Date()): VaccineRecord[] {
  return computeBoosters(records, now).map((b) => ({ ...b.record, expirationDate: b.nextDue }));
}

export function repeatLabelKey(months: number): { key: string; vars?: Record<string, number> } {
  if (months === 12) return { key: 'Repete todo ano' };
  if (months % 12 === 0) return { key: 'Repete a cada {n} anos', vars: { n: months / 12 } };
  return { key: 'Repete a cada {n} meses', vars: { n: months } };
}
