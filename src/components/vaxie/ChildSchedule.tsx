import React, { useMemo } from 'react';
import { Callout, Checkbox } from '../../ds';
import { PNI_TIMELINE_2026, calcAgeMonths, type PniTimelineVaccine } from '../../data/pniTimeline';
import { addMonths } from '../../services/boosterService';
import type { DoseOption } from './VaxieDoseSelector';
import type { VaccineRecord } from '../../types/vaxie';
import { useVaxie } from '../../state/vaxieStore';

export interface ChildScheduleProps {
  profileId: string;
  birthDate: string;
  records: VaccineRecord[];
}

/** "1ª dose" → 'dose 1'; "Dose única" → 'single dose'; "Reforço" e doses além da 2ª → 'booster dose'. */
export function doseFromLabel(label: string): DoseOption {
  const l = label.toLowerCase();
  if (l.includes('única') || l.startsWith('1 dose')) return 'single dose';
  if (l.startsWith('1ª')) return 'dose 1';
  if (l.startsWith('2ª')) return 'dose 2';
  return 'booster dose';
}

const sameVaccine = (r: VaccineRecord, v: PniTimelineVaccine) =>
  v.pniCode ? r.pniCode === v.pniCode : r.vaccineName.toLowerCase().includes(v.name.split(' ')[0].toLowerCase());

/**
 * Esquema da infância (calendário PNI) a partir da data de nascimento. Marcar "tomei" cria o registro
 * com a data estimada pelo calendário, sinalizada como estimada; a pessoa pode ajustar depois.
 */
export const ChildSchedule: React.FC<ChildScheduleProps> = ({ profileId, birthDate, records }) => {
  const { t, addRecord, removeRecord } = useVaxie();
  const age = useMemo(() => calcAgeMonths(birthDate), [birthDate]);
  const milestones = PNI_TIMELINE_2026.filter(
    (m) => m.stage === 'child' && m.minMonths <= age.totalMonths && m.vaccines.some((v) => v.pniCode),
  );
  if (milestones.length === 0) return null;

  const find = (v: PniTimelineVaccine) =>
    records.find((r) => sameVaccine(r, v) && r.dose === doseFromLabel(v.dose));

  return (
    <section className="vx-section">
      <h2 className="vx-heading">{t("Esquema da infância")}</h2>
      <Callout tone="info" role="note">
        {t("As datas vêm do calendário (nascimento + idade da dose) e são estimadas. Marque o que foi tomado e ajuste a data pelo passaporte.")}
      </Callout>
      {age.years >= 15 ? (
        <Callout tone="alert" role="note">
          {t("Este é o calendário atual. Vacinas incluídas depois do seu nascimento podem não ter existido na sua época.")}
        </Callout>
      ) : null}
      {milestones.map((m) => {
        const est = addMonths(birthDate, m.minMonths);
        return (
          <div key={m.id} className="vx-container">
            <h3 className="vx-heading">{t(m.ageLabel)}</h3>
            <div role="group" aria-label={t('Vacinas aos {age}', { age: t(m.ageLabel) })} className="vx-schedule-list">
              {m.vaccines
                .filter((v) => v.pniCode)
                .map((v) => {
                  const rec = find(v);
                  const locked = !!rec && !rec.dateEstimated;
                  return (
                    <div key={`${m.id}-${v.name}`} className="vx-schedule-row">
                      <Checkbox
                        label={`${t(v.name)} · ${t(v.dose)}`}
                        checked={!!rec}
                        disabled={locked}
                        onChange={(e) => {
                          if (e.target.checked) {
                            addRecord({
                              profileId,
                              vaccineName: v.name,
                              diseaseProtection: v.disease,
                              pniCode: v.pniCode,
                              batchNumber: '',
                              appliedDate: est,
                              dateEstimated: true,
                              dose: doseFromLabel(v.dose),
                            });
                          } else if (rec) {
                            removeRecord(rec.id);
                          }
                        }}
                      />
                      <span className="vx-caption">
                        {locked ? t("Registrada por você") : `${t("Estimada")}: ${est.split('-').reverse().join('/')}`}
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        );
      })}
    </section>
  );
};
