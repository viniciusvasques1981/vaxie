import React, { useEffect, useState } from 'react';
import { Compass } from '@phosphor-icons/react';
import { HealthCenterCard } from '../components/vaxie';
import { Button, TextField } from '../ds';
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
      const results = await searchHealthCenters({ cityQuery: query });
      setCenters(results);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSearch('Belo Horizonte, MG');
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      {/* ZONA DE LEITURA (TOPO/CENTRO) */}
      <div style={{ padding: '14px var(--vaxie-gutter) 16px', display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
        <p style={{ margin: 0, fontSize: 13, color: '#4A5F5F', lineHeight: 1.45 }}>
          Encontre Unidades Básicas de Saúde (UBS) e postos de vacinação próximos para atualizar sua carteirinha gratuitamente.
        </p>

        {loading ? (
          <div className="vaxie-glass-card" style={{ borderRadius: 18, padding: 28, textAlign: 'center', color: 'var(--muted)', fontSize: 14 }}>
            Buscando postos de saúde próximos...
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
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

      {/* ZONA DO POLEGAR (BASE): Busca por cidade/bairro */}
      <div
        className="vaxie-thumb-dock vaxie-mobile-scope"
        style={{
          marginBottom: 'calc(var(--vaxie-tabbar-height) + var(--vaxie-safe-bottom))',
          display: 'flex',
          gap: 10,
          alignItems: 'flex-end',
        }}
      >
        <div style={{ flex: 1 }}>
          <TextField
            label="Buscar por cidade ou bairro"
            value={cityQuery}
            onChange={setCityQuery}
            placeholder="Belo Horizonte, MG"
          />
        </div>
        <Button
          className="vaxie-btn-motion vaxie-btn-teal-glow"
          onClick={() => runSearch(cityQuery)}
          style={{ minHeight: 48, padding: '0 18px', flexShrink: 0 }}
        >
          <Compass size={18} />
          <span>Buscar</span>
        </Button>
      </div>
    </div>
  );
};
