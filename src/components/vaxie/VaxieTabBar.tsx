import React from 'react';
import { CalendarBlank, GlobeHemisphereWest, Syringe } from '@phosphor-icons/react';

export type VaxieTab = 'travel' | 'passport' | 'reminder';

export interface VaxieTabBarProps {
  activeTab: VaxieTab;
  onChange: (tab: VaxieTab) => void;
}

const TABS: { id: VaxieTab; label: string; renderIcon: (active: boolean) => React.ReactNode }[] = [
  {
    id: 'travel',
    label: 'travel',
    renderIcon: (active) => <GlobeHemisphereWest size={22} weight={active ? 'fill' : 'regular'} />,
  },
  {
    id: 'passport',
    label: 'passport',
    renderIcon: (active) => <Syringe size={22} weight={active ? 'fill' : 'regular'} />,
  },
  {
    id: 'reminder',
    label: 'reminder',
    renderIcon: (active) => <CalendarBlank size={22} weight={active ? 'fill' : 'regular'} />,
  },
];

export const VaxieTabBar: React.FC<VaxieTabBarProps> = ({ activeTab, onChange }) => {
  return (
    <nav
      aria-label="Navegação principal Vaxie"
      className="vaxie-tabbar-glass"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        padding: '6px 12px calc(8px + var(--vaxie-safe-bottom))',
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
              fontSize: 11,
              fontWeight: active ? 600 : 400,
              minHeight: 'var(--vaxie-touch-min)',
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
