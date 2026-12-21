import React, { useMemo, useRef, useState } from 'react';
import { ArrowDown, CheckCircle, MapPin, WarningDiamond } from '@phosphor-icons/react';
import { IconButton, List, ListItem, Tag } from '../../ds';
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

type StageFilter = 'all' | 'current' | LifeStage;

const STAGE_FILTERS: { id: StageFilter; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'current', label: 'Sua idade atual' },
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

  const isCurrent = (m: PniTimelineMilestone) =>
    m.id === activeMilestoneId || (lifeStage === 'pregnant' && m.stage === 'pregnant');

  const milestones = PNI_TIMELINE_2026.filter((m) =>
    filter === 'all' ? true : filter === 'current' ? isCurrent(m) : m.stage === filter,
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

  return (
    <div className="vx-stack">
      <div className="vx-age">
        <span className="vx-age-pin" aria-hidden="true">
          <MapPin size={22} weight="fill" />
        </span>
        <div className="vx-age-body">
          <span className="vx-caption">Você está aqui</span>
          <p className="vx-age-value">{age.label}</p>
        </div>
        <IconButton
          variant="outline"
          label="Ir para minha idade"
          icon={<ArrowDown size={20} />}
          onClick={jumpToCurrentAge}
        />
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
                <div className="vx-row is-wrap">
                  <h3 className="vx-heading is-grow">{m.ageLabel}</h3>
                  {current ? <Tag tone="ambition">Você está aqui</Tag> : null}
                  <span className={`vx-stage is-${m.stage}`}>{m.stageLabel}</span>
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
