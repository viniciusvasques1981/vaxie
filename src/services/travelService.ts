import type { CountryTravelRule } from '../types/vaxie';
import { YF_RISK_ISO2 } from '../data/travelSources';

interface RestCountryRaw {
  cca2: string;
  name: { common: string };
  region: string;
  subregion?: string;
  flags?: { png?: string; svg?: string };
}

const PT_COUNTRY_NAMES = new Intl.DisplayNames(['pt-BR'], { type: 'region' });

const FALLBACK_COUNTRIES: CountryTravelRule[] = [
  'BR:Brazil:South America',
  'AR:Argentina:South America',
  'BO:Bolivia:South America',
  'CL:Chile:South America',
  'CO:Colombia:South America',
  'EC:Ecuador:South America',
  'PY:Paraguay:South America',
  'PE:Peru:South America',
  'UY:Uruguay:South America',
  'US:United States:North America',
  'CA:Canada:North America',
  'MX:Mexico:North America',
  'PT:Portugal:Europe',
  'ES:Spain:Europe',
  'FR:France:Europe',
  'ZA:South Africa:Africa',
  'TH:Thailand:Asia',
  'JP:Japan:Asia',
  'AU:Australia:Oceania',
].map((row) => {
  const [iso2, name, region] = row.split(':');
  return buildRule(iso2, name, region);
});

function countryNamePt(iso2: string, fallback: string): string {
  try {
    return PT_COUNTRY_NAMES.of(iso2) ?? fallback;
  } catch {
    return fallback;
  }
}

function buildRule(iso2: string, englishName: string, region: string, flagUrl?: string): CountryTravelRule {
  return {
    iso2,
    name: countryNamePt(iso2, englishName),
    region,
    flagUrl,
    yellowFeverRisk: YF_RISK_ISO2.has(iso2),
  };
}

function normalizeRegion(region: string, subregion?: string): string {
  if (subregion === 'South America') return 'South America';
  if (subregion === 'North America') return 'North America';
  if (subregion === 'Central America' || subregion === 'Caribbean') return 'Central America / Caribbean';
  if (subregion === 'Western Asia') return 'Middle East';
  return region || 'Other';
}

export async function fetchAllCountries(): Promise<CountryTravelRule[]> {
  try {
    const res = await fetch(
      'https://restcountries.com/v3.1/all?fields=cca2,name,region,subregion,flags',
    );
    if (!res.ok) throw new Error('REST Countries error');
    const data = (await res.json()) as RestCountryRaw[];
    return data
      .map((c) =>
        buildRule(c.cca2, c.name.common, normalizeRegion(c.region, c.subregion), c.flags?.svg ?? c.flags?.png),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch {
    return FALLBACK_COUNTRIES;
  }
}
