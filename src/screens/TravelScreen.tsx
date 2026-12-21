import React, { useEffect, useState } from 'react';
import {
  ArrowSquareOut,
  CheckCircle,
  GlobeHemisphereWest,
  Info,
  MagnifyingGlass,
  Syringe,
  WarningDiamond,
  XCircle,
} from '@phosphor-icons/react';
import { Avatar, Button, EmptyState, List, ListItem, SectionHeader } from '../ds';
import { VaxieScene, VaxieSearchInput } from '../components/vaxie';
import { ROUTINE_BEFORE_TRAVEL, TRAVEL_SOURCE_LINKS, YF_LIST_SOURCE } from '../data/travelSources';
import { fetchAllCountries } from '../services/travelService';
import { useVaxie } from '../state/vaxieStore';
import type { CountryTravelRule, VaccineRecord } from '../types/vaxie';
import { formatDate, intlTag } from '../i18n/format';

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

const REGION_LABELS: Record<string, string> = {
  'North America': 'América do Norte',
  'Central America / Caribbean': 'América Central e Caribe',
  'South America': 'América do Sul',
  Europe: 'Europa',
  'Middle East': 'Oriente Médio',
  Africa: 'África',
  Asia: 'Ásia',
  Oceania: 'Oceania',
};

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

/** Data sem valor vai para o fim da ordenação (a mais recente primeiro). */
function dateMs(date?: string): number {
  const ms = date ? new Date(date).getTime() : NaN;
  return Number.isNaN(ms) ? -Infinity : ms;
}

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
    (a, b) => dateMs(b.appliedDate) - dateMs(a.appliedDate),
  )[0];
}

export type TravelVaccineStatus = 'compliant' | 'renewal' | 'missing';

type TravelStep = 'hero' | 'regions' | 'countries' | 'requirements';

const BACK_STEP: Record<Exclude<TravelStep, 'hero'>, TravelStep> = {
  regions: 'hero',
  countries: 'regions',
  requirements: 'countries',
};

const STATUS_VIEW: Record<
  TravelVaccineStatus,
  { tone: 'ok' | 'watch' | 'alert'; Icon: typeof CheckCircle; color: string; label: string }
> = {
  compliant: { tone: 'ok', Icon: CheckCircle, color: 'var(--status-ok-fg)', label: 'Em dia' },
  renewal: { tone: 'watch', Icon: WarningDiamond, color: 'var(--status-watch-fg)', label: 'Renovar' },
  missing: { tone: 'alert', Icon: XCircle, color: 'var(--status-alert-fg)', label: 'Não tomada' },
};

export const TravelScreen: React.FC<{
  onFindHealthCenter: () => void;
  onSelectVaccineInfo: (name: string) => void;
  /** Registra a ação de voltar no cabeçalho do app (null quando não há para onde voltar). */
  onBackChange: (back: (() => void) | null) => void;
}> = ({ onFindHealthCenter, onSelectVaccineInfo, onBackChange }) => {
  const { activeRecords, t, locale } = useVaxie();
  const countryName = (c: CountryTravelRule): string => {
    try {
      return new Intl.DisplayNames([intlTag(locale)], { type: 'region' }).of(c.iso2) ?? c.name;
    } catch {
      return c.name;
    }
  };
  const [step, setStep] = useState<TravelStep>('hero');
  const [countries, setCountries] = useState<CountryTravelRule[]>([]);
  const [search, setSearch] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('South America');
  const [selectedCountry, setSelectedCountry] = useState<CountryTravelRule | null>(null);

  useEffect(() => {
    fetchAllCountries().then(setCountries);
  }, []);

  useEffect(() => {
    onBackChange(step === 'hero' ? null : () => setStep(BACK_STEP[step]));
    return () => onBackChange(null);
  }, [step, onBackChange]);

  const getVaccineStatus = (
    name: string,
  ): { status: TravelVaccineStatus; note?: string } => {
    const rec = findMatchingRecord(name, activeRecords);
    if (!rec) {
      return { status: 'missing', note: t("Nunca tomada") };
    }

    const now = Date.now();
    const appliedMs = rec.appliedDate ? new Date(rec.appliedDate).getTime() : NaN;
    const lower = name.toLowerCase();
    const isYellowFever = lower.includes('yellow') || lower.includes('febre amarela');

    if (rec.expirationDate) {
      const expMs = new Date(rec.expirationDate).getTime();
      if (!Number.isNaN(expMs)) {
        if (expMs < now) {
          return { status: 'renewal', note: t("Vencida · Renovar") };
        }
        const daysLeft = (expMs - now) / (1000 * 60 * 60 * 24);
        if (daysLeft <= 30) {
          return { status: 'renewal', note: t("Vence em breve") };
        }
      }
    }

    const isFlu = lower.includes('influenza') || lower.includes('gripe');
    const isCovid = lower.includes('covid');
    const isTetanus = lower.includes('tetan') || lower.includes('dt');

    if (!Number.isNaN(appliedMs)) {
      const daysSinceApplied = (now - appliedMs) / (1000 * 60 * 60 * 24);
      if (isYellowFever && daysSinceApplied < 10) {
        return { status: 'renewal', note: t("Carência 10 dias") };
      }
      if ((isFlu || isCovid) && daysSinceApplied > 365) {
        return { status: 'renewal', note: t("Reforço anual") };
      }
      if (isTetanus && daysSinceApplied > 3650) {
        return { status: 'renewal', note: t("Reforço 10 anos") };
      }
    }

    return { status: 'compliant', note: t("OK · No prazo") };
  };

  const renderRequirements = (names: string[]) => (
    <List inset label={t("Vacinas exigidas")}>
      {names.map((name) => {
        const res = getVaccineStatus(name);
        const view = STATUS_VIEW[res.status];
        return (
          <ListItem
            key={name}
            icon={<Syringe size={20} />}
            tone={view.tone}
            title={t(name)}
            description={res.note ?? t(view.label)}
            trailing={<view.Icon size={22} weight="fill" color={view.color} aria-label={t(view.label)} />}
            onClick={() => onSelectVaccineInfo(name)}
          />
        );
      })}
    </List>
  );

  if (step === 'hero') {
    return (
      <div className="vx-page is-scene">
        <VaxieScene
          image={`${import.meta.env.BASE_URL}img/scene-travel-map.jpg`}
          alt={t("Mapa-múndi com um avião em rota")}
          focus="50% 60%"
          variant="tab"
        >
          <h2 className="vx-page-title">{t('makeSafeTrip')}</h2>
          <p className="vx-text">{t('makeSafeTripSub')}</p>
          <Button
            variant="primary"
            className="is-block"
            icon={<GlobeHemisphereWest size={20} />}
            iconPosition="start"
            onClick={() => setStep('regions')}
          >
            {t('letsGo')}
          </Button>
        </VaxieScene>
      </div>
    );
  }

  if (step === 'requirements' && selectedCountry) {
    return (
      <div className="vx-page">
        <div className="vx-container">
          <div className="vx-row">
            <Avatar name={countryName(selectedCountry)} initials={selectedCountry.iso2} src={selectedCountry.flagUrl} size="lg" />
            <h2 className="vx-title is-grow">{countryName(selectedCountry)}</h2>
          </div>
          <p className="vx-caption">
            <Info size={14} aria-hidden="true" />{' '}
            {selectedCountry.yellowFeverRisk
              ? t('O país consta na lista da OMS de risco de febre amarela. Pode haver exigência do CIVP e recomendação da vacina para áreas de risco.')
              : t('O país não consta na lista da OMS de risco de febre amarela usada pelo app. Isso não afasta exigências de entrada nem outros riscos.')}
          </p>
          <p className="vx-caption">{t('Fonte da lista de febre amarela: {source}. Confirme sempre nas fontes oficiais abaixo antes de viajar.', { source: t(YF_LIST_SOURCE.label) })} {t('Atualizado em {date} (revisado em {rev}).', { date: formatDate(YF_LIST_SOURCE.updatedAt, locale), rev: formatDate(YF_LIST_SOURCE.revisedAt, locale) })}</p>
        </div>

        {selectedCountry.yellowFeverRisk ? (
          <section className="vx-section">
            <SectionHeader title={t('Febre amarela (país em risco)')} />
            {renderRequirements(['Febre amarela'])}
          </section>
        ) : null}

        <section className="vx-section">
          <SectionHeader title={t('Rotina antes de qualquer viagem (CDC)')} />
          {renderRequirements(ROUTINE_BEFORE_TRAVEL)}
        </section>

        <section className="vx-section">
          <SectionHeader title={t('Consulte as fontes oficiais')} />
          <List inset label={t('Fontes oficiais')}>
            {TRAVEL_SOURCE_LINKS.map((link) => (
              <ListItem
                key={link.id}
                icon={<ArrowSquareOut size={20} />}
                title={t(link.title)}
                description={`${t(link.description)} ${link.updatedAt ? t('Atualizado em {date}', { date: formatDate(link.updatedAt, locale) }) : t('Consulta ao vivo, sem data fixa')}`}
                chevron
                onClick={() => window.open(link.url, '_blank', 'noopener,noreferrer')}
              />
            ))}
          </List>
        </section>

        <div className="vx-actions">
          <Button
            variant="primary"
            className="is-block"
            icon={<MagnifyingGlass size={18} />}
            iconPosition="start"
            onClick={onFindHealthCenter}
          >
            {t('findHealthCenter')}
          </Button>
        </div>
      </div>
    );
  }

  const searching = search.trim().length > 0;
  const showCountries = searching || step === 'countries';
  const filteredCountries = searching
    ? countries.filter((c) => {
        const q = search.trim().toLowerCase();
        return c.name.toLowerCase().includes(q) || countryName(c).toLowerCase().includes(q);
      })
    : countries.filter((c) => c.region === selectedRegion);

  return (
    <div className="vx-page">
      <VaxieSearchInput value={search} onChange={setSearch} placeholder={t('enterCountry')} />

      <section className="vx-section">
        <SectionHeader title={showCountries ? (searching ? t('Resultados') : t(REGION_LABELS[selectedRegion] ?? selectedRegion)) : t('selectRegion')} />

        {showCountries ? (
          filteredCountries.length > 0 ? (
            <List inset label={t("Países")}>
              {filteredCountries.slice(0, 30).map((c) => (
                <ListItem
                  key={c.iso2}
                  icon={<GlobeHemisphereWest size={20} />}
                  title={countryName(c)}
                  chevron
                  onClick={() => {
                    setSelectedCountry(c);
                    setStep('requirements');
                  }}
                />
              ))}
            </List>
          ) : (
            <EmptyState compact icon="magnifying-glass" title={t("Nenhum país encontrado")}>
              {t("Tente outro nome.")}
            </EmptyState>
          )
        ) : (
          <List inset label={t("Regiões")}>
            {REGIONS.map((reg) => {
              const count = countries.filter((c) => c.region === reg).length;
              return (
                <ListItem
                  key={reg}
                  icon={<GlobeHemisphereWest size={20} />}
                  title={t(REGION_LABELS[reg] ?? reg)}
                  meta={t(count === 1 ? '{n} país' : '{n} países', { n: count })}
                  disabled={count === 0}
                  chevron
                  onClick={() => {
                    setSelectedRegion(reg);
                    setStep('countries');
                  }}
                />
              );
            })}
          </List>
        )}
      </section>
    </div>
  );
};
