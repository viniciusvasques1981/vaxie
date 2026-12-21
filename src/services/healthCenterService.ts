import type { HealthCenterResult } from '../types/vaxie';

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}

function isUbsName(name: string): boolean {
  return /\b(ubs|unidade b[aá]sica|centro de sa[uú]de|posto de sa[uú]de|esf|psf|cms)\b/i.test(
    name,
  );
}

/** Fallback local exclusivamente com UBS oficiais do SUS (CNES) */
const FALLBACK_SUS_UBS: HealthCenterResult[] = [
  {
    id: 'cnes-ubs-goiania',
    name: 'UBS / Centro de Saúde Goiânia',
    address: 'R. Pomba, 677 - Goiânia, Belo Horizonte - MG',
    distanceKm: 0.6,
    phone: '(31) 3277-5400',
    email: 'csgoiania@pbh.gov.br',
    lat: -19.8654,
    lng: -43.8842,
    source: 'sus',
  },
  {
    id: 'cnes-ubs-carlos-chagas',
    name: 'UBS / Centro de Saúde Carlos Chagas',
    address: 'Av. Francisco Sales, 1715 - Santa Efigênia, Belo Horizonte - MG',
    distanceKm: 2.1,
    phone: '(31) 3277-5312',
    email: 'cscarloschagas@pbh.gov.br',
    lat: -19.9278,
    lng: -43.9228,
    source: 'sus',
  },
  {
    id: 'cnes-ubs-padre-tarcisio',
    name: 'UBS / Centro de Saúde Padre Tarcísio',
    address: 'R. São Paulo, 2500 - Lourdes, Belo Horizonte - MG',
    distanceKm: 3.2,
    phone: '(31) 3277-4980',
    lat: -19.9331,
    lng: -43.9412,
    source: 'sus',
  },
  {
    id: 'cnes-ubs-vera-cruz',
    name: 'UBS / Centro de Saúde Vera Cruz',
    address: 'Pça. São Vicente, 120 - Vera Cruz, Belo Horizonte - MG',
    distanceKm: 3.8,
    phone: '(31) 3277-5710',
    lat: -19.9144,
    lng: -43.9025,
    source: 'sus',
  },
];

/** Campos da API de Dados Abertos do CNES (/cnes/estabelecimentos) usados aqui. */
interface CnesEstabelecimento {
  codigo_cnes?: number;
  nome_fantasia?: string | null;
  nome_razao_social?: string | null;
  endereco_estabelecimento?: string | null;
  numero_estabelecimento?: string | null;
  bairro_estabelecimento?: string | null;
  numero_telefone_estabelecimento?: string | null;
  endereco_email_estabelecimento?: string | null;
  latitude_estabelecimento_decimo_grau?: number | null;
  longitude_estabelecimento_decimo_grau?: number | null;
  estabelecimento_faz_atendimento_ambulatorial_sus?: string | null;
  codigo_motivo_desabilitacao_estabelecimento?: string | number | null;
}

const CNES_BASE = 'https://apidadosabertos.saude.gov.br/cnes/estabelecimentos';
/** codigo_tipo_unidade=2: Centro de Saúde / Unidade Básica de Saúde. */
const CNES_TIPO_UBS = 2;
const CNES_PAGE_SIZE = 100;
const CNES_MAX_PAGES = 8;
const CNES_CACHE_MS = 24 * 60 * 60 * 1000;

const cnesCache = new Map<string, { at: number; items: CnesEstabelecimento[] }>();

/** O CNES grava tudo em maiúsculas e sem acento: devolve "Centro de Saude Lindeia". */
function titleCase(text: string): string {
  const small = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);
  return text
    .toLowerCase()
    .split(/\s+/)
    .map((w, i) => (i > 0 && small.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ')
    .replace(/\bUbs\b/g, 'UBS')
    .replace(/\bPsf\b/g, 'PSF');
}

/** "(31)32775825" -> "(31) 3277-5825". Mantém o original se não reconhecer o formato. */
function formatPhone(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  if (digits.length === 11) return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  return raw.trim() || undefined;
}

function normalizeCity(name: string): string {
  return name
    .split(',')[0]
    .split(' - ')[0]
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-');
}

/** Código IBGE de 6 dígitos (o CNES usa 6) a partir do nome do município. */
async function resolveIbgeMunicipio6(cityName: string): Promise<string | null> {
  const slug = normalizeCity(cityName);
  if (!slug || slug.length < 2) return null;
  try {
    const res = await fetch(
      `https://servicodados.ibge.gov.br/api/v1/localidades/municipios/${encodeURIComponent(slug)}`,
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { id?: number } | Array<{ id?: number }>;
    const first = Array.isArray(data) ? data[0] : data;
    return first?.id ? String(first.id).slice(0, 6) : null;
  } catch {
    return null;
  }
}

/** Todas as UBS do município (paginado, com cache de 24h na sessão). */
async function fetchCnesMunicipio(ibge6: string): Promise<CnesEstabelecimento[]> {
  const cached = cnesCache.get(ibge6);
  if (cached && Date.now() - cached.at < CNES_CACHE_MS) return cached.items;

  const all: CnesEstabelecimento[] = [];
  for (let page = 0; page < CNES_MAX_PAGES; page++) {
    const url = `${CNES_BASE}?codigo_tipo_unidade=${CNES_TIPO_UBS}&codigo_municipio=${ibge6}&limit=${CNES_PAGE_SIZE}&offset=${all.length}`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) break;
    const json = (await res.json()) as { estabelecimentos?: CnesEstabelecimento[] };
    const list = json.estabelecimentos ?? [];
    if (list.length === 0) break;
    // A API pode limitar o tamanho da página, então avança pelo que veio; para se nada novo aparecer.
    const known = new Set(all.map((e) => e.codigo_cnes));
    const fresh = list.filter((e) => !known.has(e.codigo_cnes));
    if (fresh.length === 0) break;
    all.push(...fresh);
  }
  if (all.length > 0) cnesCache.set(ibge6, { at: Date.now(), items: all });
  return all;
}

function validCoord(lat?: number | null, lng?: number | null): lat is number {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    // O Brasil fica entre ~5°N e ~34°S, ~74°W e ~34°W; zeros e trocas de sinal são erro de cadastro.
    lat < 6 &&
    lat > -34 &&
    lng < -33 &&
    lng > -74
  );
}

async function fetchSusCnesUbs(
  cityName: string,
  refLat: number,
  refLng: number,
): Promise<HealthCenterResult[]> {
  const ibge6 = await resolveIbgeMunicipio6(cityName || 'Belo Horizonte');
  if (!ibge6) return [];

  try {
    const list = await fetchCnesMunicipio(ibge6);
    return list
      .filter((e) => (e.nome_fantasia || e.nome_razao_social) && !e.codigo_motivo_desabilitacao_estabelecimento)
      .filter((e) => validCoord(e.latitude_estabelecimento_decimo_grau, e.longitude_estabelecimento_decimo_grau))
      .map((e, idx) => {
        const pLat = e.latitude_estabelecimento_decimo_grau as number;
        const pLng = e.longitude_estabelecimento_decimo_grau as number;
        const street = [e.endereco_estabelecimento, e.numero_estabelecimento]
          .filter(Boolean)
          .join(', ');
        const address = [street, e.bairro_estabelecimento].filter(Boolean).join(' - ');
        return {
          id: `cnes-${e.codigo_cnes ?? idx}`,
          name: titleCase(e.nome_fantasia || e.nome_razao_social || 'UBS (SUS)'),
          address: address ? titleCase(address) : 'Unidade Básica de Saúde · CNES/SUS',
          distanceKm: haversineKm(refLat, refLng, pLat, pLng),
          phone: formatPhone(e.numero_telefone_estabelecimento),
          email: e.endereco_email_estabelecimento?.trim().toLowerCase() || undefined,
          lat: pLat,
          lng: pLng,
          source: 'sus' as const,
        };
      })
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 15);
  } catch {
    return [];
  }
}

/** Município de um ponto (reverse geocoding), para buscar por GPS no município certo. */
async function cityFromCoords(lat: number, lng: number): Promise<string | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&zoom=10&addressdetails=1&lat=${lat}&lon=${lng}`,
    );
    if (!res.ok) return null;
    const j = (await res.json()) as { address?: Record<string, string> };
    const a = j.address ?? {};
    return a.city || a.town || a.municipality || a.village || null;
  } catch {
    return null;
  }
}

/**
 * Busca Unidades Básicas de Saúde (UBS) priorizando a base oficial do SUS:
 * 1) Dados Abertos CNES / Ministério da Saúde (codigo_tipo_unidade=2 — UBS);
 * 2) OpenStreetMap Overpass API priorizando UBS / Centros de Saúde;
 * 3) Google Places API (se VITE_GOOGLE_MAPS_API_KEY estiver configurada);
 * 4) Fallback offline com UBS reais do SUS.
 */
export async function searchHealthCenters(params: {
  lat?: number;
  lng?: number;
  cityQuery?: string;
}): Promise<HealthCenterResult[]> {
  let lat = params.lat ?? -19.9167;
  let lng = params.lng ?? -43.9345;
  const queryText = params.cityQuery?.trim() || 'Belo Horizonte, MG';

  // Geocodifica cidade/bairro via Nominatim (com o município) para distância e para o CNES
  let cityName: string | null = null;
  if (params.lat !== undefined && params.lng !== undefined && !params.cityQuery?.trim()) {
    cityName = await cityFromCoords(lat, lng);
  } else if (queryText.length > 2) {
    try {
      const geoRes = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&addressdetails=1&countrycodes=br&q=${encodeURIComponent(queryText)}`,
      );
      if (geoRes.ok) {
        const geo = (await geoRes.json()) as { lat: string; lon: string; address?: Record<string, string> }[];
        if (geo[0]) {
          lat = parseFloat(geo[0].lat);
          lng = parseFloat(geo[0].lon);
          const a = geo[0].address ?? {};
          cityName = a.city || a.town || a.municipality || a.village || null;
        }
      }
    } catch {
      // mantém coordenadas atuais
    }
  }

  // 1) Lista oficial de UBS do próprio SUS (CNES / Dados Abertos), ordenada pela distância real
  const susResults = await fetchSusCnesUbs(cityName ?? queryText, lat, lng);
  if (susResults.length === 0 && cityName) {
    // O nome do OSM pode divergir do IBGE: tenta o texto digitado
    const retry = await fetchSusCnesUbs(queryText, lat, lng);
    if (retry.length > 0) return retry;
  }
  if (susResults.length > 0) {
    return susResults;
  }

  // 2) OpenStreetMap Overpass API priorizando UBS / Postos de Saúde
  try {
    const query = `[out:json][timeout:10];(node["amenity"~"clinic|doctors|hospital"]["name"~"UBS|Unidade Básica|Centro de Saúde|Posto de Saúde|ESF|CMS",i](around:6000,${lat},${lng});way["amenity"~"clinic|doctors|hospital"]["name"~"UBS|Unidade Básica|Centro de Saúde|Posto de Saúde|ESF|CMS",i](around:6000,${lat},${lng});node["amenity"="clinic"](around:5000,${lat},${lng}););out center 15;`;
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: query,
    });
    if (res.ok) {
      const json = (await res.json()) as {
        elements?: Array<{
          id: number;
          lat?: number;
          lon?: number;
          center?: { lat: number; lon: number };
          tags?: Record<string, string>;
        }>;
      };
      const seen = new Set<string>();
      const items = (json.elements ?? [])
        .filter((el) => {
          const n = el.tags?.name;
          if (!n || seen.has(n)) return false;
          seen.add(n);
          return true;
        })
        .map((el) => {
          const pLat = el.lat ?? el.center?.lat ?? lat;
          const pLng = el.lon ?? el.center?.lon ?? lng;
          const t = el.tags ?? {};
          const street = [t['addr:street'], t['addr:housenumber'], t['addr:city']]
            .filter(Boolean)
            .join(', ');
          const ubsMatch = isUbsName(t.name);
          return {
            id: String(el.id),
            name: t.name,
            address: street || 'Localização via OpenStreetMap',
            distanceKm: haversineKm(lat, lng, pLat, pLng),
            phone: t.phone || t['contact:phone'],
            email: t.email || t['contact:email'],
            lat: pLat,
            lng: pLng,
            source: ubsMatch ? ('sus' as const) : ('osm' as const),
          };
        })
        .sort((a, b) => {
          if (a.source === 'sus' && b.source !== 'sus') return -1;
          if (b.source === 'sus' && a.source !== 'sus') return 1;
          return a.distanceKm - b.distanceKm;
        })
        .slice(0, 12);
      if (items.length > 0) return items;
    }
  } catch {
    // continua para Google Places ou fallback
  }

  // 3) Google Places API (opcional) priorizando UBS
  const googleKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  if (googleKey) {
    try {
      const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': googleKey,
          'X-Goog-FieldMask':
            'places.id,places.displayName,places.formattedAddress,places.location,places.nationalPhoneNumber',
        },
        body: JSON.stringify({
          textQuery: `Unidade Básica de Saúde UBS posto de saúde SUS ${queryText}`,
          locationBias: {
            circle: { center: { latitude: lat, longitude: lng }, radius: 8000 },
          },
          maxResultCount: 10,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          places?: Array<{
            id: string;
            displayName?: { text: string };
            formattedAddress?: string;
            nationalPhoneNumber?: string;
            location?: { latitude: number; longitude: number };
          }>;
        };
        if (data.places?.length) {
          return data.places
            .map((p) => {
              const pLat = p.location?.latitude ?? lat;
              const pLng = p.location?.longitude ?? lng;
              const name = p.displayName?.text ?? 'Unidade de Saúde';
              return {
                id: p.id,
                name,
                address: p.formattedAddress ?? 'Endereço não informado',
                distanceKm: haversineKm(lat, lng, pLat, pLng),
                phone: p.nationalPhoneNumber,
                lat: pLat,
                lng: pLng,
                source: isUbsName(name) ? ('sus' as const) : ('google' as const),
              };
            })
            .sort((a, b) => {
              if (a.source === 'sus' && b.source !== 'sus') return -1;
              if (b.source === 'sus' && a.source !== 'sus') return 1;
              return a.distanceKm - b.distanceKm;
            });
        }
      }
    } catch {
      // cai para fallback UBS SUS
    }
  }

  return FALLBACK_SUS_UBS;
}
