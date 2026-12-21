import React, { useMemo, useState } from 'react';
import { Button, Callout, Checkbox } from '../../ds';
import { PNI_TIMELINE_2026, calcAgeMonths, type PniTimelineVaccine } from '../../data/pniTimeline';
import { addMonths } from '../../services/boosterService';
import type { DoseOption } from './VaxieDoseSelector';
import type { VaccineRecord } from '../../types/vaxie';
import { useVaxie } from '../../state/vaxieStore';

export interface ChildScheduleProps {
  profileId: string;
  birthDate: string;
  records: VaccineRecord[];
  /** Chamado depois de salvar ou dispensar; o esquema deixa de ser exibido. */
  onDone?: (saved: number) => void;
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
 * Esquema da infância (calendário PNI) a partir da data de nascimento. A pessoa marca o que foi tomado
 * e salva de uma vez; as datas são estimadas (nascimento + idade da dose) e sinalizadas como tal.
 * Depois de salvar ou dispensar, o esquema não aparece mais para o perfil.
 */
export const ChildSchedule: React.FC<ChildScheduleProps> = ({ profileId, birthDate, records, onDone }) => {
  const { t, addRecords, removeRecord, updateProfile } = useVaxie();
  const age = useMemo(() => calcAgeMonths(birthDate), [birthDate]);
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const milestones = PNI_TIMELINE_2026.filter(
    (m) => m.stage === 'child' && m.minMonths <= age.totalMonths && m.vaccines.some((v) => v.pniCode),
  );
  if (milestones.length === 0) return null;

  const find = (v: PniTimelineVaccine) =>
    records.find((r) => sameVaccine(r, v) && r.dose === doseFromLabel(v.dose));
  const keyOf = (mId: string, v: PniTimelineVaccine) => `${mId}|${v.name}|${v.dose}`;
  const pickedCount = Object.values(picked).filter(Boolean).length;

  const finish = (save: boolean) => {
    let saved = 0;
    if (save) {
      const recs = milestones.flatMap((m) =>
        m.vaccines
          .filter((v) => v.pniCode && picked[keyOf(m.id, v)] && !find(v))
          .map((v) => ({
            profileId,
            vaccineName: v.name,
            diseaseProtection: v.disease,
            pniCode: v.pniCode,
            batchNumber: '',
            appliedDate: addMonths(birthDate, m.minMonths),
            dateEstimated: true,
            dose: doseFromLabel(v.dose),
          })),
      );
      if (recs.length > 0) addRecords(recs);
      saved = recs.length;
    }
    updateProfile(profileId, { scheduleReviewed: true });
    onDone?.(saved);
  };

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
                  const key = keyOf(m.id, v);
                  const locked = !!rec && !rec.dateEstimated;
                  return (
                    <div key={key} className="vx-schedule-row">
                      <Checkbox
                        label={`${t(v.name)} · ${t(v.dose)}`}
                        checked={!!rec || !!picked[key]}
                        disabled={locked}
                        onChange={(e) => {
                          if (rec) {
                            if (!e.target.checked) removeRecord(rec.id);
                          } else {
                            setPicked((p) => ({ ...p, [key]: e.target.checked }));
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
      <div className="vx-stack">
        <Button variant="primary" className="is-block" onClick={() => finish(true)}>
          {pickedCount > 0 ? t("Salvar {n} vacinas", { n: pickedCount }) : t("Salvar")}
        </Button>
        <Button variant="ghost" className="is-block" onClick={() => finish(false)}>
          {t("Agora não, não mostrar mais")}
        </Button>
      </div>
    </section>
  );
};
