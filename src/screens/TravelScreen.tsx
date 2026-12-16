import React, { useEffect, useState } from 'react';
import { ArrowLeft, GlobeHemisphereWest, Info, MagnifyingGlass } from '@phosphor-icons/react';
import { TravelRequirementRow, VaxiePillRow } from '../components/vaxie';
import { fetchAllCountries } from '../services/travelService';
import { useVaxie } from '../state/vaxieStore';
import type { CountryTravelRule } from '../types/vaxie';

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

  useEffect(() => {
    fetchAllCountries().then(setCountries);
  }, []);

  const hasVaccine = (name: string) => {
    const token = name.toLowerCase().split(' ')[0];
    return activeRecords.some((r) => r.vaccineName.toLowerCase().includes(token));
  };

  if (step === 'hero') {
    return (
      <div
        style={{
          position: 'relative',
          minHeight: 'calc(100dvh - 120px)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '24px 22px 96px',
          color: '#FFFFFF',
          overflow: 'hidden',
        }}
      >
        <img
          src="/img/travel-world-map.png"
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
              'linear-gradient(180deg, rgba(28, 128, 134, 0.45) 0%, rgba(28, 128, 134, 0.1) 50%, rgba(19, 98, 102, 0.82) 100%)',
          }}
        />

        <div style={{ position: 'relative', zIndex: 2, marginTop: 12 }}>
          <h2
            style={{
              margin: 0,
              fontSize: 42,
              lineHeight: 1.02,
              fontWeight: 800,
              maxWidth: 260,
              textShadow: '0 4px 16px rgba(0,0,0,0.18)',
            }}
          >
            {t('makeSafeTrip')}
          </h2>
        </div>

        <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
          <p style={{ margin: 0, textAlign: 'center', fontSize: 15, fontWeight: 500, maxWidth: 280 }}>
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
      <div style={{ padding: '16px 18px 96px', display: 'flex', flexDirection: 'column', gap: 16, color: '#FFFFFF' }}>
        <button
          type="button"
          onClick={() => setStep('countries')}
          style={{
            background: 'none',
            border: 'none',
            color: '#FFFFFF',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            padding: 0,
          }}
        >
          <ArrowLeft size={18} />
          <span>{t('chooseDestination')}</span>
        </button>

        <div className="vaxie-glass-teal-card" style={{ borderRadius: 20, padding: 16, display: 'flex', alignItems: 'center', gap: 14 }}>
          {selectedCountry.flagUrl ? (
            <img
              src={selectedCountry.flagUrl}
              alt={selectedCountry.name}
              style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', border: '2px solid #FFFFFF' }}
            />
          ) : null}
          <div>
            <div style={{ fontSize: 20, fontWeight: 700 }}>{selectedCountry.name}</div>
            <div style={{ fontSize: 12, opacity: 0.92, display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
              <Info size={14} />
              <span>{selectedCountry.quarantineNote}</span>
            </div>
          </div>
        </div>

        {selectedCountry.mandatory.length > 0 ? (
          <>
            <h3 style={{ margin: '4px 0 0', fontSize: 18, fontWeight: 700 }}>{t('mandatory')}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {selectedCountry.mandatory.map((v) => (
                <TravelRequirementRow
                  key={v}
                  vaccineName={v}
                  status={hasVaccine(v) ? 'compliant' : 'missing'}
                  onClick={() => onSelectVaccineInfo(v)}
                />
              ))}
            </div>
          </>
        ) : null}

        <h3 style={{ margin: '4px 0 0', fontSize: 18, fontWeight: 700 }}>{t('recommended')}</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {selectedCountry.recommended.map((v) => (
            <TravelRequirementRow
              key={v}
              vaccineName={v}
              status={hasVaccine(v) ? 'compliant' : 'missing'}
              onClick={() => onSelectVaccineInfo(v)}
            />
          ))}
        </div>

        <VaxiePillRow
          label={t('findHealthCenter')}
          iconName="search"
          iconColor="#334141"
          onClick={onFindHealthCenter}
        />
      </div>
    );
  }

  const filteredCountries = search.trim()
    ? countries.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
    : countries.filter((c) => c.region === selectedRegion);

  return (
    <div style={{ padding: '16px 18px 96px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {step === 'countries' ? (
          <button
            type="button"
            onClick={() => setStep('regions')}
            style={{ background: 'none', border: 'none', color: 'var(--vaxie-teal-700)', cursor: 'pointer', padding: 4 }}
          >
            <ArrowLeft size={20} />
          </button>
        ) : null}
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: 'var(--vaxie-teal-700)' }}>
          {t('chooseDestination')}
        </h2>
      </div>

      <div style={{ position: 'relative' }}>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('enterCountry')}
          style={{
            width: '100%',
            height: 48,
            borderRadius: 999,
            border: '1px solid var(--field-border)',
            padding: '0 44px 0 18px',
            fontFamily: 'var(--font-sans)',
            fontSize: 14,
            outline: 'none',
            background: '#FFFFFF',
          }}
        />
        <MagnifyingGlass
          size={18}
          style={{ position: 'absolute', right: 16, top: 15, color: 'var(--vaxie-teal-600)' }}
        />
      </div>

      {search.trim() || step === 'countries' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {!search.trim() ? (
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--vaxie-teal-700)' }}>
              {selectedRegion} /
            </div>
          ) : null}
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
        <>
          <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--vaxie-teal-700)' }}>
            {t('selectRegion')}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {REGIONS.map((reg) => (
              <VaxiePillRow
                key={reg}
                label={reg}
                iconName="globe"
                onClick={() => {
                  setSelectedRegion(reg);
                  setStep('countries');
                }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
