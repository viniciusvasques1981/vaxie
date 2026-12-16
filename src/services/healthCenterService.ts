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

const FALLBACK_BH_CENTERS: HealthCenterResult[] = [
  {
    id: 'ubs-goiania',
    name: 'Centro de Saúde do Bairro Goiânia',
    address: 'R. Pomba, 677 - Goiânia, Belo Horizonte - MG',
    distanceKm: 0.6,
    phone: '(31) 3277-5400',
    email: 'csgoiania@pbh.gov.br',
    lat: -19.8654,
    lng: -43.8842,
    source: 'osm',
  },
  {
    id: 'hosp-unimed',
    name: 'Hospital Unimed BH',
    address: 'Av. do Contorno, 3097 - Santa Efigênia, Belo Horizonte - MG',
    distanceKm: 3.0,
    phone: '(31) 3229-6000',
    email: 'atendimento@unimedbh.com.br',
    lat: -19.9227,
    lng: -43.9245,
    source: 'osm',
  },
  {
    id: 'hosp-odilon',
    name: 'Hospital Metropolitano Odilon Behrens',
    address: 'R. Formiga, 50 - São Cristóvão, Belo Horizonte - MG',
    distanceKm: 4.5,
    phone: '(31) 3277-6198',
    email: 'hob@pbh.gov.br',
    lat: -19.9032,
    lng: -43.9445,
    source: 'osm',
  },
];

/**
 * Busca postos de saúde/clínicas usando:
 * 1) Google Places API (New) se VITE_GOOGLE_MAPS_API_KEY estiver configurada;
 * 2) OpenStreetMap Overpass API + Nominatim (100% gratuito, sem chave!).
 */
export async function searchHealthCenters(params: {
  lat?: number;
  lng?: number;
  cityQuery?: string;
}): Promise<HealthCenterResult[]> {
  let lat = params.lat ?? -19.9167;
  let lng = params.lng ?? -43.9345;

  // Se o usuário digitou uma cidade/endereço, geocodifica gratuitamente via Nominatim
  if (params.cityQuery && params.cityQuery.trim().length > 2) {
    try {
      const geoRes = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(params.cityQuery)}`,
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
          textQuery: params.cityQuery
            ? `posto de saude vacina clinica ${params.cityQuery}`
            : 'posto de saude UBS clinica vacina',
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
          return data.places.map((p) => {
            const pLat = p.location?.latitude ?? lat;
            const pLng = p.location?.longitude ?? lng;
            return {
              id: p.id,
              name: p.displayName?.text ?? 'Unidade de Saúde',
              address: p.formattedAddress ?? 'Endereço não informado',
              distanceKm: haversineKm(lat, lng, pLat, pLng),
              phone: p.nationalPhoneNumber,
              lat: pLat,
              lng: pLng,
              source: 'google',
            };
          });
        }
      }
    } catch {
      // cai para Overpass gratuito
    }
  }

  // Fallback 100% gratuito: OpenStreetMap Overpass API (amenity=clinic|hospital|doctors)
  try {
    const query = `[out:json][timeout:10];(node["amenity"~"clinic|hospital"](around:5000,${lat},${lng});way["amenity"~"clinic|hospital"](around:5000,${lat},${lng}););out center 12;`;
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
      const items = (json.elements ?? [])
        .filter((el) => el.tags?.name)
        .slice(0, 10)
        .map((el) => {
          const pLat = el.lat ?? el.center?.lat ?? lat;
          const pLng = el.lon ?? el.center?.lon ?? lng;
          const t = el.tags ?? {};
          const street = [t['addr:street'], t['addr:housenumber'], t['addr:city']]
            .filter(Boolean)
            .join(', ');
          return {
            id: String(el.id),
            name: t.name,
            address: street || 'Localização via OpenStreetMap',
            distanceKm: haversineKm(lat, lng, pLat, pLng),
            phone: t.phone || t['contact:phone'],
            email: t.email || t['contact:email'],
            lat: pLat,
            lng: pLng,
            source: 'osm' as const,
          };
        })
        .sort((a, b) => a.distanceKm - b.distanceKm);
      if (items.length > 0) return items;
    }
  } catch {
    // fallback offline
  }

  return FALLBACK_BH_CENTERS;
}
