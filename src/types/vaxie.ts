import type { DoseOption } from '../components/vaxie';

export type ProfileRole = 'titular' | 'dependent' | 'patient';
export type LifeStage = 'child' | 'adolescent' | 'adult' | 'pregnant' | 'elderly';
/** Espécie de um perfil de animal de estimação. */
export type PetSpecies = 'dog' | 'cat';

export interface HealthData {
  bloodType?: string;
  allergies?: string;
  conditions?: string;
  emergencyContact?: string;
}

export interface VaxieProfile {
  id: string;
  name: string;
  birthDate: string; // YYYY-MM-DD
  country: string;
  documentId: string;
  cnsNumber?: string;
  role: ProfileRole;
  lifeStage: LifeStage;
  avatarUrl?: string;
  /** Presente só em perfis de pet (cão ou gato); ausente em perfis de pessoas. */
  species?: PetSpecies;
  health?: HealthData;
  /** Esquema da infância: false = pendente no cadastro inicial; true = salvo ou dispensado (não exibir mais). */
  scheduleReviewed?: boolean;
}

/** Compatível com HL7 FHIR Immunization + dados do cartão físico */
export interface VaccineRecord {
  id: string;
  profileId: string;
  resourceType: 'Immunization';
  status: 'completed';
  vaccineName: string;
  diseaseProtection: string;
  batchNumber: string;
  appliedDate?: string;     // YYYY-MM-DD; ausente quando a data da aplicação não é conhecida
  /** Data calculada pelo calendário (nascimento + idade da dose), não informada pela pessoa. */
  dateEstimated?: boolean;
  expirationDate?: string;  // YYYY-MM-DD
  /** Repetição do reforço em meses; 0 = não repete; ausente = regra da vacina. */
  repeatMonths?: number;
  dose: DoseOption;
  healthCenter?: string;
  pniCode?: string;
  photoDataUrl?: string;    // Backup local da carteirinha
}

export interface SusVaccineItem {
  id: string;
  pniCode: string;
  name: string;
  disease: string;
  lifeStages: LifeStage[];
  dosesDescription: string;
  validityMonths?: number;
  notes: string;
}

export interface CountryTravelRule {
  iso2: string;
  name: string;
  region: string;
  flagUrl?: string;
  /** O país consta na lista da OMS de risco de febre amarela. */
  yellowFeverRisk: boolean;
}

export interface HealthCenterResult {
  id: string;
  name: string;
  address: string;
  distanceKm: number;
  phone?: string;
  email?: string;
  lat: number;
  lng: number;
  source: 'sus' | 'google' | 'osm';
  /** Tipo de unidade (CNES). Resultados de fontes sem tipo entram como 'ubs'. */
  kind?: PlaceKind;
  /** Turnos de atendimento lidos do CNES; ausente quando o CNES não informa. */
  shifts?: ShiftKey[];
  /** O nome indica Farmácia Popular / Farmácia do Povo. */
  popular?: boolean;
}

export type PlaceKind = 'ubs' | 'upa' | 'hospital' | 'farmacia';
export type ShiftKey = 'morning' | 'afternoon' | 'night' | 'allday';

export interface VaccineReferenceInfo {
  id: string;
  name: string;
  manufacturer: string;
  summary: string;
  protectsAgainst: string[];
  sideEffects: string;
  source: string;
  /** Página oficial (gov.br) que sustenta o item. */
  sourceUrl?: string;
}
