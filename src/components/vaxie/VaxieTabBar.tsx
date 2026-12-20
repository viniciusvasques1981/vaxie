import React from 'react';
import {
  BookOpenText,
  CalendarBlank,
  GlobeHemisphereWest,
  MapPin,
  Syringe,
} from '@phosphor-icons/react';

export type VaxieTab = 'passport' | 'reminder' | 'guide' | 'centers' | 'travel';

export interface VaxieTabBarProps {
  activeTab: VaxieTab;
  onChange: (tab: VaxieTab) => void;
}

const TABS: { id: VaxieTab; label: string; renderIcon: (active: boolean) => React.ReactNode }[] = [
  {
    id: 'passport',
    label: 'Vacinas',
    renderIcon: (active) => <Syringe size={21} weight={active ? 'fill' : 'regular'} />,
  },
  {
    id: 'reminder',
    label: 'Alertas',
    renderIcon: (active) => <CalendarBlank size={21} weight={active ? 'fill' : 'regular'} />,
  },
  {
    id: 'guide',
    label: 'Guia',
    renderIcon: (active) => <BookOpenText size={21} weight={active ? 'fill' : 'regular'} />,
  },
  {
    id: 'centers',
    label: 'Postos',
    renderIcon: (active) => <MapPin size={21} weight={active ? 'fill' : 'regular'} />,
  },
  {
    id: 'travel',
    label: 'Viagem',
    renderIcon: (active) => <GlobeHemisphereWest size={21} weight={active ? 'fill' : 'regular'} />,
  },
];

export const VaxieTabBar: React.FC<VaxieTabBarProps> = ({ activeTab, onChange }) => {
  return (
    <nav
      aria-label="Navegação principal Vaxie"
      className="vaxie-tabbar-glass"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(5, 1fr)',
        padding: '6px 6px calc(8px + var(--vaxie-safe-bottom))',
        minHeight: 'var(--vaxie-tabbar-height)',
        fontFamily: 'var(--font-sans)',
      }}
    >
      {TABS.map((tab) => {
        const active = tab.id === activeTab;
        const color = active ? '#2A3838' : '#8FA3A3';
        return (
          <button
            key={tab.id}
            type="button"
            aria-current={active ? 'page' : undefined}
            className="vaxie-btn-motion"
            onClick={() => onChange(tab.id)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color,
              fontFamily: 'var(--font-sans)',
              fontSize: 10.5,
              fontWeight: active ? 700 : 500,
              minHeight: 'var(--vaxie-touch-min)',
              padding: '2px 0',
            }}
          >
            {tab.renderIcon(active)}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
