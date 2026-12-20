import type { CountryTravelRule } from '../types/vaxie';

interface RestCountryRaw {
  cca2: string;
  name: { common: string };
  region: string;
  subregion?: string;
  flags?: { png?: string; svg?: string };
}

/**
 * Regras oficiais baseadas em OMS (ITH / CIVP) e CDC Travelers' Health.
 * Países sem regra específica recebem o pacote padrão de rotina + recomendações regionais.
 */
const OMS_CDC_RULES: Record<
  string,
  { quarantineNote: string; mandatory: string[]; recommended: string[] }
> = {
  BR: {
    quarantineNote: 'Sem quarentena obrigatória; CIVP de Febre Amarela recomendado para áreas de risco.',
    mandatory: ['COVID-19 (recomendação sanitária)', 'Varicela'],
    recommended: ['Febre amarela', 'Tdap', 'Influenza', 'Hepatite A'],
  },
  CO: {
    quarantineNote: 'CIVP de Febre Amarela exigido para viajantes vindos de áreas endêmicas ou parques nacionais.',
    mandatory: ['Febre amarela (atenuada)'],
    recommended: ['Hepatite A', 'Tdap', 'Febre Tifoide', 'Influenza'],
  },
  BO: {
    quarantineNote: 'CIVP de Febre Amarela obrigatório para áreas tropicais e entrada por fronteira aérea/terrestre.',
    mandatory: ['Febre amarela (atenuada)'],
    recommended: ['Hepatite A', 'Hepatite B', 'Tdap', 'Febre Tifoide'],
  },
  AR: {
    quarantineNote: 'Sem quarentena obrigatória; vacinação de rotina atualizada recomendada.',
    mandatory: [],
    recommended: ['Febre amarela (Misiones/Corrientes)', 'Tríplice Viral (SCR)', 'Hepatite A', 'Influenza'],
  },
  CL: {
    quarantineNote: 'Sem quarentena obrigatória na imigração.',
    mandatory: [],
    recommended: ['Tríplice Viral (SCR)', 'Hepatite A', 'Tdap', 'Influenza'],
  },
  US: {
    quarantineNote: 'Sem quarentena; histórico vacinal de rotina recomendado pelo CDC.',
    mandatory: [],
    recommended: ['Tríplice Viral (SCR)', 'Tdap', 'Influenza', 'COVID-19'],
  },
  ES: {
    quarantineNote: 'Sem quarentena obrigatória no Espaço Schengen.',
    mandatory: [],
    recommended: ['Tríplice Viral (SCR)', 'Tdap', 'Hepatite B', 'Influenza'],
  },
  PT: {
    quarantineNote: 'Sem quarentena obrigatória; cartão vacinal atualizado recomendado.',
    mandatory: [],
    recommended: ['Tríplice Viral (SCR)', 'Tdap', 'Hepatite B', 'Influenza'],
  },
  TH: {
    quarantineNote: 'CIVP de Febre Amarela obrigatório para viajantes vindos de países com risco (inclui Brasil).',
    mandatory: ['Febre amarela (atenuada)'],
    recommended: ['Hepatite A', 'Febre Tifoide', 'Encefalite Japonesa', 'Tdap'],
  },
  ZA: {
    quarantineNote: 'CIVP de Febre Amarela obrigatório para viajantes procedentes de áreas com risco (inclui Brasil).',
    mandatory: ['Febre amarela (atenuada)'],
    recommended: ['Hepatite A', 'Febre Tifoide', 'Tdap', 'Influenza'],
  },
  AU: {
    quarantineNote: 'CIVP de Febre Amarela exigido se esteve em país com risco nos últimos 6 dias.',
    mandatory: ['Febre amarela (se procedente de área endêmica)'],
    recommended: ['Tríplice Viral (SCR)', 'Tdap', 'Hepatite A', 'Influenza'],
  },
};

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
  const name = countryNamePt(iso2, englishName);
  const custom = OMS_CDC_RULES[iso2];
  return {
    iso2,
    name,
    region,
    flagUrl,
    quarantineNote:
      custom?.quarantineNote ??
      'Verifique se há exigência de CIVP (Febre Amarela) caso tenha passado por área endêmica.',
    mandatory: custom?.mandatory ?? [],
    recommended: custom?.recommended ?? ['Tríplice Viral (SCR)', 'Tdap', 'Hepatite A', 'Influenza'],
    source: 'OMS / CDC',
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
