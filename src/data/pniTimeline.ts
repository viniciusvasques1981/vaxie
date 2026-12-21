import type { LifeStage } from '../types/vaxie';

export interface PniTimelineVaccine {
  name: string;
  dose: string;
  disease: string;
  pniCode?: string;
  note?: string;
}

export interface PniTimelineMilestone {
  id: string;
  ageLabel: string;
  stage: LifeStage;
  stageLabel: string;
  minMonths: number;
  maxMonths: number;
  vaccines: PniTimelineVaccine[];
}

/**
 * Calendário Nacional de Vacinação 2026 (PNI / SUS — Ministério da Saúde)
 * Linha do tempo completa do nascimento à terceira idade + ciclo da gestante.
 */
export const PNI_TIMELINE_2026: PniTimelineMilestone[] = [
  {
    id: 'pni-birth',
    ageLabel: 'Ao nascer',
    stage: 'child',
    stageLabel: 'Criança',
    minMonths: 0,
    maxMonths: 1,
    vaccines: [
      { name: 'Hepatite B', dose: '1 dose', disease: 'Hepatite B e hepatite D', pniCode: 'PNI-02' },
      { name: 'BCG', dose: 'Dose única', disease: 'Formas graves de tuberculose e efeito protetor contra hanseníase', pniCode: 'PNI-01' },
    ],
  },
  {
    id: 'pni-2m',
    ageLabel: '2 meses',
    stage: 'child',
    stageLabel: 'Criança',
    minMonths: 2,
    maxMonths: 2,
    vaccines: [
      { name: 'Penta (DTP+Hib+HB)', dose: '1ª dose', disease: 'Difteria, tétano, coqueluche, H. influenzae b e hepatite B', pniCode: 'PNI-03' },
      { name: 'Poliomielite inativada (VIP)', dose: '1ª dose', disease: 'Poliomielite (paralisia infantil)', pniCode: 'PNI-04' },
      { name: 'Rotavírus humano', dose: '1ª dose', disease: 'Gastrenterite viral causada por rotavírus', pniCode: 'PNI-14' },
      { name: 'Pneumocócica 20-valente', dose: '1ª dose', disease: 'Doenças pneumocócicas invasivas', pniCode: 'PNI-05' },
    ],
  },
  {
    id: 'pni-3m',
    ageLabel: '3 meses',
    stage: 'child',
    stageLabel: 'Criança',
    minMonths: 3,
    maxMonths: 3,
    vaccines: [
      { name: 'Meningocócica C', dose: '1ª dose', disease: 'Doenças meningocócicas (sorogrupo C)', pniCode: 'PNI-06' },
    ],
  },
  {
    id: 'pni-4m',
    ageLabel: '4 meses',
    stage: 'child',
    stageLabel: 'Criança',
    minMonths: 4,
    maxMonths: 4,
    vaccines: [
      { name: 'Penta (DTP+Hib+HB)', dose: '2ª dose', disease: 'Difteria, tétano, coqueluche, H. influenzae b e hepatite B', pniCode: 'PNI-03' },
      { name: 'Poliomielite inativada (VIP)', dose: '2ª dose', disease: 'Poliomielite (paralisia infantil)', pniCode: 'PNI-04' },
      { name: 'Rotavírus humano', dose: '2ª dose', disease: 'Gastrenterite viral causada por rotavírus', pniCode: 'PNI-14' },
      { name: 'Pneumocócica 10-valente', dose: '2ª dose', disease: 'Doenças pneumocócicas invasivas', pniCode: 'PNI-05' },
    ],
  },
  {
    id: 'pni-5m',
    ageLabel: '5 meses',
    stage: 'child',
    stageLabel: 'Criança',
    minMonths: 5,
    maxMonths: 5,
    vaccines: [
      { name: 'Meningocócica C', dose: '2ª dose', disease: 'Doenças meningocócicas (sorogrupo C)', pniCode: 'PNI-06' },
    ],
  },
  {
    id: 'pni-6m',
    ageLabel: '6 meses',
    stage: 'child',
    stageLabel: 'Criança',
    minMonths: 6,
    maxMonths: 6,
    vaccines: [
      { name: 'Penta (DTP+Hib+HB)', dose: '3ª dose', disease: 'Difteria, tétano, coqueluche, H. influenzae b e hepatite B', pniCode: 'PNI-03' },
      { name: 'Poliomielite inativada (VIP)', dose: '3ª dose', disease: 'Poliomielite (paralisia infantil)', pniCode: 'PNI-04' },
      { name: 'Influenza trivalente', dose: '1ª dose', disease: 'Influenza (gripe)', pniCode: 'PNI-11' },
      { name: 'COVID-19', dose: '1ª dose', disease: 'Formas graves da COVID-19', pniCode: 'PNI-12' },
      { name: 'Febre Amarela', dose: '1 dose (6 a 8 meses)', disease: 'Febre amarela', pniCode: 'PNI-07', note: 'Casos excepcionais / área de risco' },
    ],
  },
  {
    id: 'pni-7m',
    ageLabel: '7 meses',
    stage: 'child',
    stageLabel: 'Criança',
    minMonths: 7,
    maxMonths: 8,
    vaccines: [
      { name: 'COVID-19', dose: '2ª dose', disease: 'Formas graves da COVID-19', pniCode: 'PNI-12' },
    ],
  },
  {
    id: 'pni-9m',
    ageLabel: '9 meses',
    stage: 'child',
    stageLabel: 'Criança',
    minMonths: 9,
    maxMonths: 11,
    vaccines: [
      { name: 'COVID-19', dose: '3ª dose', disease: 'Formas graves da COVID-19', pniCode: 'PNI-12' },
      { name: 'Febre Amarela', dose: '1 dose', disease: 'Febre amarela', pniCode: 'PNI-07' },
    ],
  },
  {
    id: 'pni-12m',
    ageLabel: '12 meses (1 ano)',
    stage: 'child',
    stageLabel: 'Criança',
    minMonths: 12,
    maxMonths: 14,
    vaccines: [
      { name: 'Pneumocócica 20-valente', dose: '1 dose de reforço', disease: 'Doenças pneumocócicas invasivas', pniCode: 'PNI-05' },
      { name: 'Meningocócica ACWY', dose: '1 dose', disease: 'Doenças meningocócicas (A, C, W-135 e Y)', pniCode: 'PNI-06' },
      { name: 'Tríplice viral (SCR)', dose: '1ª dose', disease: 'Sarampo, caxumba e rubéola', pniCode: 'PNI-08' },
    ],
  },
  {
    id: 'pni-15m',
    ageLabel: '15 meses',
    stage: 'child',
    stageLabel: 'Criança',
    minMonths: 15,
    maxMonths: 47,
    vaccines: [
      { name: 'DTP', dose: '1ª dose reforço', disease: 'Difteria, tétano e coqueluche', pniCode: 'PNI-10' },
      { name: 'Poliomielite inativada (VIP)', dose: '1ª dose reforço', disease: 'Poliomielite (paralisia infantil)', pniCode: 'PNI-04' },
      { name: 'Tríplice viral (SCR)', dose: '2ª dose', disease: 'Sarampo, caxumba e rubéola', pniCode: 'PNI-08' },
      { name: 'Varicela', dose: '1ª dose', disease: 'Varicela (catapora)', pniCode: 'PNI-16' },
      { name: 'Hepatite A', dose: '1 dose', disease: 'Hepatite A', pniCode: 'PNI-15' },
    ],
  },
  {
    id: 'pni-4y',
    ageLabel: '4 anos',
    stage: 'child',
    stageLabel: 'Criança',
    minMonths: 48,
    maxMonths: 59,
    vaccines: [
      { name: 'DTP', dose: '2ª dose reforço', disease: 'Difteria, tétano e coqueluche', pniCode: 'PNI-10' },
      { name: 'Poliomielite inativada (VIP)', dose: '2ª dose reforço', disease: 'Poliomielite (paralisia infantil)', pniCode: 'PNI-04' },
      { name: 'Varicela', dose: '2ª dose', disease: 'Varicela (catapora)', pniCode: 'PNI-16' },
      { name: 'Febre Amarela', dose: '1 dose reforço', disease: 'Febre amarela', pniCode: 'PNI-07' },
    ],
  },
  {
    id: 'pni-5y',
    ageLabel: '5 anos',
    stage: 'child',
    stageLabel: 'Criança',
    minMonths: 60,
    maxMonths: 107,
    vaccines: [
      { name: 'Pneumocócica 20-valente', dose: '1 dose', disease: 'Doenças pneumocócicas invasivas', pniCode: 'PNI-05', note: 'Povos indígenas sem histórico vacinal' },
    ],
  },
  {
    id: 'pni-9y',
    ageLabel: '9 anos',
    stage: 'child',
    stageLabel: 'Criança',
    minMonths: 108,
    maxMonths: 119,
    vaccines: [
      { name: 'HPV4', dose: '1 dose', disease: 'Infecções por papilomavírus humano (HPV)', pniCode: 'PNI-09' },
    ],
  },
  {
    id: 'pni-10y',
    ageLabel: '10 anos',
    stage: 'adolescent',
    stageLabel: 'Adolescente',
    minMonths: 120,
    maxMonths: 131,
    vaccines: [
      { name: 'DNG4 (Dengue)', dose: '2 doses', disease: 'Dengue (sorotipos 1, 2, 3 e 4)', pniCode: 'PNI-17' },
    ],
  },
  {
    id: 'pni-11y',
    ageLabel: '11 anos',
    stage: 'adolescent',
    stageLabel: 'Adolescente',
    minMonths: 132,
    maxMonths: 167,
    vaccines: [
      { name: 'Meningite meningocócica ACWY', dose: '1 dose', disease: 'Doenças meningocócicas (A, C, W-135 e Y)', pniCode: 'PNI-06' },
    ],
  },
  {
    id: 'pni-14y',
    ageLabel: '14 a 23 anos',
    stage: 'adolescent',
    stageLabel: 'Adolescente / Jovem',
    minMonths: 168,
    maxMonths: 287,
    vaccines: [
      { name: 'dT (Dupla adulto)', dose: '3ª dose reforço (aos 14 anos)', disease: 'Difteria e tétano', pniCode: 'PNI-10' },
      { name: 'HPV4', dose: '1 dose (se em atraso até 14a)', disease: 'Papilomavírus humano', pniCode: 'PNI-09' },
      { name: 'Hepatite B', dose: '3 doses (conforme histórico)', disease: 'Hepatite B e hepatite D', pniCode: 'PNI-02' },
      { name: 'Tríplice viral (SCR)', dose: '2 doses (conforme histórico)', disease: 'Sarampo, caxumba e rubéola', pniCode: 'PNI-08' },
      { name: 'Febre Amarela', dose: '1 dose (conforme histórico)', disease: 'Febre amarela', pniCode: 'PNI-07' },
      { name: 'Dengue (Butantan-DV)', dose: 'Dose única (ampliação gradual)', disease: 'Dengue (sorotipos 1, 2, 3 e 4)', pniCode: 'PNI-17', note: 'A partir de 15 anos; a oferta começou pelos trabalhadores da Atenção Primária' },
    ],
  },
  {
    id: 'pni-24y',
    ageLabel: '24 anos',
    stage: 'adolescent',
    stageLabel: 'Jovem',
    minMonths: 288,
    maxMonths: 299,
    vaccines: [
      { name: 'dT (ou dTpa p/ saúde)', dose: '4ª dose reforço', disease: 'Difteria e tétano', pniCode: 'PNI-10' },
      { name: 'Dengue (Butantan-DV)', dose: 'Dose única (ampliação gradual)', disease: 'Dengue (sorotipos 1, 2, 3 e 4)', pniCode: 'PNI-17', note: 'A oferta começou pelos trabalhadores da Atenção Primária' },
    ],
  },
  {
    id: 'pni-adult',
    ageLabel: '25 a 59 anos',
    stage: 'adult',
    stageLabel: 'Adulto',
    minMonths: 300,
    maxMonths: 719,
    vaccines: [
      { name: 'Hepatite B', dose: '3 doses (conforme histórico)', disease: 'Hepatite B e hepatite D', pniCode: 'PNI-02' },
      { name: 'dT (Dupla adulto)', dose: '3 doses + reforço a cada 10 anos', disease: 'Difteria e tétano', pniCode: 'PNI-10' },
      { name: 'Febre Amarela', dose: '1 dose', disease: 'Febre amarela', pniCode: 'PNI-07' },
      { name: 'Tríplice viral (SCR)', dose: '2 doses (até 29a) / 1 dose (30–59a)', disease: 'Sarampo, caxumba e rubéola', pniCode: 'PNI-08' },
      { name: 'Varicela', dose: '2 doses (trab. saúde / indígenas)', disease: 'Varicela (catapora)', pniCode: 'PNI-16' },
      { name: 'Pneumocócica 20-valente', dose: '1 dose (povos indígenas)', disease: 'Doenças pneumocócicas invasivas', pniCode: 'PNI-05' },
      { name: 'Dengue (Butantan-DV)', dose: 'Dose única (ampliação gradual)', disease: 'Dengue (sorotipos 1, 2, 3 e 4)', pniCode: 'PNI-17', note: 'Até 59 anos; a oferta começou pelos trabalhadores da Atenção Primária' },
    ],
  },
  {
    id: 'pni-elderly',
    ageLabel: '60+ anos',
    stage: 'elderly',
    stageLabel: 'Idoso (Terceira Idade)',
    minMonths: 720,
    maxMonths: 1500,
    vaccines: [
      { name: 'Influenza trivalente', dose: '1 dose anual por temporada', disease: 'Influenza (gripe)', pniCode: 'PNI-11' },
      { name: 'COVID-19', dose: '1 dose semestral', disease: 'Formas graves da COVID-19', pniCode: 'PNI-12' },
      { name: 'Hepatite B', dose: '3 doses (conforme histórico)', disease: 'Hepatite B e hepatite D', pniCode: 'PNI-02' },
      { name: 'dT (Dupla adulto)', dose: '3 doses + reforço a cada 10 anos', disease: 'Difteria e tétano', pniCode: 'PNI-10' },
      { name: 'Pneumocócica 20-valente', dose: '1 dose (60–84a acamados/inst. e todos 85+)', disease: 'Doenças pneumocócicas invasivas', pniCode: 'PNI-05' },
      { name: 'Febre Amarela', dose: '1 dose (casos excepcionais)', disease: 'Febre amarela', pniCode: 'PNI-07' },
    ],
  },
  {
    id: 'pni-pregnant',
    ageLabel: 'Gestação (Ao saber / 20ª / 28ª sem.)',
    stage: 'pregnant',
    stageLabel: 'Gestante',
    minMonths: -1,
    maxMonths: -1,
    vaccines: [
      { name: 'Hepatite B', dose: '3 doses (ao saber da gravidez)', disease: 'Hepatite B e hepatite D', pniCode: 'PNI-02' },
      { name: 'dT (Dupla adulto)', dose: '3 doses (ao saber da gravidez)', disease: 'Difteria e tétano', pniCode: 'PNI-10' },
      { name: 'Influenza trivalente', dose: '1 dose por temporada', disease: 'Influenza (gripe)', pniCode: 'PNI-11' },
      { name: 'COVID-19', dose: '1 dose a cada gestação', disease: 'Formas graves da COVID-19', pniCode: 'PNI-12' },
      { name: 'dTpa', dose: '1 dose a partir da 20ª semana', disease: 'Difteria, tétano e coqueluche', pniCode: 'PNI-10' },
      { name: 'Vírus Sincicial Respiratório (VVSR)', dose: '1 dose a partir da 28ª semana', disease: 'Bronquiolite e pneumonia no bebê', pniCode: 'PNI-18' },
      { name: 'Febre Amarela', dose: '1 dose (casos excepcionais)', disease: 'Febre amarela', pniCode: 'PNI-07' },
    ],
  },
];

export function calcAgeMonths(birthDate: string): { years: number; months: number; totalMonths: number } {
  const b = new Date(birthDate);
  if (Number.isNaN(b.getTime())) {
    return { years: 30, months: 0, totalMonths: 360 };
  }
  const now = new Date();
  let totalMonths = (now.getFullYear() - b.getFullYear()) * 12 + (now.getMonth() - b.getMonth());
  if (now.getDate() < b.getDate()) {
    totalMonths -= 1;
  }
  totalMonths = Math.max(0, totalMonths);
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  return { years, months, totalMonths };
}

/** Idade para exibição ("5 meses", "1 ano e 3 meses", "36 anos"), no idioma de `t`. */
export function formatAge(
  age: { years: number; months: number },
  t: (key: string, vars?: Record<string, string | number>) => string,
): string {
  const { years, months } = age;
  if (years === 0) return months === 1 ? t('1 mês') : t('{n} meses', { n: months });
  if (years < 2 && months > 0) {
    return t(months === 1 ? '{y} ano e {m} mês' : '{y} ano e {m} meses', { y: years, m: months });
  }
  return years === 1 ? t('1 ano') : t('{n} anos', { n: years });
}

export function findActiveMilestoneId(totalMonths: number): string {
  const match = PNI_TIMELINE_2026.find(
    (m) => m.minMonths >= 0 && totalMonths >= m.minMonths && totalMonths <= m.maxMonths,
  );
  if (match) return match.id;
  return totalMonths >= 720 ? 'pni-elderly' : 'pni-birth';
}
