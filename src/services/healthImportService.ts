import type { DoseOption } from '../components/vaxie';
import type { HealthData } from '../types/vaxie';

export interface ImportedHealthResult {
  birthDate?: string;
  health?: HealthData;
  vaccines: Array<{
    vaccineName: string;
    diseaseProtection: string;
    batchNumber: string;
    appliedDate: string;
    dose: DoseOption;
  }>;
}

const APPLE_BLOOD_MAP: Record<string, string> = {
  HKBloodTypeAPositive: 'A+',
  HKBloodTypeANegative: 'A-',
  HKBloodTypeBPositive: 'B+',
  HKBloodTypeBNegative: 'B-',
  HKBloodTypeABPositive: 'AB+',
  HKBloodTypeABNegative: 'AB-',
  HKBloodTypeOPositive: 'O+',
  HKBloodTypeONegative: 'O-',
};

/**
 * Importa dados de saúde e vacinas a partir de arquivos exportados do:
 * - Apple Saúde (iOS): export.xml
 * - Google Health Connect / ConecteSUS / HL7 FHIR: arquivo .json (Bundle ou Vaxie JSON)
 */
export async function parseHealthExportFile(file: File): Promise<ImportedHealthResult> {
  const text = await file.text();
  const trimmed = text.trim();

  if (trimmed.startsWith('{') || trimmed.startsWith('[') || file.name.endsWith('.json')) {
    return parseFhirOrJson(trimmed);
  }
  if (trimmed.startsWith('<') || file.name.endsWith('.xml')) {
    return parseAppleHealthXml(trimmed);
  }

  throw new Error('Formato não suportado. Use XML (Apple Saúde) ou JSON (FHIR / Health Connect).');
}

function parseAppleHealthXml(xmlText: string): ImportedHealthResult {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'text/xml');
  const result: ImportedHealthResult = { vaccines: [] };

  const meEl = doc.querySelector('Me');
  if (meEl) {
    const dob = meEl.getAttribute('HKCharacteristicTypeIdentifierDateOfBirth');
    const blood = meEl.getAttribute('HKCharacteristicTypeIdentifierBloodType');
    if (dob && /^\d{4}-\d{2}-\d{2}/.test(dob)) {
      result.birthDate = dob.slice(0, 10);
    }
    if (blood && APPLE_BLOOD_MAP[blood]) {
      result.health = { ...(result.health ?? {}), bloodType: APPLE_BLOOD_MAP[blood] };
    }
  }

  const clinicalRecords = Array.from(doc.querySelectorAll('ClinicalRecord'));
  clinicalRecords.forEach((node) => {
    const type = node.getAttribute('type') ?? '';
    const name = node.getAttribute('displayName') ?? '';
    const date = (node.getAttribute('startDate') ?? new Date().toISOString()).slice(0, 10);
    if (type.toLowerCase().includes('immunization') || name.toLowerCase().includes('vacin')) {
      result.vaccines.push({
        vaccineName: name || 'Vacina importada (Apple Saúde)',
        diseaseProtection: name || 'Imunização',
        batchNumber: '',
        appliedDate: date,
        dose: 'single dose',
      });
    }
  });

  return result;
}

function parseFhirOrJson(jsonText: string): ImportedHealthResult {
  const parsed = JSON.parse(jsonText) as Record<string, unknown>;
  const result: ImportedHealthResult = { vaccines: [] };

  // 1) Formato FHIR Bundle (Health Connect / ConecteSUS / Meu SUS Digital)
  if (parsed.resourceType === 'Bundle' && Array.isArray(parsed.entry)) {
    for (const entry of parsed.entry as Array<{ resource?: Record<string, unknown> }>) {
      const res = entry.resource;
      if (!res) continue;
      if (res.resourceType === 'Patient' && typeof res.birthDate === 'string') {
        result.birthDate = res.birthDate.slice(0, 10);
      }
      if (res.resourceType === 'Immunization') {
        const vCode = res.vaccineCode as { text?: string; coding?: Array<{ display?: string }> } | undefined;
        const name = vCode?.text || vCode?.coding?.[0]?.display || 'Vacina FHIR';
        const date =
          typeof res.occurrenceDateTime === 'string'
            ? res.occurrenceDateTime.slice(0, 10)
            : new Date().toISOString().slice(0, 10);
        const batch = typeof res.lotNumber === 'string' ? res.lotNumber : '';
        result.vaccines.push({
          vaccineName: name,
          diseaseProtection: name,
          batchNumber: batch,
          appliedDate: date,
          dose: 'single dose',
        });
      }
    }
    return result;
  }

  // 2) Formato Vaxie JSON exportado
  if (Array.isArray(parsed.records)) {
    for (const r of parsed.records as Array<Record<string, unknown>>) {
      if (typeof r.vaccineName === 'string') {
        result.vaccines.push({
          vaccineName: r.vaccineName,
          diseaseProtection:
            typeof r.diseaseProtection === 'string' ? r.diseaseProtection : r.vaccineName,
          batchNumber: typeof r.batchNumber === 'string' ? r.batchNumber : '',
          appliedDate:
            typeof r.appliedDate === 'string'
              ? r.appliedDate.slice(0, 10)
              : new Date().toISOString().slice(0, 10),
          dose: (r.dose as DoseOption) || 'single dose',
        });
      }
    }
  }

  return result;
}
