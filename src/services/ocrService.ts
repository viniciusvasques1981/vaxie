import { createWorker } from 'tesseract.js';

export interface OcrExtractedVaccine {
  rawText: string;
  vaccineName?: string;
  batchNumber?: string;
  date?: string;
}

const KNOWN_VACCINES = [
  'Febre Amarela',
  'Yellow Fever',
  'Influenza',
  'Covid',
  'Coronavac',
  'Pfizer',
  'Astrazeneca',
  'Hepatite',
  'Tríplice Viral',
  'Tétano',
  'dTpa',
  'Tdap',
  'BCG',
  'Pentavalente',
  'Meningocócica',
  'Pneumocócica',
];

/**
 * Leitura 100% gratuita no navegador via Tesseract.js (sem API paga).
 */
export async function readVaccineCardOcr(file: File): Promise<OcrExtractedVaccine> {
  const worker = await createWorker('por+eng');
  try {
    const { data } = await worker.recognize(file);
    const text = data.text ?? '';

    const matchedVaccine = KNOWN_VACCINES.find((v) =>
      text.toLowerCase().includes(v.toLowerCase()),
    );

    // Tenta localizar lote (ex: Lote: AB1234 ou L. AB1234)
    const batchMatch = text.match(/(?:lote|batch|lot)[:.\s#-]*([A-Z0-9-]{4,14})/i);
    // Tenta localizar data DD/MM/AAAA
    const dateMatch = text.match(/(\d{2})[/.-](\d{2})[/.-](\d{4})/);
    const isoDate = dateMatch
      ? `${dateMatch[3]}-${dateMatch[2]}-${dateMatch[1]}`
      : undefined;

    return {
      rawText: text,
      vaccineName: matchedVaccine,
      batchNumber: batchMatch?.[1]?.toUpperCase(),
      date: isoDate,
    };
  } finally {
    await worker.terminate();
  }
}
