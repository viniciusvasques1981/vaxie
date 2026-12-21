import type { PetSpecies, VaccineReferenceInfo, VaxieProfile } from '../types/vaxie';

/** Perfil de animal de estimação (cão ou gato). Perfis sem `species` são pessoas. */
export const isPet = (p?: Pick<VaxieProfile, 'species'> | null): boolean => Boolean(p?.species);

export const SPECIES_LABEL: Record<PetSpecies, string> = { dog: 'Cão', cat: 'Gato' };

export interface PetVaccineReference extends VaccineReferenceInfo {
  species: PetSpecies[];
  /** Essencial para a espécie (WSAVA) ou opcional, conforme o risco e a região. */
  essential: boolean;
}

const SRC = {
  wsava: 'https://wsava.org/wp-content/uploads/2024/07/WSAVA-VC-Guidelines-2024-Portuguese.pdf',
  raiva: 'https://www.gov.br/saude/pt-br/campanhas-da-saude/2022/Raiva/acesse-as-pecas/folder.pdf',
} as const;

const VET_NOTE = 'Aplicada por médico-veterinário';
const CARE = 'Consulte o rótulo e o médico-veterinário. Em caso de reação depois da vacina, procure atendimento veterinário.';

/**
 * Banco de vacinas de pets. Só entra o que uma fonte citada afirma; o intervalo e a escolha do produto
 * são definidos pelo médico-veterinário. O conteúdo não foi revisado por profissional veterinário.
 */
export const PET_VACCINE_REFERENCES: PetVaccineReference[] = [
  {
    id: 'pet-dog-poli',
    name: 'Polivalente canina (V8/V10)',
    manufacturer: VET_NOTE,
    summary:
      'Vacina múltipla dos cães. As vacinas essenciais da WSAVA protegem contra cinomose, adenovírus canino e parvovírus. V8 e V10 são nomes comerciais e a composição depende do produto, então confira o rótulo. Filhotes recebem várias doses, a cada 2 a 4 semanas, e a última com 16 semanas ou mais. O reforço é definido pelo veterinário; na prática brasileira costuma ser anual, enquanto a WSAVA indica revacinar as essenciais em intervalos de 3 anos ou mais.',
    protectsAgainst: ['Cinomose', 'Hepatite infecciosa canina', 'Parvovirose', 'Parainfluenza', 'Leptospirose'],
    sideEffects: CARE,
    source: 'WSAVA (diretrizes de vacinação, 2024) e prática veterinária no Brasil',
    sourceUrl: SRC.wsava,
    species: ['dog'],
    essential: true,
  },
  {
    id: 'pet-cat-poli',
    name: 'Polivalente felina (V3/V4/V5)',
    manufacturer: VET_NOTE,
    summary:
      'Vacina múltipla dos gatos. A V3 protege contra panleucopenia, rinotraqueíte e calicivirose; a V4 acrescenta a clamidiose e a V5, a leucemia felina (FeLV). A escolha cabe ao veterinário, que avalia o risco de exposição. Filhotes recebem várias doses, a cada 2 a 4 semanas, e a última com 16 semanas ou mais. O reforço é definido pelo veterinário; na prática brasileira costuma ser anual, enquanto a WSAVA indica revacinar as essenciais em intervalos de 3 anos ou mais.',
    protectsAgainst: ['Panleucopenia felina', 'Rinotraqueíte felina', 'Calicivirose felina', 'Clamidiose felina (V4 e V5)', 'Leucemia felina (V5)'],
    sideEffects: CARE,
    source: 'WSAVA (diretrizes de vacinação, 2024) e prática veterinária no Brasil',
    sourceUrl: SRC.wsava,
    species: ['cat'],
    essential: true,
  },
  {
    id: 'pet-rabies',
    name: 'Antirrábica canina e felina',
    manufacturer: 'Ministério da Saúde (SUS) ou clínica veterinária',
    summary:
      'A raiva é uma zoonose de alta letalidade. A vacina é indicada a partir dos 3 meses de idade e é gratuita pelo SUS, em campanha anual coordenada pelo Ministério da Saúde e operada pelos municípios. Datas e locais variam: procure a Secretaria Municipal de Saúde.',
    protectsAgainst: ['Raiva'],
    sideEffects:
      'O animal deve estar saudável na hora da vacina. Com diarreia, vômito, mudança de comportamento, em tratamento veterinário ou em recuperação de cirurgia, espere a recuperação. Em caso de reação, procure um veterinário.',
    source: 'Ministério da Saúde (Campanha Nacional de Vacinação contra a Raiva) e Prefeitura de São Paulo',
    sourceUrl: SRC.raiva,
    species: ['dog', 'cat'],
    essential: true,
  },
  {
    id: 'pet-dog-gripe',
    name: 'Gripe canina (Bordetella)',
    manufacturer: VET_NOTE,
    summary:
      'Vacina não essencial: a WSAVA indica escolher as não essenciais conforme a região e o estilo de vida do animal, em conversa com o veterinário. Segundo reportagem com médica-veterinária, o reforço é anual depois do protocolo inicial. Confirme com o seu veterinário.',
    protectsAgainst: ['Gripe canina', 'Bordetella bronchiseptica'],
    sideEffects: CARE,
    source: 'WSAVA (2024) e Correio Braziliense (jan/2026, entrevista com médica-veterinária)',
    sourceUrl: SRC.wsava,
    species: ['dog'],
    essential: false,
  },
  {
    id: 'pet-dog-giardia',
    name: 'Giárdia (cães)',
    manufacturer: VET_NOTE,
    summary:
      'Vacina não essencial contra a giardíase, infecção por protozoário que causa vômito, diarreia e desidratação e pode ser transmitida a humanos. Segundo reportagem com médica-veterinária, o reforço é anual. Confirme com o seu veterinário.',
    protectsAgainst: ['Giardíase'],
    sideEffects: CARE,
    source: 'WSAVA (2024) e Correio Braziliense (jan/2026, entrevista com médica-veterinária)',
    sourceUrl: SRC.wsava,
    species: ['dog'],
    essential: false,
  },
  {
    id: 'pet-cat-felv',
    name: 'Leucemia felina (FeLV)',
    manufacturer: VET_NOTE,
    summary:
      'Já vem na V5; com a V3 ou a V4, é aplicada separada. A WSAVA trata a FeLV como essencial só onde a doença é endêmica, então a indicação depende do risco do gato. O reforço é definido pelo veterinário.',
    protectsAgainst: ['Leucemia felina'],
    sideEffects: CARE,
    source: 'WSAVA (diretrizes de vacinação, 2024) e Petz',
    sourceUrl: SRC.wsava,
    species: ['cat'],
    essential: false,
  },
];

export const petCatalogFor = (species: PetSpecies): PetVaccineReference[] =>
  PET_VACCINE_REFERENCES.filter((r) => r.species.includes(species));

/** Esquema de referência por faixa de idade. As fontes dão faixas, não datas: o veterinário define as datas. */
export interface PetScheduleRow {
  id: string;
  refId: string;
  when: string;
  what: string;
  species: PetSpecies[];
  source: string;
}

export const PET_SCHEDULE: PetScheduleRow[] = [
  {
    id: 'dog-poli-1',
    refId: 'pet-dog-poli',
    when: 'A partir de 6 semanas',
    what: '1ª dose da polivalente. As demais, a cada 2 a 4 semanas, e a última com 16 semanas ou mais.',
    species: ['dog'],
    source: 'WSAVA (2024); Serasa e Gazeta SP',
  },
  {
    id: 'cat-poli-1',
    refId: 'pet-cat-poli',
    when: 'A partir de 6 semanas',
    what: '1ª dose da polivalente. As demais, a cada 2 a 4 semanas, e a última com 16 semanas ou mais.',
    species: ['cat'],
    source: 'WSAVA (2024); Petlove e Serasa',
  },
  {
    id: 'pet-rabies-1',
    refId: 'pet-rabies',
    when: 'A partir de 3 meses',
    what: 'Antirrábica. Gratuita no SUS, na campanha anual do seu município.',
    species: ['dog', 'cat'],
    source: 'Ministério da Saúde (Campanha Nacional de Vacinação contra a Raiva)',
  },
  {
    id: 'pet-annual',
    refId: 'pet-rabies',
    when: 'Todo ano',
    what: 'Reforço da antirrábica e, na prática brasileira, da polivalente. O veterinário define o intervalo.',
    species: ['dog', 'cat'],
    source: 'Ministério da Saúde; Serasa e Gazeta SP; WSAVA indica intervalos de 3 anos ou mais para as essenciais',
  },
];
