import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import type { VaccineRecord, VaxieProfile } from '../types/vaxie';

/**
 * Gera PDF bilíngue (PT/EN) do Passaporte Vacinal com QR Code de verificação.
 */
export async function exportPassportPdf(profile: VaxieProfile, records: VaccineRecord[]) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  doc.setFillColor(53, 150, 149);
  doc.rect(0, 0, 210, 34, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text('VAXIE — International Vaccination Passport', 16, 16);
  doc.setFontSize(10);
  doc.text('Passaporte Digital de Saúde · HL7 FHIR Immunization Ready', 16, 24);

  const qrPayload = JSON.stringify({
    vaxie: 1,
    name: profile.name,
    doc: profile.documentId,
    country: profile.country,
    count: records.length,
  });
  const qrUrl = await QRCode.toDataURL(qrPayload, { width: 140, margin: 1 });
  doc.addImage(qrUrl, 'PNG', 162, 42, 32, 32);

  doc.setTextColor(36, 52, 52);
  doc.setFontSize(13);
  doc.text(`Holder / Titular: ${profile.name}`, 16, 48);
  doc.setFontSize(10);
  doc.text(`Birth Date / Nascimento: ${profile.birthDate}`, 16, 56);
  doc.text(`Country / País: ${profile.country}`, 16, 63);
  doc.text(`Document / Documento: ${profile.documentId}`, 16, 70);

  doc.setDrawColor(204, 227, 226);
  doc.line(16, 80, 194, 80);

  doc.setFontSize(12);
  doc.text(`Immunization History / Histórico Vacinal (${records.length})`, 16, 90);

  let y = 100;
  records.forEach((r, idx) => {
    if (y > 272) {
      doc.addPage();
      y = 20;
    }
    doc.setFontSize(10);
    doc.setTextColor(36, 52, 52);
    doc.text(`${idx + 1}. ${r.vaccineName} (${r.dose})`, 16, y);
    doc.setTextColor(90, 112, 112);
    doc.text(
      `Disease: ${r.diseaseProtection} | Batch: ${r.batchNumber || '-'} | Date: ${r.appliedDate}${r.expirationDate ? ` | Next: ${r.expirationDate}` : ''}`,
      20,
      y + 5,
    );
    y += 14;
  });

  doc.save(`vaxie-passport-${profile.name.toLowerCase().replace(/\s+/g, '-')}.pdf`);
}

/**
 * Gera arquivo .ics para Google Calendar / Apple Calendar com os próximos reforços.
 */
export function exportRemindersIcs(profile: VaxieProfile, records: VaccineRecord[]) {
  const upcoming = records.filter((r) => r.expirationDate);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Vaxie//Vaccination Reminder//PT',
  ];

  upcoming.forEach((r) => {
    const dt = (r.expirationDate ?? '').replace(/-/g, '');
    if (!dt) return;
    lines.push(
      'BEGIN:VEVENT',
      `UID:${r.id}@vaxie.app`,
      `DTSTART;VALUE=DATE:${dt}`,
      `SUMMARY:Vaxie Reforço: ${r.vaccineName} (${profile.name})`,
      `DESCRIPTION:Proteção: ${r.diseaseProtection}. Lote anterior: ${r.batchNumber || '-'}.`,
      'END:VEVENT',
    );
  });

  lines.push('END:VCALENDAR');
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `vaxie-lembretes-${profile.name.toLowerCase().replace(/\s+/g, '-')}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * LGPD: Exporta todos os dados locais do usuário em JSON estruturado (HL7 FHIR-friendly).
 */
export function exportLgpdJson(data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `vaxie-meus-dados-lgpd-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
