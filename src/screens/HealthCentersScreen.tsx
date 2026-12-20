import React, { useEffect, useState } from 'react';
import { Compass, MapPin } from '@phosphor-icons/react';
import { Loading } from '../ds';
import { HealthCenterCard, VaxieSearchInput } from '../components/vaxie';
import { searchHealthCenters } from '../services/healthCenterService';
import type { HealthCenterResult } from '../types/vaxie';

export const HealthCentersScreen: React.FC<{
  onSelectCenterForMap: (center: HealthCenterResult) => void;
}> = ({ onSelectCenterForMap }) => {
  const [cityQuery, setCityQuery] = useState('');
  const [centers, setCenters] = useState<HealthCenterResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingGps, setUsingGps] = useState(false);

  const runSearch = async (query: string) => {
    setLoading(true);
    setUsingGps(false);
    try {
      setCenters(await searchHealthCenters({ cityQuery: query || 'Belo Horizonte, MG' }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const loadNearUser = async () => {
      setLoading(true);
      let lat: number | undefined;
      let lng: number | undefined;

      if (navigator.geolocation) {
        await new Promise<void>((resolve) => {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              lat = pos.coords.latitude;
              lng = pos.coords.longitude;
              resolve();
            },
            () => resolve(),
            { timeout: 3500 },
          );
        });
      }

      try {
        if (!active) return;
        setUsingGps(Boolean(lat && lng));
        const results = await searchHealthCenters(
          lat && lng ? { lat, lng } : { cityQuery: 'Belo Horizonte, MG' },
        );
        if (active) setCenters(results);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadNearUser();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="vx-page">
      <div className="vx-container is-tint">
        <div className="vx-row">
          {loading ? (
            <Compass size={18} weight="bold" color="var(--vaxie-teal-600)" />
          ) : (
            <MapPin size={18} weight="fill" color="var(--vaxie-teal-600)" />
          )}
          <span className="vx-text is-grow">
            {loading
              ? 'Buscando postos de saúde (UBS) próximos da sua localização...'
              : usingGps
                ? 'Mostrando postos de saúde (UBS) próximos da sua localização atual.'
                : cityQuery.trim()
                  ? `Mostrando UBS próximas de ${cityQuery.trim()}.`
                  : 'Mostrando UBS próximas da sua região.'}
          </span>
        </div>
      </div>

      <VaxieSearchInput
        value={cityQuery}
        onChange={setCityQuery}
        placeholder="Buscar UBS por cidade ou bairro"
        onSubmit={() => runSearch(cityQuery)}
      />

      {loading ? (
        <Loading label="Buscando postos de saúde próximos da sua localização" />
      ) : (
        <div className="vx-stack">
          {centers.map((c) => (
            <HealthCenterCard
              key={c.id}
              name={c.name}
              address={c.address}
              distanceLabel={`${c.distanceKm} km de distância`}
              source={c.source}
              onMapClick={() => onSelectCenterForMap(c)}
              onPhoneClick={c.phone ? () => window.open(`tel:${c.phone}`) : undefined}
              onEmailClick={c.email ? () => window.open(`mailto:${c.email}`) : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
};
