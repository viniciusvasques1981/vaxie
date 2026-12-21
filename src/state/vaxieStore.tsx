import React, { createContext, useContext, useEffect, useState } from 'react';
import { LOCALES, detectLocale, isLocale, translate, type Locale } from '../i18n/translations';
import { buildDemoData } from '../data/demoData';
import type { VaccineRecord, VaxieProfile } from '../types/vaxie';

// v2: descarta o estado salvo com dados de exemplo das versões anteriores.
const STORAGE_KEY = 'vaxie_app_state_v2';

/** Perfil vazio só para tipagem enquanto não há perfis; o App só exibe telas com perfil após o cadastro. */
const EMPTY_PROFILE: VaxieProfile = {
  id: '',
  name: '',
  birthDate: '',
  country: '',
  documentId: '',
  role: 'titular',
  lifeStage: 'adult',
};

interface PersistedState {
  locale: Locale;
  isAuthenticated: boolean;
  /** Demonstração com dados fictícios (portfólio). */
  isDemo?: boolean;
  userEmail?: string;
  activeProfileId: string;
  profiles: VaxieProfile[];
  records: VaccineRecord[];
}

interface VaxieContextValue extends PersistedState {
  t: (key: string, vars?: Record<string, string | number>) => string;
  setLocale: (locale: Locale) => void;
  hasProfiles: boolean;
  activeProfile: VaxieProfile;
  activeRecords: VaccineRecord[];
  login: (email?: string) => void;
  startDemo: () => void;
  logout: () => void;
  setActiveProfileId: (id: string) => void;
  addProfile: (profile: Omit<VaxieProfile, 'id'>) => void;
  updateProfile: (id: string, patch: Partial<Omit<VaxieProfile, 'id'>>) => void;
  removeProfile: (id: string) => boolean;
  addRecord: (record: Omit<VaccineRecord, 'id' | 'resourceType' | 'status'>) => void;
  addRecords: (records: Omit<VaccineRecord, 'id' | 'resourceType' | 'status'>[]) => void;
  removeRecord: (id: string) => void;
  clearAllLocalData: () => void;
}

const VaxieContext = createContext<VaxieContextValue | null>(null);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (Array.isArray(parsed.profiles)) return { ...parsed, locale: isLocale(parsed.locale) ? parsed.locale : detectLocale() };
    }
  } catch {
    // fallback default
  }
  return {
    locale: detectLocale(),
    isAuthenticated: false,
    activeProfileId: '',
    profiles: [],
    records: [],
  };
}

function withDemoData(s: PersistedState): PersistedState {
  const { profiles, records } = buildDemoData();
  return {
    ...s,
    isAuthenticated: true,
    isDemo: true,
    userEmail: undefined,
    profiles,
    records,
    activeProfileId: profiles[0].id,
  };
}

export const VaxieProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);

  // Link com ?demo=1 abre direto na demonstração (usado no portfólio). Não sobrescreve dados reais já salvos.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('demo') !== '1') return;
    setState((s) => (s.profiles.length === 0 || s.isDemo ? withDemoData(s) : s));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage quota ignore
    }
  }, [state]);

  const htmlLang = LOCALES.find((l) => l.id === state.locale)?.htmlLang ?? 'pt-BR';
  // O Design System escreve datas e rótulos do calendário; precisa saber o idioma antes de os filhos renderizarem.
  (window as unknown as { ConviverOS?: { setLocale?: (tag: string) => void } }).ConviverOS?.setLocale?.(htmlLang);

  useEffect(() => {
    document.documentElement.lang = htmlLang;
  }, [htmlLang]);

  const hasProfiles = state.profiles.length > 0;
  const activeProfile =
    state.profiles.find((p) => p.id === state.activeProfileId) ??
    state.profiles[0] ??
    EMPTY_PROFILE;
  const activeRecords = hasProfiles
    ? state.records.filter((r) => r.profileId === activeProfile.id)
    : [];

  const value: VaxieContextValue = {
    ...state,
    hasProfiles,
    activeProfile,
    activeRecords,
    t: (key, vars) => translate(state.locale, key, vars),
    setLocale: (locale) => setState((s) => ({ ...s, locale })),
    login: (email) => setState((s) => ({ ...s, isAuthenticated: true, userEmail: email })),
    startDemo: () => setState(withDemoData),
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
    addRecords: (recs) =>
      setState((s) => {
        const stamp = Date.now();
        return {
          ...s,
          records: [
            ...recs.map((rec, i) => ({
              ...rec,
              id: `rec-${stamp}-${i}`,
              resourceType: 'Immunization' as const,
              status: 'completed' as const,
            })),
            ...s.records,
          ],
        };
      }),
    removeRecord: (id) =>
      setState((s) => ({ ...s, records: s.records.filter((r) => r.id !== id) })),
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
