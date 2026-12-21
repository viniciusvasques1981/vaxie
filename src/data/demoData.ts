import type { VaccineRecord, VaxieProfile } from '../types/vaxie';

/**
 * Dados FICTÍCIOS para a demonstração (portfólio). Datas relativas a hoje, para que o calendário
 * sempre mostre reforço vencido, a vencer e no prazo. Nunca misturar com dados reais do usuário.
 */
function daysAgo(days: number, now: Date): string {
  const d = new Date(now.getTime() - days * 86_400_000);
  return d.toISOString().slice(0, 10);
}

function yearsMonthsAgo(years: number, months: number, now: Date): string {
  const d = new Date(Date.UTC(now.getUTCFullYear() - years, now.getUTCMonth() - months, now.getUTCDate()));
  return d.toISOString().slice(0, 10);
}

export function buildDemoData(now: Date = new Date()): { profiles: VaxieProfile[]; records: VaccineRecord[] } {
  const profiles: VaxieProfile[] = [
    {
      id: 'demo-p1',
      name: 'Ana Exemplo',
      birthDate: '1988-04-12',
      country: 'Brasil',
      documentId: '',
      role: 'titular',
      lifeStage: 'adult',
      health: { bloodType: 'O+' },
    },
    {
      id: 'demo-p2',
      name: 'Davi Exemplo',
      birthDate: yearsMonthsAgo(3, 2, now),
      country: 'Brasil',
      documentId: '',
      role: 'dependent',
      lifeStage: 'child',
    },
  ];

  const base = { resourceType: 'Immunization', status: 'completed', batchNumber: 'DEMO', healthCenter: 'UBS de exemplo' } as const;
  const records: VaccineRecord[] = [
    // dT/dTpa: última dose há 10 anos e 1 mês, então o reforço (10 anos) está vencido
    { ...base, id: 'demo-r1', profileId: 'demo-p1', vaccineName: 'Dupla Adulto (dT) / dTpa', diseaseProtection: 'Difteria, tétano e coqueluche', appliedDate: yearsMonthsAgo(10, 1, now), dose: 'booster dose' },
    // Gripe: há 11 meses, então vence em cerca de 1 mês
    { ...base, id: 'demo-r2', profileId: 'demo-p1', vaccineName: 'Influenza Trivalente (Gripe)', diseaseProtection: 'Influenza', appliedDate: daysAgo(335, now), dose: 'single dose' },
    // Febre amarela: dose única, não repete
    { ...base, id: 'demo-r3', profileId: 'demo-p1', vaccineName: 'Febre Amarela (Atenuada)', diseaseProtection: 'Febre amarela', appliedDate: yearsMonthsAgo(6, 0, now), dose: 'single dose' },
    { ...base, id: 'demo-r4', profileId: 'demo-p1', vaccineName: 'Tríplice Viral (SCR)', diseaseProtection: 'Sarampo, caxumba e rubéola', appliedDate: yearsMonthsAgo(12, 0, now), dose: 'dose 2' },
    { ...base, id: 'demo-r5', profileId: 'demo-p1', vaccineName: 'Hepatite B (Recombinante)', diseaseProtection: 'Hepatite B', appliedDate: yearsMonthsAgo(8, 0, now), dose: 'booster dose' },
    { ...base, id: 'demo-r6', profileId: 'demo-p2', vaccineName: 'Poliomielite Inativada (VIP)', diseaseProtection: 'Poliomielite', appliedDate: yearsMonthsAgo(2, 6, now), dose: 'dose 2' },
    { ...base, id: 'demo-r7', profileId: 'demo-p2', vaccineName: 'Tríplice Viral (SCR)', diseaseProtection: 'Sarampo, caxumba e rubéola', appliedDate: yearsMonthsAgo(2, 2, now), dose: 'dose 1' },
  ];
  return { profiles, records };
}
