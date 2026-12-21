import { EN } from './en';
import { ES } from './es';

export type Locale = 'pt' | 'en' | 'es';

export const LOCALES: { id: Locale; label: string; htmlLang: string }[] = [
  { id: 'pt', label: 'Português', htmlLang: 'pt-BR' },
  { id: 'en', label: 'English', htmlLang: 'en' },
  { id: 'es', label: 'Español', htmlLang: 'es' },
];

export const PT_KEYED: Record<string, string> = {
    appTagline: 'SUA CARTEIRA DE VACINAÇÃO DIGITAL NO BRASIL E NO MUNDO.',
    accessPassport: 'Acesse sua Carteira VAXIE',
    loginGoogle: 'Entrar com Google',
    continueOffline: 'Continuar sem conta (Modo Local)',
    register: 'Criar conta',
    adventureTitle: 'PREPARANDO SUA PRÓXIMA VIAGEM?',
    adventureSub: 'Descubra as vacinas necessárias para o seu próximo destino, país por país.',
    makeSafeTrip: 'FAÇA UMA VIAGEM SEGURA',
    makeSafeTripSub: 'Veja as vacinas mais importantes para o seu próximo destino',
    letsGo: 'Vamos lá!',
    tabPassport: 'Vacinas',
    tabReminder: 'PNI',
    tabGuide: 'Guia',
    tabCenters: 'Postos',
    tabTravel: 'Viagem',
    passportTitle: 'Minhas Vacinas',
    latestVaccines: 'Últimas vacinas',
    susCalendar: 'Calendário SUS (PNI)',
    exportPdf: 'Exportar Carteira (PDF)',
    seeMore: 'Ver mais...',
    reminderTitle: 'Calendário PNI',
    expiryAlerts: 'Vencimentos e reforços',
    alertsTitle: 'Alertas e Reforços',
    nextDoses: 'Próximas doses',
    addToCalendar: 'Salvar no Calendário (.ics)',
    searchHealthCenter: 'Buscar Posto de Saúde',
    info: 'info',
    registerVaccineTitle: 'Registrar vacina',
    diseaseProtection: 'Doença protegida',
    vaccineName: 'Nome da vacina',
    batchNumber: 'Número do lote',
    expirationTime: 'Validade / Próximo reforço',
    appliedAt: 'Data da aplicação',
    appliedUnknown: 'Não sei a data da aplicação',
    appliedUnknownHint: 'A vacina entra no passaporte sem data. Você pode editar depois.',
    doseNumber: 'Dose',
    photoCard: 'Foto da carteirinha (com OCR)',
    ocrReading: 'Lendo carteirinha com OCR...',
    registerBtn: 'Registrar',
    chooseDestination: 'Escolha seu destino',
    enterCountry: 'Digite o nome do país',
    selectRegion: 'Selecione a região',
    vaccineRequirements: 'Exigências de Vacinas',
    quarantineReq: 'Exigência de quarentena / CIVP',
    mandatory: 'Obrigatórias',
    recommended: 'Recomendadas',
    findHealthCenter: 'Postos de Saúde (UBS)',
    searchByLocation: 'Buscar por cidade ou bairro',
    vaccineInfoTitle: 'O que esta vacina faz',
    protectsAgainst: 'Protege contra:',
    selectProfile: 'Selecionar perfil',
    addProfile: 'Novo perfil (dependente / paciente)',
    privacyLgpd: 'Privacidade e Dados (LGPD)',
    exportJson: 'Exportar meus dados (JSON)',
    clearData: 'Apagar dados locais',
    offlineReady: 'Disponível offline (PWA)',
  };

/**
 * Catálogos por idioma. O texto-fonte é o português: a chave de um texto é o
 * próprio texto em português (ou uma chave curta que o PT_KEYED resolve).
 * Sem tradução, o app mostra o português em vez de uma chave vazia.
 */
export const TRANSLATIONS: Record<Locale, Record<string, string>> = { pt: PT_KEYED, en: EN, es: ES };

export function isLocale(value: unknown): value is Locale {
  return value === 'pt' || value === 'en' || value === 'es';
}

/** Primeiro uso: segue o idioma do navegador; qualquer outro idioma cai em português. */
export function detectLocale(): Locale {
  const lang = typeof navigator !== 'undefined' ? (navigator.language || '').toLowerCase() : '';
  if (lang.startsWith('en')) return 'en';
  if (lang.startsWith('es')) return 'es';
  return 'pt';
}

export function interpolate(text: string, vars?: Record<string, string | number>): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

export function translate(locale: Locale, key: string, vars?: Record<string, string | number>): string {
  const base = PT_KEYED[key] ?? key;
  if (locale === 'pt') return interpolate(base, vars);
  const dict = TRANSLATIONS[locale];
  return interpolate(dict[key] ?? dict[base] ?? base, vars);
}
