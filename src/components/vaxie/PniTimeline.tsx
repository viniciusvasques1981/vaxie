import React, { useMemo, useRef, useState } from 'react';
import { CheckCircle, MapPin, WarningDiamond } from '@phosphor-icons/react';
import {
  PNI_TIMELINE_2026,
  calcAgeMonths,
  findActiveMilestoneId,
  type PniTimelineMilestone,
} from '../../data/pniTimeline';
import type { LifeStage, VaccineRecord } from '../../types/vaxie';

export interface PniTimelineProps {
  birthDate: string;
  lifeStage: LifeStage;
  records: VaccineRecord[];
  onSelectVaccine: (vaccineName: string) => void;
}

type StageFilter = 'all' | LifeStage;

const STAGE_FILTERS: { id: StageFilter; label: string }[] = [
  { id: 'all', label: 'Linha completa' },
  { id: 'child', label: 'Criança' },
  { id: 'adolescent', label: 'Adolescente' },
  { id: 'adult', label: 'Adulto' },
  { id: 'pregnant', label: 'Gestante' },
  { id: 'elderly', label: 'Idoso' },
];

export const PniTimeline: React.FC<PniTimelineProps> = ({
  birthDate,
  lifeStage,
  records,
  onSelectVaccine,
}) => {
  const [filter, setFilter] = useState<StageFilter>('all');
  const youAreHereRef = useRef<HTMLDivElement>(null);

  const age = useMemo(() => calcAgeMonths(birthDate), [birthDate]);
  const activeMilestoneId = useMemo(
    () => findActiveMilestoneId(age.totalMonths),
    [age.totalMonths],
  );

  const visibleMilestones = useMemo(() => {
    if (filter === 'all') return PNI_TIMELINE_2026;
    return PNI_TIMELINE_2026.filter((m) => m.stage === filter);
  }, [filter]);

  const hasTakenVaccine = (vName: string, pniCode?: string) => {
    const firstToken = vName.split(' ')[0].toLowerCase();
    return records.some(
      (r) =>
        (pniCode && r.pniCode === pniCode) ||
        r.vaccineName.toLowerCase().includes(firstToken),
    );
  };

  const jumpToCurrentAge = () => {
    if (filter !== 'all') {
      setFilter('all');
      window.setTimeout(() => {
        const el = youAreHereRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        window.scrollBy({ top: rect.top - 96, behavior: 'smooth' });
      }, 60);
      return;
    }
    const el = youAreHereRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    window.scrollBy({ top: rect.top - 96, behavior: 'smooth' });
  };

  const isCurrentMilestone = (m: PniTimelineMilestone) =>
    m.id === activeMilestoneId || (lifeStage === 'pregnant' && m.stage === 'pregnant');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Resumo de idade + atalho Você está aqui */}
      <div
        className="vaxie-glass-teal-card"
        style={{
          borderRadius: 16,
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#FFFFFF' }}>
          <MapPin size={18} weight="fill" color="#FBB04C" />
          <div style={{ fontSize: 13 }}>
            <strong>Você está aqui:</strong> {age.label}
          </div>
        </div>
        <button
          type="button"
          className="vaxie-chip-hit"
          onClick={jumpToCurrentAge}
          style={{
            height: 30,
            padding: '0 12px',
            borderRadius: 999,
            border: '1px solid rgba(251, 176, 76, 0.55)',
            background: 'rgba(251, 176, 76, 0.18)',
            color: '#FFE6BF',
            fontFamily: 'var(--font-sans)',
            fontSize: 11,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Ir para minha fase
        </button>
      </div>

      {/* Filtros por ciclo de vida */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {STAGE_FILTERS.map((sf) => {
          const active = filter === sf.id;
          return (
            <button
              key={sf.id}
              type="button"
              aria-pressed={active}
              className="vaxie-chip-hit"
              onClick={() => setFilter(sf.id)}
              style={{
                height: 32,
                padding: '0 12px',
                borderRadius: 999,
                border: active
                  ? '1.5px solid #FFFFFF'
                  : '1px solid rgba(255, 255, 255, 0.28)',
                background: active ? '#FFFFFF' : 'rgba(255, 255, 255, 0.10)',
                color: active ? 'var(--vaxie-teal-700)' : '#FFFFFF',
                fontFamily: 'var(--font-sans)',
                fontSize: 12,
                fontWeight: active ? 700 : 500,
                cursor: 'pointer',
              }}
            >
              {sf.label}
            </button>
          );
        })}
      </div>

      {/* Eixo vertical da Linha do Tempo PNI 2026 */}
      <div
        style={{
          position: 'relative',
          paddingLeft: 24,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          marginTop: 4,
        }}
      >
        {/* Linha vertical contínua */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: 8,
            top: 12,
            bottom: 12,
            width: 2,
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(251,176,76,0.7) 50%, rgba(255,255,255,0.3) 100%)',
            borderRadius: 999,
          }}
        />

        {visibleMilestones.map((m) => {
          const current = isCurrentMilestone(m);
          const isPast = m.maxMonths >= 0 && m.maxMonths < age.totalMonths;

          return (
            <div
              key={m.id}
              ref={m.id === activeMilestoneId ? youAreHereRef : undefined}
              style={{ position: 'relative' }}
            >
              {/* Marcador circular na linha do tempo */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: current ? -23 : -21,
                  top: 14,
                  width: current ? 16 : 12,
                  height: current ? 16 : 12,
                  borderRadius: '50%',
                  background: current
                    ? '#FBB04C'
                    : isPast
                      ? '#DFF4F3'
                      : 'rgba(255,255,255,0.45)',
                  border: current
                    ? '3px solid #FFFFFF'
                    : '2px solid rgba(28, 128, 134, 0.85)',
                  boxShadow: current ? '0 0 0 5px rgba(251, 176, 76, 0.28)' : 'none',
                }}
              />

              {/* Card do marco etário */}
              <div
                className="vaxie-glass-teal-card"
                style={{
                  borderRadius: 18,
                  padding: '12px 14px',
                  border: current
                    ? '1.5px solid rgba(251, 176, 76, 0.85)'
                    : '1px solid rgba(255, 255, 255, 0.20)',
                  background: current
                    ? 'linear-gradient(145deg, rgba(251, 176, 76, 0.22) 0%, rgba(20, 74, 73, 0.55) 100%)'
                    : undefined,
                }}
              >
                {/* Badge "Você está aqui" */}
                {current ? (
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '3px 10px',
                      borderRadius: 999,
                      background: '#FBB04C',
                      color: '#1E2D2D',
                      fontSize: 11,
                      fontWeight: 800,
                      marginBottom: 8,
                    }}
                  >
                    <MapPin size={12} weight="fill" />
                    <span>
                      {m.stage === 'pregnant' && m.id !== activeMilestoneId
                        ? 'Fase atual · Gestante'
                        : `Você está aqui · ${age.label}`}
                    </span>
                  </div>
                ) : null}

                {/* Cabeçalho do marco */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: 8,
                    marginBottom: 8,
                  }}
                >
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#FFFFFF' }}>
                    {m.ageLabel}
                  </div>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: 'rgba(255, 255, 255, 0.82)',
                      background: 'rgba(255, 255, 255, 0.12)',
                      padding: '2px 8px',
                      borderRadius: 999,
                    }}
                  >
                    {m.stageLabel}
                  </span>
                </div>

                {/* Lista de vacinas do marco */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {m.vaccines.map((v, idx) => {
                    const taken = hasTakenVaccine(v.name, v.pniCode);
                    return (
                      <button
                        key={`${m.id}-${v.name}-${idx}`}
                        type="button"
                        onClick={() => onSelectVaccine(v.name)}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          border: 'none',
                          borderRadius: 12,
                          padding: '8px 10px',
                          background: 'rgba(255, 255, 255, 0.10)',
                          color: '#FFFFFF',
                          fontFamily: 'var(--font-sans)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>
                            {v.name}{' '}
                            <span style={{ fontWeight: 500, opacity: 0.85 }}>
                              · {v.dose}
                            </span>
                          </div>
                          <div style={{ fontSize: 11, opacity: 0.78 }}>
                            {v.disease}
                            {v.note ? ` (${v.note})` : ''}
                          </div>
                        </div>
                        {taken ? (
                          <CheckCircle size={18} weight="fill" color="#DFF4F3" />
                        ) : (
                          <WarningDiamond
                            size={18}
                            weight="fill"
                            color={current ? '#FBB04C' : 'rgba(255,255,255,0.45)'}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
