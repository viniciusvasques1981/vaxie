import React, { useMemo, useRef, useState } from 'react';
import { CheckCircle, MapPin, WarningDiamond } from '@phosphor-icons/react';
import { Button, List, ListItem, Tag } from '../../ds';
import {
  PNI_TIMELINE_2026,
  calcAgeMonths,
  findActiveMilestoneId,
  type PniTimelineMilestone,
} from '../../data/pniTimeline';
import type { LifeStage, VaccineRecord } from '../../types/vaxie';
import { VaxieChoice } from './VaxieChoice';

export interface PniTimelineProps {
  birthDate: string;
  lifeStage: LifeStage;
  records: VaccineRecord[];
  onSelectVaccine: (vaccineName: string) => void;
}

type StageFilter = 'all' | LifeStage;

const STAGE_FILTERS: { id: StageFilter; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'child', label: 'Criança' },
  { id: 'adolescent', label: 'Adolescente' },
  { id: 'adult', label: 'Adulto' },
  { id: 'pregnant', label: 'Gestante' },
  { id: 'elderly', label: 'Idoso' },
];

export const PniTimeline: React.FC<PniTimelineProps> = ({ birthDate, lifeStage, records, onSelectVaccine }) => {
  const [filter, setFilter] = useState<StageFilter>('all');
  const nowRef = useRef<HTMLDivElement>(null);

  const age = useMemo(() => calcAgeMonths(birthDate), [birthDate]);
  const activeMilestoneId = useMemo(() => findActiveMilestoneId(age.totalMonths), [age.totalMonths]);

  const milestones = useMemo(
    () => (filter === 'all' ? PNI_TIMELINE_2026 : PNI_TIMELINE_2026.filter((m) => m.stage === filter)),
    [filter],
  );

  const hasTaken = (vName: string, pniCode?: string) => {
    const firstToken = vName.split(' ')[0].toLowerCase();
    return records.some((r) => (pniCode && r.pniCode === pniCode) || r.vaccineName.toLowerCase().includes(firstToken));
  };

  const scrollToNow = () => {
    const el = nowRef.current;
    if (el) window.scrollBy({ top: el.getBoundingClientRect().top - 96, behavior: 'smooth' });
  };

  const jumpToCurrentAge = () => {
    if (filter !== 'all') {
      setFilter('all');
      window.setTimeout(scrollToNow, 60);
      return;
    }
    scrollToNow();
  };

  const isCurrent = (m: PniTimelineMilestone) =>
    m.id === activeMilestoneId || (lifeStage === 'pregnant' && m.stage === 'pregnant');

  return (
    <div className="vx-stack">
      <div className="vx-container is-tint">
        <div className="vx-row" style={{ alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>
              <MapPin size={14} weight="fill" color="var(--vaxie-amber-600)" />
              <span>Você está aqui</span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.05, letterSpacing: '-0.02em', color: 'var(--ink)' }}>
              {age.label}
            </div>
          </div>
          <Button variant="secondary" onClick={jumpToCurrentAge}>
            Ir para minha idade
          </Button>
        </div>
      </div>

      <VaxieChoice<StageFilter> ariaLabel="Filtrar por fase" options={STAGE_FILTERS} value={filter} onChange={setFilter} />

      <div className="vx-timeline">
        {milestones.map((m) => {
          const current = isCurrent(m);
          const past = m.maxMonths >= 0 && m.maxMonths < age.totalMonths;
          return (
            <div
              key={m.id}
              ref={m.id === activeMilestoneId ? nowRef : undefined}
              className={`vx-timeline-item${current ? ' is-now' : ''}`}
            >
              <span className={`vx-timeline-dot${current ? ' is-now' : past ? ' is-done' : ''}`} aria-hidden="true" />
              <div className="vx-container">
                <div className="vx-row">
                  <h3 className="vx-heading is-grow">{m.ageLabel}</h3>
                  {current ? <Tag tone="ambition">Você está aqui</Tag> : <Tag tone="neutral">{m.stageLabel}</Tag>}
                </div>
                <List inset label={`Vacinas aos ${m.ageLabel}`}>
                  {m.vaccines.map((v, idx) => {
                    const taken = hasTaken(v.name, v.pniCode);
                    return (
                      <ListItem
                        key={`${m.id}-${v.name}-${idx}`}
                        title={`${v.name} · ${v.dose}`}
                        description={`${v.disease}${v.note ? ` (${v.note})` : ''}`}
                        trailing={
                          taken ? (
                            <CheckCircle size={22} weight="fill" color="var(--status-ok-fg)" aria-label="Em dia" />
                          ) : (
                            <WarningDiamond
                              size={22}
                              weight="fill"
                              color={current ? 'var(--status-watch-fg)' : 'var(--faded)'}
                              aria-label="Pendente"
                            />
                          )
                        }
                        onClick={() => onSelectVaccine(v.name)}
                      />
                    );
                  })}
                </List>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
