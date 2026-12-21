import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Compass, MapPin, SlidersHorizontal } from '@phosphor-icons/react';
import { Button, Chip, Dropdown, IconButton, Loading } from '../../ds';
import { HealthCenterCard } from './HealthCenterCard';
import { VaxieBottomSheet } from './VaxieBottomSheet';
import { VaxieChoice } from './VaxieChoice';
import { VaxieSearchInput } from './VaxieSearchInput';
import {
  fetchCnesPlaces,
  geocodeCity,
  listEstados,
  listMunicipios,
  normalizeText,
  openStatus,
  placeFromCoords,
  searchNearbyFallback,
  type Estado,
  type Municipio,
} from '../../services/healthCenterService';
import type { HealthCenterResult, PlaceKind } from '../../types/vaxie';
import { useVaxie } from '../../state/vaxieStore';

type SortMode = 'near' | 'open';
type Origin = 'cnes' | 'fallback';

const PREF_KEY = 'vaxie_centers_pref_v1';
const PAGE = 20;
const DEFAULT_PLACE = { uf: 'MG', ibge: '3106200' };
const ALL_KINDS: PlaceKind[] = ['ubs', 'upa', 'hospital', 'farmacia'];

interface Pref {
  uf: string;
  ibge: string;
  kinds: PlaceKind[];
  sort: SortMode;
}

function loadPref(): Partial<Pref> {
  try {
    const raw = localStorage.getItem(PREF_KEY);
    return raw ? (JSON.parse(raw) as Partial<Pref>) : {};
  } catch {
    return {};
  }
}

function getPosition(timeout: number): Promise<{ lat: number; lng: number } | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(null),
      { timeout },
    );
  });
}

const STATUS_RANK = { open: 0, unknown: 1, closed: 2 } as const;

/**
 * Busca de locais de saúde: estado e cidade (IBGE), tipo de local (CNES), ordem por distância ou por
 * abertos agora. A lista vem do CNES; se ele não responder, cai para o OpenStreetMap/Google.
 */
export const HealthCenterFinder: React.FC<{
  onSelectCenterForMap: (center: HealthCenterResult) => void;
}> = ({ onSelectCenterForMap }) => {
  const { t } = useVaxie();
  const pref = useRef(loadPref()).current;

  const [estados, setEstados] = useState<Estado[]>([]);
  const [municipios, setMunicipios] = useState<Municipio[]>([]);
  const [uf, setUf] = useState(pref.uf ?? DEFAULT_PLACE.uf);
  const [ibge, setIbge] = useState(pref.ibge ?? DEFAULT_PLACE.ibge);
  const [kinds, setKinds] = useState<PlaceKind[]>(pref.kinds?.length ? pref.kinds : ['ubs']);
  const [sort, setSort] = useState<SortMode>(pref.sort ?? 'near');
  const [gps, setGps] = useState<{ lat: number; lng: number; ibge: string } | null>(null);
  const [ready, setReady] = useState(false);

  const [cityText, setCityText] = useState('');
  const [editingCity, setEditingCity] = useState(false);
  const [filterText, setFilterText] = useState('');
  const [items, setItems] = useState<HealthCenterResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [origin, setOrigin] = useState<Origin>('cnes');
  const [fromCenter, setFromCenter] = useState(false);
  const [visible, setVisible] = useState(PAGE);
  const requestId = useRef(0);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Estados e posição inicial: GPS (se permitido) > última escolha > Belo Horizonte
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await listEstados();
        if (!active) return;
        setEstados(list);
      } catch {
        // sem IBGE o seletor fica vazio, mas a busca da última escolha ainda funciona
      }
      const pos = await getPosition(3500);
      if (pos && active) {
        const place = await placeFromCoords(pos.lat, pos.lng);
        if (place && active) {
          try {
            const muns = await listMunicipios(place.uf);
            const m = muns.find((x) => normalizeText(x.nome) === normalizeText(place.city));
            if (m && active) {
              setGps({ ...pos, ibge: m.id });
              setUf(place.uf);
              setIbge(m.id);
            }
          } catch {
            // mantém a escolha anterior
          }
        }
      }
      if (active) setReady(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Municípios do estado escolhido
  useEffect(() => {
    let active = true;
    listMunicipios(uf)
      .then((list) => {
        if (!active) return;
        setMunicipios(list);
        setIbge((cur) => (list.some((m) => m.id === cur) ? cur : ''));
      })
      .catch(() => active && setMunicipios([]));
    return () => {
      active = false;
    };
  }, [uf]);

  const municipio = useMemo(() => municipios.find((m) => m.id === ibge), [municipios, ibge]);

  // Busca no CNES quando muda cidade ou tipos
  useEffect(() => {
    if (!ready || !ibge || !municipio) return;
    const id = ++requestId.current;
    setLoading(true);
    setVisible(PAGE);
    (async () => {
      const useGps = gps && gps.ibge === ibge;
      const ref = useGps ? gps : await geocodeCity(municipio.nome, uf);
      const refLat = ref?.lat ?? -15.78;
      const refLng = ref?.lng ?? -47.93;
      let result: HealthCenterResult[] = [];
      let from: Origin = 'cnes';
      try {
        result = await fetchCnesPlaces({ ibge7: ibge, kinds, refLat, refLng });
      } catch {
        from = 'fallback';
        result = await searchNearbyFallback(refLat, refLng, `${municipio.nome}, ${uf}`);
      }
      if (id !== requestId.current) return;
      setItems(result);
      setOrigin(from);
      setFromCenter(!useGps);
      setLoading(false);
    })();
  }, [ready, ibge, municipio, kinds, uf, gps]);

  useEffect(() => {
    if (!ibge) return;
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify({ uf, ibge, kinds, sort } satisfies Pref));
    } catch {
      // armazenamento indisponível: só não lembra da escolha
    }
  }, [uf, ibge, kinds, sort]);

  const cityMatches = useMemo(() => {
    const q = normalizeText(cityText);
    if (!q) return [];
    return municipios.filter((m) => normalizeText(m.nome).includes(q)).slice(0, 8);
  }, [cityText, municipios]);

  const now = useMemo(() => new Date(), [items, sort]);
  const shown = useMemo(() => {
    const q = normalizeText(filterText);
    const filtered = q
      ? items.filter((c) => normalizeText(`${c.name} ${c.address}`).includes(q))
      : items;
    const withStatus = filtered.map((c) => ({ c, status: openStatus(c.shifts, now) }));
    if (sort === 'open') {
      withStatus.sort(
        (a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status] || a.c.distanceKm - b.c.distanceKm,
      );
    }
    return withStatus;
  }, [items, filterText, sort, now]);

  const shiftLabel = useCallback(
    (c: HealthCenterResult): string | undefined => {
      if (!c.shifts?.length) return undefined;
      if (c.shifts.includes('allday')) return t('24 horas');
      const names = c.shifts.map((s) => t(s === 'morning' ? 'Manhã' : s === 'afternoon' ? 'Tarde' : 'Noite'));
      return names.join(', ');
    },
    [t],
  );

  const kindItems = ALL_KINDS.map((k) => ({
    value: k,
    label: t(
      k === 'ubs' ? 'UBS e postos de saúde' : k === 'upa' ? 'UPA e pronto-socorro' : k === 'hospital' ? 'Hospitais' : 'Farmácias',
    ),
  }));

  const summaryKinds = kinds.length === 1 ? kindItems.find((k) => k.value === kinds[0])?.label ?? '' : t('{n} tipos', { n: kinds.length });
  const activeFilters =
    (kinds.length === 1 && kinds[0] === 'ubs' ? 0 : 1) + (sort === 'near' ? 0 : 1) + (ibge === DEFAULT_PLACE.ibge ? 0 : 1);

  return (
    <div className="vx-page">
      <div className="vx-row">
        <div className="is-grow">
          <VaxieSearchInput
            value={filterText}
            onChange={setFilterText}
            placeholder={t('Filtrar por nome ou bairro')}
            ariaLabel={t('Filtrar os resultados por nome ou bairro')}
          />
        </div>
        <IconButton
          icon={<SlidersHorizontal size={20} weight={activeFilters > 0 ? 'fill' : 'regular'} />}
          label={t('Filtros')}
          aria-expanded={filtersOpen}
          onClick={() => setFiltersOpen(true)}
        />
      </div>

      <p className="vx-caption" role="status">
        {loading ? <Compass size={14} aria-hidden="true" /> : <MapPin size={14} aria-hidden="true" />}{' '}
        {loading
          ? t('Buscando unidades de saúde próximas')
          : municipio
            ? t('{n} locais em {city}, {uf}', { n: shown.length, city: municipio.nome, uf }) +
              ` · ${t(sort === 'near' ? 'Mais próximas' : 'Abertas agora')} · ${summaryKinds}`
            : t('Escolha o estado e a cidade.')}
      </p>

      <VaxieBottomSheet
        open={filtersOpen}
        title={t('Filtros')}
        onClose={() => setFiltersOpen(false)}
        footer={
          <Button variant="primary" onClick={() => setFiltersOpen(false)}>
            {t('Ver {n} locais', { n: shown.length })}
          </Button>
        }
      >
        <div className="vx-stack">
          <Dropdown
            block
            label={t('Estado')}
            mode="list"
            items={estados.map((e) => ({ value: e.sigla, label: `${e.nome} (${e.sigla})` }))}
            value={uf}
            onChange={(v) => {
              if (typeof v === 'string') {
                setUf(v);
                setIbge('');
                setItems([]);
                setEditingCity(true);
              }
            }}
          />

          {municipio && !editingCity ? (
            <div className="vx-row">
              <div className="is-grow">
                <span className="vx-label">{t('Cidade')}</span>
                <h3 className="vx-heading">{municipio.nome}</h3>
              </div>
              <Button variant="ghost" onClick={() => setEditingCity(true)}>
                {t('Trocar cidade')}
              </Button>
            </div>
          ) : (
            <div className="vx-stack">
              <VaxieSearchInput
                value={cityText}
                onChange={setCityText}
                placeholder={t('Digite o nome da cidade')}
                ariaLabel={t('Buscar cidade')}
              />
              {cityMatches.map((m) => (
                <Button
                  key={m.id}
                  variant="secondary"
                  onClick={() => {
                    setIbge(m.id);
                    setCityText('');
                    setEditingCity(false);
                  }}
                >
                  {m.nome}
                </Button>
              ))}
            </div>
          )}

          <div className="vx-choice">
            <span className="vx-label">{t('Tipo de local')}</span>
            <div className="vx-wrap" role="group" aria-label={t('Tipo de local')}>
              {kindItems.map((k) => {
                const selected = kinds.includes(k.value);
                return (
                  <button
                    key={k.value}
                    type="button"
                    aria-pressed={selected}
                    className="vx-choice-item"
                    onClick={() =>
                      setKinds((cur) => {
                        const next = cur.includes(k.value) ? cur.filter((x) => x !== k.value) : [...cur, k.value];
                        return next.length ? next : cur;
                      })
                    }
                  >
                    <Chip selected={selected} label={k.label} />
                  </button>
                );
              })}
            </div>
          </div>

          <VaxieChoice<SortMode>
            label={t('Ordenar por')}
            options={[
              { id: 'near', label: t('Mais próximas') },
              { id: 'open', label: t('Abertas agora') },
            ]}
            value={sort}
            onChange={setSort}
          />
        </div>
      </VaxieBottomSheet>

      {origin === 'fallback' && !loading ? (
        <p className="vx-caption">
          {t('Não foi possível consultar o CNES. Mostrando resultados de fontes abertas, sem tipo nem turno.')}
        </p>
      ) : null}
      {sort === 'open' && origin === 'cnes' ? (
        <p className="vx-caption">
          {t('Aberta agora é uma estimativa pelo turno do CNES (manhã 7h–12h, tarde 12h–18h, noite 18h–22h, dias úteis). Confirme por telefone.')}
        </p>
      ) : null}

      {loading ? (
        <Loading label={t('Buscando unidades de saúde próximas')} />
      ) : shown.length === 0 ? (
        <p className="vx-text">{t('Nenhum local encontrado com esses filtros.')}</p>
      ) : (
        <div className="vx-stack">
          {shown.slice(0, visible).map(({ c, status }) => (
            <HealthCenterCard
              key={c.id}
              name={c.name}
              address={c.address}
              distanceLabel={t(fromCenter ? '{km} km do centro' : '{km} km de distância', { km: c.distanceKm })}
              source={c.source}
              kind={c.kind ?? 'ubs'}
              popular={c.popular}
              hours={shiftLabel(c)}
              status={origin === 'cnes' ? status : undefined}
              onMapClick={() => onSelectCenterForMap(c)}
              onPhoneClick={c.phone ? () => window.open(`tel:${c.phone}`) : undefined}
              onEmailClick={c.email ? () => window.open(`mailto:${c.email}`) : undefined}
            />
          ))}
          {shown.length > visible ? (
            <Button variant="ghost" onClick={() => setVisible((v) => v + PAGE)}>
              {t('Ver mais...')}
            </Button>
          ) : null}
        </div>
      )}
    </div>
  );
};
