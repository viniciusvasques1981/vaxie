import React, { useEffect, useState } from 'react';
import { ArrowLeft, GlobeHemisphereWest, Info, MagnifyingGlass } from '@phosphor-icons/react';
import {
  TravelRequirementRow,
  VaxiePillRow,
  type TravelVaccineStatus,
} from '../components/vaxie';
import { fetchAllCountries } from '../services/travelService';
import { useParallax } from '../hooks/useParallax';
import { useVaxie } from '../state/vaxieStore';
import type { CountryTravelRule, VaccineRecord } from '../types/vaxie';

const REGIONS = [
  'North America',
  'Central America / Caribbean',
  'South America',
  'Europe',
  'Middle East',
  'Africa',
  'Asia',
  'Oceania',
];

const VACCINE_SYNONYMS: [string, string[]][] = [
  ['yellow fever', ['febre amarela', 'yellow fever', 'amarilla']],
  ['hepatitis', ['hepatite', 'hepatitis', 'penta']],
  ['tetanus', ['tétano', 'tetano', 'dt', 'dtpa', 'dupla', 'penta', 'tetanus']],
  ['measles', ['sarampo', 'tríplice', 'triplice', 'scr', 'mmr', 'measles']],
  ['polio', ['poliomielite', 'polio', 'vip']],
  ['meningococcal', ['meningocócica', 'meningococica', 'meningo', 'acwy']],
  ['influenza', ['influenza', 'gripe']],
  ['covid', ['covid', 'sars-cov-2']],
];

function findMatchingRecord(requiredName: string, records: VaccineRecord[]): VaccineRecord | undefined {
  const lower = requiredName.toLowerCase();
  const firstToken = lower.split(' ')[0];
  const synonymGroup = VACCINE_SYNONYMS.find(([key, list]) =>
    lower.includes(key) || list.some((s) => lower.includes(s)),
  );
  const tokens = synonymGroup ? synonymGroup[1] : [firstToken];

  const matches = records.filter((r) => {
    const rName = `${r.vaccineName} ${r.diseaseProtection}`.toLowerCase();
    return tokens.some((tok) => rName.includes(tok));
  });

  if (matches.length === 0) return undefined;
  return [...matches].sort(
    (a, b) => new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime(),
  )[0];
}

export const TravelScreen: React.FC<{
  onFindHealthCenter: () => void;
  onSelectVaccineInfo: (name: string) => void;
}> = ({ onFindHealthCenter, onSelectVaccineInfo }) => {
  const { activeRecords, t } = useVaxie();
  const [step, setStep] = useState<'hero' | 'regions' | 'countries' | 'requirements'>('hero');
  const [countries, setCountries] = useState<CountryTravelRule[]>([]);
  const [search, setSearch] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('South America');
  const [selectedCountry, setSelectedCountry] = useState<CountryTravelRule | null>(null);
  const travelHeroImgRef = useParallax<HTMLImageElement>({
    maxX: 10,
    maxY: 14,
    baseScale: 1.07,
    trigger: step,
  });

  useEffect(() => {
    fetchAllCountries().then(setCountries);
  }, []);

  const getVaccineStatus = (
    name: string,
  ): { status: TravelVaccineStatus; note?: string } => {
    const rec = findMatchingRecord(name, activeRecords);
    if (!rec) {
      return { status: 'missing', note: 'Nunca tomada' };
    }

    const now = Date.now();
    const appliedMs = new Date(rec.appliedDate).getTime();
    const lower = name.toLowerCase();
    const isYellowFever = lower.includes('yellow') || lower.includes('febre amarela');

    if (rec.expirationDate) {
      const expMs = new Date(rec.expirationDate).getTime();
      if (!Number.isNaN(expMs)) {
        if (expMs < now) {
          return { status: 'renewal', note: 'Vencida · Renovar' };
        }
        const daysLeft = (expMs - now) / (1000 * 60 * 60 * 24);
        if (daysLeft <= 30) {
          return { status: 'renewal', note: 'Vence em breve' };
        }
      }
    }

    const isFlu = lower.includes('influenza') || lower.includes('gripe');
    const isCovid = lower.includes('covid');
    const isTetanus = lower.includes('tetan') || lower.includes('dt');

    if (!Number.isNaN(appliedMs)) {
      const daysSinceApplied = (now - appliedMs) / (1000 * 60 * 60 * 24);
      if (isYellowFever && daysSinceApplied < 10) {
        return { status: 'renewal', note: 'Carência 10 dias' };
      }
      if ((isFlu || isCovid) && daysSinceApplied > 365) {
        return { status: 'renewal', note: 'Reforço anual' };
      }
      if (isTetanus && daysSinceApplied > 3650) {
        return { status: 'renewal', note: 'Reforço 10 anos' };
      }
    }

    return { status: 'compliant', note: 'OK · No prazo' };
  };

  if (step === 'hero') {
    return (
      <div
        style={{
          position: 'relative',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '20px var(--vaxie-gutter) calc(var(--vaxie-tabbar-height) + var(--vaxie-safe-bottom) + 20px)',
          color: '#FFFFFF',
          overflow: 'hidden',
        }}
      >
        <img
          ref={travelHeroImgRef}
          className="vaxie-hero-parallax"
          src={`${import.meta.env.BASE_URL}img/travel-world-map.jpg`}
          alt="World Map"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.9,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(28, 128, 134, 0.45) 0%, rgba(28, 128, 134, 0.1) 50%, rgba(19, 98, 102, 0.85) 100%)',
          }}
        />

        {/* Leitura no topo */}
        <div className="vaxie-hero-reveal" style={{ position: 'relative', zIndex: 2, marginTop: 8 }}>
          <h2
            style={{
              margin: 0,
              fontSize: 38,
              lineHeight: 1.02,
              fontWeight: 800,
              maxWidth: 250,
              textShadow: '0 4px 16px rgba(0,0,0,0.18)',
            }}
          >
            {t('makeSafeTrip')}
          </h2>
        </div>

        {/* Interação na base (Thumb Zone) */}
        <div className="vaxie-hero-cta" style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
          <p style={{ margin: 0, textAlign: 'center', fontSize: 14, fontWeight: 500, maxWidth: 270 }}>
            {t('makeSafeTripSub')}
          </p>
          <button
            type="button"
            className="vaxie-btn-motion vaxie-btn-amber-glow"
            onClick={() => setStep('regions')}
            style={{
              width: '100%',
              minHeight: 48,
              borderRadius: 999,
              border: 'none',
              fontFamily: 'var(--font-sans)',
              fontSize: 15,
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              cursor: 'pointer',
            }}
          >
            <GlobeHemisphereWest size={20} weight="fill" />
            <span>{t('letsGo')}</span>
          </button>
        </div>
      </div>
    );
  }

  if (step === 'requirements' && selectedCountry) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%', color: '#FFFFFF' }}>
        {/* ZONA DE LEITURA (TOPO/CENTRO) */}
        <div style={{ padding: '14px var(--vaxie-gutter) 16px', display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
          <div className="vaxie-glass-teal-card" style={{ borderRadius: 20, padding: 16, display: 'flex', alignItems: 'center', gap: 14 }}>
            {selectedCountry.flagUrl ? (
              <img
                src={selectedCountry.flagUrl}
                alt={selectedCountry.name}
                style={{ width: 50, height: 50, borderRadius: '50%', objectFit: 'cover', border: '2px solid #FFFFFF', flexShrink: 0 }}
              />
            ) : null}
            <div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{selectedCountry.name}</div>
              <div style={{ fontSize: 12, opacity: 0.92, display: 'flex', alignItems: 'flex-start', gap: 6, marginTop: 4 }}>
                <Info size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{selectedCountry.quarantineNote}</span>
              </div>
            </div>
          </div>

          {selectedCountry.mandatory.length > 0 ? (
            <>
              <h3 style={{ margin: '2px 0 0', fontSize: 17, fontWeight: 700 }}>{t('mandatory')}</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {selectedCountry.mandatory.map((v) => {
                  const res = getVaccineStatus(v);
                  return (
                    <TravelRequirementRow
                      key={v}
                      vaccineName={v}
                      status={res.status}
                      statusNote={res.note}
                      onClick={() => onSelectVaccineInfo(v)}
                    />
                  );
                })}
              </div>
            </>
          ) : null}

          {selectedCountry.recommended.length > 0 ? (
            <>
              <h3 style={{ margin: '2px 0 0', fontSize: 17, fontWeight: 700 }}>{t('recommended')}</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {selectedCountry.recommended.map((v) => {
                  const res = getVaccineStatus(v);
                  return (
                    <TravelRequirementRow
                      key={v}
                      vaccineName={v}
                      status={res.status}
                      statusNote={res.note}
                      onClick={() => onSelectVaccineInfo(v)}
                    />
                  );
                })}
              </div>
            </>
          ) : null}
        </div>

        {/* ZONA DO POLEGAR (BASE): Voltar + Buscar Posto */}
        <div className="vaxie-thumb-dock" style={{ marginBottom: 'calc(var(--vaxie-tabbar-height) + var(--vaxie-safe-bottom))' }}>
          <button
            type="button"
            className="vaxie-btn-motion"
            onClick={() => setStep('countries')}
            style={{
              minHeight: 46,
              padding: '0 16px',
              borderRadius: 999,
              border: '1px solid rgba(255,255,255,0.45)',
              background: 'rgba(255,255,255,0.18)',
              backdropFilter: 'blur(10px)',
              color: '#FFFFFF',
              fontFamily: 'var(--font-sans)',
              fontSize: 13,
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <ArrowLeft size={16} weight="bold" />
            <span>Voltar</span>
          </button>

          <button
            type="button"
            className="vaxie-btn-motion vaxie-btn-amber-glow"
            onClick={onFindHealthCenter}
            style={{
              flex: 1,
              minHeight: 48,
              borderRadius: 999,
              border: 'none',
              fontFamily: 'var(--font-sans)',
              fontSize: 14,
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              cursor: 'pointer',
            }}
          >
            <MagnifyingGlass size={18} weight="bold" />
            <span>{t('findHealthCenter')}</span>
          </button>
        </div>
      </div>
    );
  }

  const filteredCountries = search.trim()
    ? countries.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
    : countries.filter((c) => c.region === selectedRegion);

  return (
    <div className="vaxie-bg-mint-mesh" style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      {/* ZONA DE LEITURA (TOPO/CENTRO): Título + Lista */}
      <div style={{ padding: '16px var(--vaxie-gutter) 16px', display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: 'var(--vaxie-teal-700)' }}>
          {search.trim() || step === 'countries' ? selectedRegion : t('selectRegion')}
        </h2>

        {search.trim() || step === 'countries' ? (
          filteredCountries.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filteredCountries.slice(0, 30).map((c) => (
                <VaxiePillRow
                  key={c.iso2}
                  label={c.name}
                  iconName="globe"
                  onClick={() => {
                    setSelectedCountry(c);
                    setStep('requirements');
                  }}
                />
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 14, color: 'var(--muted)', padding: '12px 4px' }}>
              Nenhum país encontrado para essa busca.
            </div>
          )
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {REGIONS.map((reg) => {
              const count = countries.filter((c) => c.region === reg).length;
              return (
                <VaxiePillRow
                  key={reg}
                  label={reg}
                  iconName="globe"
                  badgeCount={count}
                  disabled={count === 0}
                  onClick={() => {
                    setSelectedRegion(reg);
                    setStep('countries');
                  }}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* ZONA DO POLEGAR (BASE): Voltar + Busca de País perto dos dedos */}
      <div className="vaxie-thumb-dock vaxie-thumb-dock-mint" style={{ marginBottom: 'calc(var(--vaxie-tabbar-height) + var(--vaxie-safe-bottom))' }}>
        <button
          type="button"
          className="vaxie-btn-motion"
          onClick={() => setStep(step === 'countries' ? 'regions' : 'hero')}
          style={{
            minHeight: 46,
            padding: '0 14px',
            borderRadius: 999,
            border: '1px solid var(--line)',
            background: '#FFFFFF',
            color: 'var(--vaxie-teal-700)',
            fontFamily: 'var(--font-sans)',
            fontSize: 13,
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            cursor: 'pointer',
            flexShrink: 0,
            boxShadow: '0 4px 12px rgba(20,62,61,0.08)',
          }}
        >
          <ArrowLeft size={16} weight="bold" />
          <span>Voltar</span>
        </button>

        <div style={{ position: 'relative', flex: 1 }}>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('enterCountry')}
            style={{
              width: '100%',
              height: 48,
              borderRadius: 999,
              border: '1px solid rgba(255,255,255,0.75)',
              padding: '0 42px 0 16px',
              fontFamily: 'var(--font-sans)',
              fontSize: 14,
              outline: 'none',
              background: 'rgba(255,255,255,0.95)',
              color: 'var(--ink)',
            }}
          />
          <MagnifyingGlass
            size={18}
            style={{ position: 'absolute', right: 14, top: 15, color: 'var(--vaxie-teal-600)' }}
          />
        </div>
      </div>
    </div>
  );
};
