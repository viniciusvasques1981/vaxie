import React, { createContext, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS, type Locale } from '../i18n/translations';
import type { VaccineRecord, VaxieProfile } from '../types/vaxie';

const STORAGE_KEY = 'vaxie_app_state_v1';

const DEFAULT_PROFILES: VaxieProfile[] = [
  {
    id: 'p-marjorie',
    name: 'Marjorie Silva',
    birthDate: '1995-12-30',
    country: 'Brazil',
    documentId: '123.456.789-00',
    cnsNumber: '704 2087 1635 0001',
    role: 'titular',
    lifeStage: 'adult',
  },
  {
    id: 'p-ellen-baby',
    name: 'Lucas Peartree (Bebê)',
    birthDate: '2025-11-10',
    country: 'Brazil',
    documentId: 'Certidão 09182-11',
    cnsNumber: '898 0012 4419 0002',
    role: 'dependent',
    lifeStage: 'child',
  },
  {
    id: 'p-ramiz',
    name: 'Ramiz Silva',
    birthDate: '1984-05-14',
    country: 'Spain',
    documentId: 'ES-44910288-X',
    role: 'patient',
    lifeStage: 'adult',
  },
];

const DEFAULT_RECORDS: VaccineRecord[] = [
  {
    id: 'rec-flu',
    profileId: 'p-marjorie',
    resourceType: 'Immunization',
    status: 'completed',
    vaccineName: 'Influenza',
    diseaseProtection: 'Influenza A e B',
    batchNumber: 'BUT-2025-11A',
    appliedDate: '2025-05-10',
    expirationDate: '2026-05-10',
    dose: 'single dose',
    pniCode: 'PNI-11',
  },
  {
    id: 'rec-covid',
    profileId: 'p-marjorie',
    resourceType: 'Immunization',
    status: 'completed',
    vaccineName: 'Covid 19',
    diseaseProtection: 'SARS-CoV-2',
    batchNumber: 'PFZ-9942C',
    appliedDate: '2025-12-20',
    expirationDate: '2026-12-31',
    dose: 'booster dose',
    pniCode: 'PNI-12',
  },
  {
    id: 'rec-yf',
    profileId: 'p-marjorie',
    resourceType: 'Immunization',
    status: 'completed',
    vaccineName: 'Yellow Fever (Attenuated)',
    diseaseProtection: 'Febre Amarela',
    batchNumber: 'BM-7721F',
    appliedDate: '2022-04-02',
    expirationDate: '2031-12-01',
    dose: 'single dose',
    pniCode: 'PNI-07',
  },
  {
    id: 'rec-cp',
    profileId: 'p-marjorie',
    resourceType: 'Immunization',
    status: 'completed',
    vaccineName: 'Chicken Pox',
    diseaseProtection: 'Varicela',
    batchNumber: 'VAR-1182',
    appliedDate: '2021-08-15',
    dose: 'dose 2',
  },
  {
    id: 'rec-hepb',
    profileId: 'p-marjorie',
    resourceType: 'Immunization',
    status: 'completed',
    vaccineName: 'Recombinant Hepatitis B',
    diseaseProtection: 'Hepatite B',
    batchNumber: 'HB-0091',
    appliedDate: '2020-02-11',
    dose: 'single dose',
    pniCode: 'PNI-02',
  },
  {
    id: 'rec-bcg-baby',
    profileId: 'p-ellen-baby',
    resourceType: 'Immunization',
    status: 'completed',
    vaccineName: 'BCG',
    diseaseProtection: 'Tuberculose',
    batchNumber: 'BCG-2511',
    appliedDate: '2025-11-11',
    dose: 'single dose',
    pniCode: 'PNI-01',
  },
];

interface PersistedState {
  locale: Locale;
  isAuthenticated: boolean;
  userEmail?: string;
  activeProfileId: string;
  profiles: VaxieProfile[];
  records: VaccineRecord[];
}

interface VaxieContextValue extends PersistedState {
  t: (key: string) => string;
  hasProfiles: boolean;
  activeProfile: VaxieProfile;
  activeRecords: VaccineRecord[];
  loginLocal: (email?: string) => void;
  logout: () => void;
  setActiveProfileId: (id: string) => void;
  addProfile: (profile: Omit<VaxieProfile, 'id'>) => void;
  updateProfile: (id: string, patch: Partial<Omit<VaxieProfile, 'id'>>) => void;
  removeProfile: (id: string) => boolean;
  addRecord: (record: Omit<VaccineRecord, 'id' | 'resourceType' | 'status'>) => void;
  removeRecord: (id: string) => void;
  loadDemoData: () => void;
  clearAllLocalData: () => void;
}

const VaxieContext = createContext<VaxieContextValue | null>(null);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (Array.isArray(parsed.profiles)) return { ...parsed, locale: 'pt' };
    }
  } catch {
    // fallback default
  }
  return {
    locale: 'pt',
    isAuthenticated: false,
    activeProfileId: '',
    profiles: [],
    records: [],
  };
}

export const VaxieProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage quota ignore
    }
  }, [state]);

  const hasProfiles = state.profiles.length > 0;
  const activeProfile =
    state.profiles.find((p) => p.id === state.activeProfileId) ??
    state.profiles[0] ??
    DEFAULT_PROFILES[0];
  const activeRecords = hasProfiles
    ? state.records.filter((r) => r.profileId === activeProfile.id)
    : [];

  const value: VaxieContextValue = {
    ...state,
    hasProfiles,
    activeProfile,
    activeRecords,
    t: (key: string) => TRANSLATIONS.pt[key] ?? key,
    loginLocal: (email) => setState((s) => ({ ...s, isAuthenticated: true, userEmail: email })),
    logout: () => setState((s) => ({ ...s, isAuthenticated: false, userEmail: undefined })),
    setActiveProfileId: (activeProfileId) => setState((s) => ({ ...s, activeProfileId })),
    addProfile: (p) =>
      setState((s) => {
        const id = `p-${Date.now()}`;
        return { ...s, profiles: [...s.profiles, { ...p, id }], activeProfileId: id };
      }),
    updateProfile: (id, patch) =>
      setState((s) => ({
        ...s,
        profiles: s.profiles.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      })),
    removeProfile: (id) => {
      if (state.profiles.length <= 1) return false;
      setState((s) => {
        const remaining = s.profiles.filter((p) => p.id !== id);
        if (remaining.length === 0) return s;
        const nextActive =
          s.activeProfileId === id ? remaining[0].id : s.activeProfileId;
        return {
          ...s,
          profiles: remaining,
          records: s.records.filter((r) => r.profileId !== id),
          activeProfileId: nextActive,
        };
      });
      return true;
    },
    addRecord: (rec) =>
      setState((s) => ({
        ...s,
        records: [
          {
            ...rec,
            id: `rec-${Date.now()}`,
            resourceType: 'Immunization',
            status: 'completed',
          },
          ...s.records,
        ],
      })),
    removeRecord: (id) =>
      setState((s) => ({ ...s, records: s.records.filter((r) => r.id !== id) })),
    loadDemoData: () =>
      setState((s) => ({
        ...s,
        isAuthenticated: true,
        activeProfileId: DEFAULT_PROFILES[0].id,
        profiles: DEFAULT_PROFILES,
        records: DEFAULT_RECORDS,
      })),
    clearAllLocalData: () => {
      localStorage.removeItem(STORAGE_KEY);
      setState({
        locale: state.locale,
        isAuthenticated: false,
        activeProfileId: '',
        profiles: [],
        records: [],
      });
    },
  };

  return <VaxieContext.Provider value={value}>{children}</VaxieContext.Provider>;
};

export function useVaxie() {
  const ctx = useContext(VaxieContext);
  if (!ctx) throw new Error('useVaxie must be used within VaxieProvider');
  return ctx;
}
