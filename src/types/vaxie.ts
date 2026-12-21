import type { DoseOption } from '../components/vaxie';

export type ProfileRole = 'titular' | 'dependent' | 'patient';
export type LifeStage = 'child' | 'adolescent' | 'adult' | 'pregnant' | 'elderly';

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
  health?: HealthData;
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
  expirationDate?: string;  // YYYY-MM-DD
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
  quarantineNote: string;
  mandatory: string[];
  recommended: string[];
  source: 'OMS / CDC';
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
}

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
