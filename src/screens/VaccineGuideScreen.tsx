import React, { useMemo, useState } from 'react';
import { CaretRight, MagnifyingGlass, ShieldCheck } from '@phosphor-icons/react';
import { VACCINE_REFERENCES } from '../data/susSchedule';
import { TextField } from '../ds';

export const VaccineGuideScreen: React.FC<{
  onSelectVaccine: (name: string) => void;
}> = ({ onSelectVaccine }) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return VACCINE_REFERENCES;
    return VACCINE_REFERENCES.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.summary.toLowerCase().includes(q) ||
        v.protectsAgainst.some((d) => d.toLowerCase().includes(q)),
    );
  }, [query]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      {/* ZONA DE LEITURA (TOPO/CENTRO) */}
      <div style={{ padding: '14px var(--vaxie-gutter) 16px', display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
        <p style={{ margin: 0, fontSize: 13, color: '#4A5F5F', lineHeight: 1.45 }}>
          Entenda o que cada vacina do SUS (PNI) e da OMS previne, quais doenças evita e seus cuidados.
        </p>

        {filtered.length === 0 ? (
          <div className="vaxie-glass-card" style={{ borderRadius: 18, padding: 20, textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
            Nenhuma vacina encontrada para "{query}".
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                className="vaxie-glass-card vaxie-row-motion"
                onClick={() => onSelectVaccine(item.name)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  borderRadius: 18,
                  padding: '14px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  cursor: 'pointer',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <ShieldCheck size={16} weight="fill" color="var(--vaxie-teal-500)" />
                    <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink)' }}>
                      {item.name}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 12.5,
                      color: 'var(--muted)',
                      lineHeight: 1.4,
                      marginBottom: 8,
                    }}
                  >
                    {item.summary}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                    {item.protectsAgainst.slice(0, 3).map((d) => (
                      <span
                        key={d}
                        style={{
                          fontSize: 10.5,
                          fontWeight: 600,
                          padding: '3px 8px',
                          borderRadius: 999,
                          background: 'var(--vaxie-teal-50)',
                          color: 'var(--vaxie-teal-700)',
                        }}
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
                <CaretRight size={18} weight="bold" color="var(--vaxie-teal-500)" className="vaxie-chevron" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ZONA DO POLEGAR (BASE): Busca */}
      <div
        className="vaxie-thumb-dock vaxie-mobile-scope"
        style={{ marginBottom: 'calc(var(--vaxie-tabbar-height) + var(--vaxie-safe-bottom))' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <MagnifyingGlass size={18} color="var(--vaxie-teal-700)" style={{ flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <TextField
              label="Buscar vacina ou doença"
              value={query}
              onChange={setQuery}
              placeholder="Ex.: Febre Amarela, HPV, Sarampo..."
            />
          </div>
        </div>
      </div>
    </div>
  );
};
