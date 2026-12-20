import React, { useEffect, useState } from 'react';
import { Loading } from '../ds';
import { HealthCenterCard, VaxieSearchInput } from '../components/vaxie';
import { searchHealthCenters } from '../services/healthCenterService';
import type { HealthCenterResult } from '../types/vaxie';

export const HealthCentersScreen: React.FC<{
  onSelectCenterForMap: (center: HealthCenterResult) => void;
}> = ({ onSelectCenterForMap }) => {
  const [cityQuery, setCityQuery] = useState('Belo Horizonte, MG');
  const [centers, setCenters] = useState<HealthCenterResult[]>([]);
  const [loading, setLoading] = useState(true);

  const runSearch = async (query: string) => {
    setLoading(true);
    try {
      setCenters(await searchHealthCenters({ cityQuery: query }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSearch('Belo Horizonte, MG');
  }, []);

  return (
    <div className="vx-page">
      <p className="vx-text">
        Encontre Unidades Básicas de Saúde (UBS) e postos de vacinação próximos para atualizar a carteirinha gratuitamente.
      </p>

      <VaxieSearchInput
        value={cityQuery}
        onChange={setCityQuery}
        placeholder="Buscar UBS por cidade ou bairro"
        onSubmit={() => runSearch(cityQuery)}
      />

      {loading ? (
        <Loading label="Buscando postos de saúde próximos" />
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
