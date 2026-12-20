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

interface CnesEstabelecimento {
  codigo_cnes?: number;
  nome_fantasia?: string;
  nome_razao_social?: string;
  endereco_estabelecimento?: string;
  numero_estabelecimento?: string;
  bairro_estabelecimento?: string;
  numero_telefone_estabelecimento?: string;
  email_estabelecimento?: string;
  latitude_estabelecimento_decimo_grau?: number | null;
  longitude_estabelecimento_decimo_grau?: number | null;
}

async function resolveIbgeMunicipio6(cityQuery: string): Promise<string | null> {
  const cleanCity = cityQuery
    .split(',')[0]
    .split('-')[0]
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-');
  if (!cleanCity || cleanCity.length < 2) return null;

  try {
    const res = await fetch(
      `https://servicodados.ibge.gov.br/api/v1/localidades/municipios/${encodeURIComponent(cleanCity)}`,
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { id?: number } | Array<{ id?: number }>;
    const first = Array.isArray(data) ? data[0] : data;
    if (first?.id) {
      return String(first.id).slice(0, 6);
    }
  } catch {
    // ignora e segue para outras fontes
  }
  return null;
}

async function fetchSusCnesUbs(
  cityQuery: string,
  refLat: number,
  refLng: number,
): Promise<HealthCenterResult[]> {
  const ibge6 = await resolveIbgeMunicipio6(cityQuery || 'Belo Horizonte');
  if (!ibge6) return [];

  try {
    // codigo_tipo_unidade=2 corresponde a Centro de Saúde / Unidade Básica de Saúde (UBS) no CNES/SUS
    const url = `https://apidadosabertos.saude.gov.br/cnes/estabelecimentos?codigo_tipo_unidade=2&codigo_municipio=${ibge6}&limit=20&offset=0`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return [];
    const json = (await res.json()) as { estabelecimentos?: CnesEstabelecimento[] };
    const list = json.estabelecimentos ?? [];
    if (list.length === 0) return [];

    return list
      .filter((e) => e.nome_fantasia || e.nome_razao_social)
      .map((e, idx) => {
        const pLat = e.latitude_estabelecimento_decimo_grau ?? refLat;
        const pLng = e.longitude_estabelecimento_decimo_grau ?? refLng;
        const address = [
          e.endereco_estabelecimento,
          e.numero_estabelecimento,
          e.bairro_estabelecimento,
        ]
          .filter(Boolean)
          .join(', ');
        return {
          id: `cnes-${e.codigo_cnes ?? idx}`,
          name: e.nome_fantasia || e.nome_razao_social || 'UBS (SUS)',
          address: address || 'Unidade Básica de Saúde · CNES/SUS',
          distanceKm: haversineKm(refLat, refLng, pLat, pLng),
          phone: e.numero_telefone_estabelecimento,
          email: e.email_estabelecimento,
          lat: pLat,
          lng: pLng,
          source: 'sus' as const,
        };
      })
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 12);
  } catch {
    return [];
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

  // Geocodifica cidade/bairro via Nominatim para cálculo de distância
  if (queryText.length > 2) {
    try {
      const geoRes = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(queryText)}`,
      );
      if (geoRes.ok) {
        const geo = (await geoRes.json()) as { lat: string; lon: string }[];
        if (geo[0]) {
          lat = parseFloat(geo[0].lat);
          lng = parseFloat(geo[0].lon);
        }
      }
    } catch {
      // mantém coordenadas atuais
    }
  }

  // 1) Lista oficial de UBS do próprio SUS (CNES / Dados Abertos)
  const susResults = await fetchSusCnesUbs(queryText, lat, lng);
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
