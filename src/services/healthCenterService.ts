import type { HealthCenterResult, PlaceKind, ShiftKey } from '../types/vaxie';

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

/* ------------------------------------------------------------------ */
/* Localidades (IBGE)                                                  */
/* ------------------------------------------------------------------ */

export interface Estado {
  sigla: string;
  nome: string;
}
export interface Municipio {
  /** Código IBGE de 7 dígitos. O CNES usa os 6 primeiros. */
  id: string;
  nome: string;
}

const IBGE = 'https://servicodados.ibge.gov.br/api/v1/localidades';
let estadosCache: Estado[] | null = null;
const municipiosCache = new Map<string, Municipio[]>();

export async function listEstados(): Promise<Estado[]> {
  if (estadosCache) return estadosCache;
  const res = await fetch(`${IBGE}/estados?orderBy=nome`);
  if (!res.ok) throw new Error('IBGE estados');
  const data = (await res.json()) as Array<{ sigla: string; nome: string }>;
  estadosCache = data.map((e) => ({ sigla: e.sigla, nome: e.nome }));
  return estadosCache;
}

export async function listMunicipios(uf: string): Promise<Municipio[]> {
  const hit = municipiosCache.get(uf);
  if (hit) return hit;
  const res = await fetch(`${IBGE}/estados/${encodeURIComponent(uf)}/municipios?orderBy=nome`);
  if (!res.ok) throw new Error('IBGE municípios');
  const data = (await res.json()) as Array<{ id: number; nome: string }>;
  const list = data.map((m) => ({ id: String(m.id), nome: m.nome }));
  municipiosCache.set(uf, list);
  return list;
}

export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/** Estado e município de um ponto (reverse geocoding), para abrir a busca no lugar do usuário. */
export async function placeFromCoords(
  lat: number,
  lng: number,
): Promise<{ uf: string; city: string } | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&zoom=10&addressdetails=1&lat=${lat}&lon=${lng}`,
    );
    if (!res.ok) return null;
    const j = (await res.json()) as { address?: Record<string, string> };
    const a = j.address ?? {};
    const city = a.city || a.town || a.municipality || a.village;
    const stateName = a.state;
    if (!city || !stateName) return null;
    const estados = await listEstados();
    const uf = estados.find((e) => normalizeText(e.nome) === normalizeText(stateName))?.sigla;
    return uf ? { uf, city } : null;
  } catch {
    return null;
  }
}

/** Centro aproximado do município, usado como referência de distância quando não há GPS. */
export async function geocodeCity(
  city: string,
  uf: string,
): Promise<{ lat: number; lng: number } | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&q=${encodeURIComponent(`${city}, ${uf}, Brasil`)}`,
    );
    if (!res.ok) return null;
    const geo = (await res.json()) as { lat: string; lon: string }[];
    return geo[0] ? { lat: parseFloat(geo[0].lat), lng: parseFloat(geo[0].lon) } : null;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* CNES (Dados Abertos do Ministério da Saúde)                         */
/* ------------------------------------------------------------------ */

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
  descricao_turno_atendimento?: string | null;
  estabelecimento_faz_atendimento_ambulatorial_sus?: string | null;
  codigo_motivo_desabilitacao_estabelecimento?: string | number | null;
}

const CNES_BASE = 'https://apidadosabertos.saude.gov.br/cnes/estabelecimentos';
const CNES_PAGE_SIZE = 100;
const CNES_MAX_PAGES = 8;
const CNES_CACHE_MS = 24 * 60 * 60 * 1000;

/**
 * Códigos de "tipo de unidade" do CNES (tabela de Tipo de Estabelecimento):
 * 2 Centro de Saúde/UBS, 1 Posto de Saúde, 73 Pronto Atendimento (UPA), 20 Pronto Socorro Geral,
 * 5 Hospital Geral, 7 Hospital Especializado, 43 Farmácia.
 */
export const KIND_CODES: Record<PlaceKind, number[]> = {
  ubs: [2, 1],
  upa: [73, 20],
  hospital: [5, 7],
  farmacia: [43],
};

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
    .replace(/\bUpa\b/g, 'UPA')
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

/** Lê os turnos do texto do CNES ("ATENDIMENTO NOS TURNOS DA MANHA, TARDE E NOITE"). */
export function parseShifts(description?: string | null): ShiftKey[] | undefined {
  if (!description) return undefined;
  const d = normalizeText(description);
  if (/\b24\s*h|sempre aberto|plantao|ininterrupt/.test(d)) return ['allday'];
  const out: ShiftKey[] = [];
  if (d.includes('manha')) out.push('morning');
  if (d.includes('tarde')) out.push('afternoon');
  if (d.includes('noite')) out.push('night');
  return out.length > 0 ? out : undefined;
}

export type OpenStatus = 'open' | 'closed' | 'unknown';

/**
 * Estimativa de "aberto agora" a partir dos turnos do CNES. O CNES não informa horários exatos
 * nem dias da semana: usa manhã 7h–12h, tarde 12h–18h e noite 18h–22h, em dias úteis.
 * Sem turno, ou fora de dias úteis (exceto 24 horas), o resultado é "unknown", nunca "closed".
 */
export function openStatus(shifts: ShiftKey[] | undefined, now: Date = new Date()): OpenStatus {
  if (!shifts || shifts.length === 0) return 'unknown';
  if (shifts.includes('allday')) return 'open';
  const day = now.getDay();
  if (day === 0 || day === 6) return 'unknown';
  const h = now.getHours() + now.getMinutes() / 60;
  const inShift =
    (shifts.includes('morning') && h >= 7 && h < 12) ||
    (shifts.includes('afternoon') && h >= 12 && h < 18) ||
    (shifts.includes('night') && h >= 18 && h < 22);
  return inShift ? 'open' : 'closed';
}

/** Todas as unidades de um código de tipo no município (paginado, com cache de 24h na sessão). */
async function fetchCnesMunicipio(ibge6: string, tipo: number): Promise<CnesEstabelecimento[]> {
  const key = `${ibge6}:${tipo}`;
  const cached = cnesCache.get(key);
  if (cached && Date.now() - cached.at < CNES_CACHE_MS) return cached.items;

  const all: CnesEstabelecimento[] = [];
  for (let page = 0; page < CNES_MAX_PAGES; page++) {
    const url = `${CNES_BASE}?codigo_tipo_unidade=${tipo}&codigo_municipio=${ibge6}&limit=${CNES_PAGE_SIZE}&offset=${all.length}`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) {
      if (page === 0) throw new Error(`CNES ${res.status}`);
      break;
    }
    const json = (await res.json()) as { estabelecimentos?: CnesEstabelecimento[] };
    const list = json.estabelecimentos ?? [];
    if (list.length === 0) break;
    // A API pode limitar o tamanho da página, então avança pelo que veio; para se nada novo aparecer.
    const known = new Set(all.map((e) => e.codigo_cnes));
    const fresh = list.filter((e) => !known.has(e.codigo_cnes));
    if (fresh.length === 0) break;
    all.push(...fresh);
  }
  cnesCache.set(key, { at: Date.now(), items: all });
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

function isNotSus(flag?: string | null): boolean {
  return !!flag && /^n[aã]o$/i.test(flag.trim());
}

/**
 * Unidades do CNES de um município, dos tipos pedidos, ordenadas pela distância até (refLat, refLng).
 * Lança erro se o CNES não responder, para a tela poder avisar.
 */
export async function fetchCnesPlaces(params: {
  ibge7: string;
  kinds: PlaceKind[];
  refLat: number;
  refLng: number;
}): Promise<HealthCenterResult[]> {
  const ibge6 = params.ibge7.slice(0, 6);
  const jobs = params.kinds.flatMap((kind) =>
    KIND_CODES[kind].map(async (code) => ({ kind, list: await fetchCnesMunicipio(ibge6, code) })),
  );
  const settled = await Promise.allSettled(jobs);
  const ok = settled.filter((r): r is PromiseFulfilledResult<{ kind: PlaceKind; list: CnesEstabelecimento[] }> => r.status === 'fulfilled');
  if (ok.length === 0) throw new Error('CNES indisponível');

  const out: HealthCenterResult[] = [];
  const seen = new Set<number | string>();
  for (const { value } of ok) {
    value.list.forEach((e, idx) => {
      const rawName = e.nome_fantasia || e.nome_razao_social;
      if (!rawName || e.codigo_motivo_desabilitacao_estabelecimento) return;
      if (isNotSus(e.estabelecimento_faz_atendimento_ambulatorial_sus)) return;
      const pLat = e.latitude_estabelecimento_decimo_grau;
      const pLng = e.longitude_estabelecimento_decimo_grau;
      if (!validCoord(pLat, pLng)) return;
      const uid = e.codigo_cnes ?? `${value.kind}-${idx}`;
      if (seen.has(uid)) return;
      seen.add(uid);
      const street = [e.endereco_estabelecimento, e.numero_estabelecimento].filter(Boolean).join(', ');
      const address = [street, e.bairro_estabelecimento].filter(Boolean).join(' - ');
      const name = titleCase(rawName);
      out.push({
        id: `cnes-${uid}`,
        name,
        address: address ? titleCase(address) : 'Unidade de saúde · CNES/SUS',
        distanceKm: haversineKm(params.refLat, params.refLng, pLat, pLng as number),
        phone: formatPhone(e.numero_telefone_estabelecimento),
        email: e.endereco_email_estabelecimento?.trim().toLowerCase() || undefined,
        lat: pLat,
        lng: pLng as number,
        source: 'sus',
        kind: value.kind,
        shifts: parseShifts(e.descricao_turno_atendimento),
        popular: value.kind === 'farmacia' && /farm[aá]cia\s+(popular|do\s+povo)/i.test(rawName),
      });
    });
  }
  return out.sort((a, b) => a.distanceKm - b.distanceKm);
}

/* ------------------------------------------------------------------ */
/* Alternativas quando o CNES não responde                             */
/* ------------------------------------------------------------------ */

/**
 * UBS próximas de um ponto em fontes abertas, usada só quando o CNES falha:
 * 1) OpenStreetMap Overpass; 2) Google Places (se VITE_GOOGLE_MAPS_API_KEY estiver configurada).
 * Devolve lista vazia se nada responder.
 */
export async function searchNearbyFallback(
  lat: number,
  lng: number,
  queryText: string,
): Promise<HealthCenterResult[]> {
  // OpenStreetMap Overpass API priorizando UBS / Postos de Saúde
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

  // Google Places API (opcional) priorizando UBS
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

  return [];
}
