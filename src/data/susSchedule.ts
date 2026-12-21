import type { SusVaccineItem, VaccineReferenceInfo } from '../types/vaxie';
import { PET_VACCINE_REFERENCES } from './petVaccines';

/**
 * Calendário Nacional de Vacinação (PNI / SUS — Ministério da Saúde)
 * Cobertura gratuita por ciclo de vida: Criança, Adolescente, Adulto, Gestante e Idoso.
 */
export const SUS_PNI_SCHEDULE: SusVaccineItem[] = [
  {
    id: 'sus-bcg',
    pniCode: 'PNI-01',
    name: 'BCG',
    disease: 'Formas graves de Tuberculose',
    lifeStages: ['child'],
    dosesDescription: 'Dose única ao nascer',
    notes: 'Disponível gratuitamente nas maternidades e UBS.',
  },
  {
    id: 'sus-hepb',
    pniCode: 'PNI-02',
    name: 'Hepatite B (Recombinante)',
    disease: 'Hepatite B',
    lifeStages: ['child', 'adolescent', 'adult', 'pregnant', 'elderly'],
    dosesDescription: 'Esquema de 3 doses (ou ao nascer + Pentavalente)',
    notes: 'Proteção de longo prazo; gratuita em qualquer UBS para todas as idades.',
  },
  {
    id: 'sus-penta',
    pniCode: 'PNI-03',
    name: 'Pentavalente (DTP+Hib+HB)',
    disease: 'Difteria, Tétano, Coqueluche, Haemophilus B, Hepatite B',
    lifeStages: ['child'],
    dosesDescription: '3 doses (2, 4 e 6 meses)',
    notes: 'Essencial no primeiro ano de vida do bebê.',
  },
  {
    id: 'sus-vip',
    pniCode: 'PNI-04',
    name: 'Poliomielite (VIP)',
    disease: 'Poliomielite (Paralisia Infantil)',
    lifeStages: ['child'],
    dosesDescription: '3 doses (2, 4 e 6 meses) + reforço aos 15 meses',
    notes: 'Esquema atualizado do PNI com vacina inativada.',
  },
  {
    id: 'sus-pneumo10',
    pniCode: 'PNI-05',
    name: 'Pneumocócica 10-valente',
    disease: 'Pneumonia, Otite, Meningite pneumocócica',
    lifeStages: ['child'],
    dosesDescription: '2 doses (2 e 4 meses) + reforço aos 12 meses',
    notes: 'Proteção infantil contra infecções respiratórias graves.',
  },
  {
    id: 'sus-meningoc',
    pniCode: 'PNI-06',
    name: 'Meningocócica C / ACWY',
    disease: 'Meningite meningocócica',
    lifeStages: ['child', 'adolescent'],
    dosesDescription: '3 e 5 meses + reforço 12 meses; ACWY aos 11–14 anos',
    notes: 'Gratuita no SUS para crianças e adolescentes.',
  },
  {
    id: 'sus-yf',
    pniCode: 'PNI-07',
    name: 'Febre Amarela (Atenuada)',
    disease: 'Febre Amarela',
    lifeStages: ['child', 'adult', 'elderly'],
    dosesDescription: '9 meses + reforço aos 4 anos (ou dose única em adultos)',
    validityMonths: 120,
    notes: 'Exigida (CIVP) para diversos destinos internacionais.',
  },
  {
    id: 'sus-scr',
    pniCode: 'PNI-08',
    name: 'Tríplice Viral (SCR)',
    disease: 'Sarampo, Caxumba e Rubéola',
    lifeStages: ['child', 'adolescent', 'adult'],
    dosesDescription: '12 meses + Tetra Viral aos 15 meses; até 2 doses em adultos',
    validityMonths: 180,
    notes: 'Fundamental para viajantes e profissionais de saúde.',
  },
  {
    id: 'sus-hpv',
    pniCode: 'PNI-09',
    name: 'HPV Quadrivalente',
    disease: 'Papilomavírus Humano (HPV)',
    lifeStages: ['adolescent'],
    dosesDescription: 'Dose única (9 a 14 anos)',
    notes: 'Prevenção de cânceres associados ao HPV.',
  },
  {
    id: 'sus-dt',
    pniCode: 'PNI-10',
    name: 'Dupla Adulto (dT) / dTpa',
    disease: 'Difteria, Tétano e Coqueluche',
    lifeStages: ['adolescent', 'adult', 'pregnant', 'elderly'],
    dosesDescription: 'Reforço a cada 10 anos (dTpa em toda gestação)',
    validityMonths: 120,
    notes: 'Reforço periódico obrigatório para manter proteção.',
  },
  {
    id: 'sus-flu',
    pniCode: 'PNI-11',
    name: 'Influenza (Gripe)',
    disease: 'Influenza A e B',
    lifeStages: ['child', 'pregnant', 'elderly', 'adult'],
    dosesDescription: 'Dose anual em campanha nacional',
    validityMonths: 12,
    notes: 'Prioritária para idosos, gestantes, crianças e profissionais de saúde.',
  },
  {
    id: 'sus-covid',
    pniCode: 'PNI-12',
    name: 'COVID-19',
    disease: 'SARS-CoV-2 (COVID-19)',
    lifeStages: ['child', 'adolescent', 'adult', 'pregnant', 'elderly'],
    dosesDescription: 'Reforço periódico conforme grupos prioritários do PNI',
    validityMonths: 12,
    notes: 'Disponível gratuitamente nas UBS.',
  },
  {
    id: 'sus-pneumo23',
    pniCode: 'PNI-13',
    name: 'Pneumocócica 23-valente (VPP23)',
    disease: 'Infecções pneumocócicas em idosos',
    lifeStages: ['elderly'],
    dosesDescription: 'Dose para 60+ institucionalizados/acamados + reforço em 5 anos',
    validityMonths: 60,
    notes: 'Essencial para clínicas e casas de repouso de idosos.',
  },
];

/** Fontes oficiais do Governo Federal usadas no banco de vacinas. */
const SRC = {
  cnv2026:
    'https://www.gov.br/saude/pt-br/composicao/svsa/pni/calendario-tecnico/instrucao-normativa-que-instrui-o-calendario-nacional-de-vacinacao-2026',
  crie: 'https://www.gov.br/saude/pt-br/vacinacao/manuais',
  dengueButantan:
    'https://www.gov.br/saude/pt-br/vacinacao/publicacoes/guia-tecnico-operacional-da-vacina-dengue-atenuada-do-instituto-butantan',
  vsr: 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/v/vsr/publicacoes/estrategia-de-vacinacao-contra-o-virus-sincicial-respiratorio-em-gestantes',
  viajantes: 'https://www.gov.br/saude/pt-br/vacinacao/viajantes',
  raiva:
    'https://www.gov.br/saude/pt-br/composicao/saps/notas-tecnicas-e-informativas/nota-informativa-no-3-2024-cimvac-cgesco-desco-saps-ms',
} as const;

export const VACCINE_REFERENCES: VaccineReferenceInfo[] = [
  {
    id: 'ref-bcg',
    name: 'BCG',
    manufacturer: 'FAP / Ministério da Saúde (SUS)',
    summary:
      'Aplicada ao nascer em dose única, protege recém-nascidos contra as formas graves e disseminadas da tuberculose (como meningite tuberculosa) e oferece efeito protetor contra hanseníase.',
    protectsAgainst: ['Tuberculose grave', 'Meningite tuberculosa', 'Hanseníase'],
    sideEffects: 'Pequena lesão/cicatriz vacinal no braço direito faz parte da resposta esperada.',
    source: 'Ministério da Saúde (PNI 2026)',
    sourceUrl: SRC.cnv2026,
  },
  {
    id: 'ref-hepb',
    name: 'Hepatite B (Recombinante)',
    manufacturer: 'Instituto Butantan / Fiocruz (SUS)',
    summary:
      'Previne a infecção pelo vírus da hepatite B e, indiretamente, da hepatite D, protegendo o fígado contra hepatite crônica, cirrose e câncer hepático ao longo de toda a vida.',
    protectsAgainst: ['Hepatite B', 'Hepatite D'],
    sideEffects: 'Dor leve no local da aplicação ou febre baixa nas primeiras 24h.',
    source: 'OMS / Ministério da Saúde (PNI 2026)',
    sourceUrl: SRC.cnv2026,
  },
  {
    id: 'ref-penta',
    name: 'Penta (DTP+Hib+HB)',
    manufacturer: 'Bio-Manguinhos / Fiocruz (SUS)',
    summary:
      'Vacina combinada aplicada aos 2, 4 e 6 meses que protege o bebê de uma só vez contra cinco doenças graves: difteria, tétano, coqueluche, Haemophilus influenzae b e hepatite B.',
    protectsAgainst: ['Difteria', 'Tétano', 'Coqueluche', 'Haemophilus influenzae b', 'Hepatite B'],
    sideEffects: 'Vermelhidão local, irritabilidade ou febre baixa nas primeiras 48h.',
    source: 'Ministério da Saúde (PNI 2026)',
    sourceUrl: SRC.cnv2026,
  },
  {
    id: 'ref-vip',
    name: 'Poliomielite Inativada (VIP)',
    manufacturer: 'Bio-Manguinhos / Sanofi (SUS)',
    summary:
      'Vacina injetável segura que impede a paralisia infantil (poliomielite), aplicada aos 2, 4 e 6 meses com reforços aos 15 meses e aos 4 anos.',
    protectsAgainst: ['Poliomielite (Paralisia Infantil)'],
    sideEffects: 'Sensibilidade leve no local da injeção.',
    source: 'OMS / Ministério da Saúde (PNI 2026)',
    sourceUrl: SRC.cnv2026,
  },
  {
    id: 'ref-pneumo',
    name: 'Pneumocócica 20-valente / 10-valente',
    manufacturer: 'Pfizer / Bio-Manguinhos (SUS)',
    summary:
      'Protege crianças e idosos vulneráveis contra infecções invasivas causadas pela bactéria pneumococo, reduzindo casos de pneumonia, meningite e otite média.',
    protectsAgainst: ['Pneumonia pneumocócica', 'Meningite pneumocócica', 'Sepse', 'Otite'],
    sideEffects: 'Dor ou inchaço leve no local e febrícula passageira.',
    source: 'Ministério da Saúde (PNI 2026)',
    sourceUrl: SRC.cnv2026,
  },
  {
    id: 'ref-meningo',
    name: 'Meningocócica C / ACWY',
    manufacturer: 'Funed / GSK / Pfizer / Sanofi (SUS)',
    summary:
      'Previne a doença meningocócica invasiva (meningite e meningococcemia), de evolução rápida e grave, protegendo bebês (C e ACWY aos 12 meses) e adolescentes (ACWY aos 11 anos).',
    protectsAgainst: ['Meningite meningocócica A, C, W-135 e Y'],
    sideEffects: 'Dor local ou dor de cabeça leve por 1–2 dias.',
    source: 'Ministério da Saúde (PNI 2026)',
    sourceUrl: SRC.cnv2026,
  },
  {
    id: 'ref-yf',
    name: 'Febre Amarela (Atenuada)',
    manufacturer: 'Bio-Manguinhos / Fiocruz (SUS)',
    summary:
      'Vacina de vírus vivo atenuado que protege contra a febre amarela. Aplicada aos 9 meses com reforço aos 4 anos (ou dose única em adultos), permite emitir o Certificado Internacional (CIVP).',
    protectsAgainst: ['Febre Amarela Urbana', 'Febre Amarela Silvestre'],
    sideEffects: 'Dor leve no local, febre baixa ou mal-estar passageiro entre o 3º e 7º dia.',
    source: 'OMS (WHO) / Ministério da Saúde (PNI 2026)',
    sourceUrl: SRC.cnv2026,
  },
  {
    id: 'ref-scr',
    name: 'Tríplice Viral (SCR)',
    manufacturer: 'Bio-Manguinhos / Fiocruz · MSD',
    summary:
      'Imunizante combinado contra sarampo, caxumba e rubéola (incluindo prevenção da síndrome da rubéola congênita), essencial na infância, adolescência e para adultos e profissionais de saúde.',
    protectsAgainst: ['Sarampo', 'Caxumba', 'Rubéola'],
    sideEffects: 'Febre baixa ou exantema leve após 7–12 dias.',
    source: 'OMS / Ministério da Saúde (PNI 2026)',
    sourceUrl: SRC.cnv2026,
  },
  {
    id: 'ref-hpv',
    name: 'HPV4 (Quadrivalente)',
    manufacturer: 'Instituto Butantan / MSD (SUS)',
    summary:
      'Aplicada em dose única dos 9 aos 14 anos pelo SUS, previne infecções pelo papilomavírus humano associadas a câncer de colo do útero, ânus, pênis, garganta e verrugas genitais.',
    protectsAgainst: ['Papilomavírus Humano (HPV 6, 11, 16 e 18)'],
    sideEffects: 'Dor local leve ou tontura passageira logo após a aplicação.',
    source: 'OMS / Ministério da Saúde (PNI 2026)',
    sourceUrl: SRC.cnv2026,
  },
  {
    id: 'ref-dng',
    name: 'DNG4 (Dengue)',
    manufacturer: 'Takeda (SUS)',
    summary:
      'Vacina da Takeda em esquema de 2 doses, com intervalo mínimo de 3 meses, para adolescentes de 10 a 14 anos pelo SUS. Reduz o risco de dengue sintomática e de hospitalizações pelos quatro sorotipos (1, 2, 3 e 4). É de vírus vivo atenuado: contraindicada na gestação, na amamentação e em menores de 4 anos ou a partir de 60 anos.',
    protectsAgainst: ['Dengue (sorotipos 1, 2, 3 e 4)'],
    sideEffects: 'Dor no local, dor de cabeça ou mal-estar leve por 1–3 dias.',
    source: 'Ministério da Saúde (PNI 2026)',
    sourceUrl: SRC.cnv2026,
  },
  {
    id: 'ref-tdap',
    name: 'Dupla Adulto (dT) / dTpa',
    manufacturer: 'Instituto Butantan / GSK / Sanofi',
    summary:
      'Protege contra difteria, tétano e coqueluche acelular. Requer reforço a cada 10 anos na vida adulta e uma dose de dTpa em toda gestação (a partir da 20ª semana) para proteger o bebê.',
    protectsAgainst: ['Difteria', 'Tétano', 'Coqueluche (Pertussis)'],
    sideEffects: 'Vermelhidão ou dor local leve.',
    source: 'OMS / Ministério da Saúde (PNI 2026)',
    sourceUrl: SRC.cnv2026,
  },
  {
    id: 'ref-vvsr',
    name: 'Vírus Sincicial Respiratório (VVSR)',
    manufacturer: 'Pfizer (Abrysvo)',
    summary:
      'Aplicada na gestante a partir da 28ª semana gestacional para transferir anticorpos ao bebê e prevenir bronquiolite, pneumonia e hospitalizações nos primeiros meses de vida.',
    protectsAgainst: ['Bronquiolite por VSR', 'Pneumonia viral no recém-nascido'],
    sideEffects: 'Dor leve no braço ou fadiga passageira.',
    source: 'Ministério da Saúde (PNI 2026)',
    sourceUrl: SRC.vsr,
  },
  {
    id: 'ref-flu',
    name: 'Influenza Trivalente (Gripe)',
    manufacturer: 'Instituto Butantan (SUS)',
    summary:
      'Vacina atualizada anualmente para as cepas de gripe circulantes, prevenindo formas graves e pneumonias em crianças, gestantes, idosos e adultos.',
    protectsAgainst: ['Influenza A (H1N1)', 'Influenza A (H3N2)', 'Influenza B'],
    sideEffects: 'Sensibilidade no braço por 24–48h, febrícula rara.',
    source: 'OMS / Ministério da Saúde (PNI 2026)',
    sourceUrl: SRC.cnv2026,
  },
  {
    id: 'ref-covid',
    name: 'COVID-19',
    manufacturer: 'Pfizer / Moderna / Fiocruz',
    summary:
      'Protege contra formas graves, internações e complicações da COVID-19 (SARS-CoV-2), com esquema infantil e reforços semestrais/anuais para idosos e gestantes.',
    protectsAgainst: ['SARS-CoV-2 (COVID-19)', 'Síndrome Respiratória Aguda Grave'],
    sideEffects: 'Dor local, fadiga leve ou dor de cabeça por 1–2 dias.',
    source: 'OMS / Ministério da Saúde (PNI 2026)',
    sourceUrl: SRC.cnv2026,
  },
  {
    id: 'ref-dng-butantan',
    name: 'Dengue atenuada (Butantan-DV)',
    manufacturer: 'Instituto Butantan (SUS)',
    summary:
      'Vacina nacional de dose única contra os quatro sorotipos da dengue. No SUS é indicada para pessoas de 15 a 59 anos, com ampliação gradual da oferta; começou pelos trabalhadores da Atenção Primária. Adolescentes de 10 a 14 anos seguem com a vacina da Takeda.',
    protectsAgainst: ['Dengue (sorotipos 1, 2, 3 e 4)'],
    sideEffects: 'Reações esperadas e orientações de segurança estão na Nota Técnica 26/2026 do Ministério da Saúde.',
    source: 'Ministério da Saúde (Guia técnico-operacional da vacina dengue do Butantan, 2026)',
    sourceUrl: SRC.dengueButantan,
  },
  {
    id: 'ref-rota',
    name: 'Rotavírus humano (VRH, oral)',
    manufacturer: 'Conforme laboratório produtor (SUS)',
    summary:
      'Vacina oral de vírus atenuado que previne a diarreia aguda causada por rotavírus. São 2 doses, aos 2 e aos 4 meses: a 1ª pode ser dada de 1 mês e 15 dias até 11 meses e 29 dias, e a 2ª de 3 meses e 15 dias até 23 meses e 29 dias.',
    protectsAgainst: ['Diarreia aguda por rotavírus'],
    sideEffects:
      'Adiar se a criança estiver com gastroenterite aguda. Não repetir a dose se ela regurgitar ou vomitar após a vacina. Contraindicada com histórico de intussuscepção ou malformação gastrointestinal não corrigida.',
    source: 'Ministério da Saúde (PNI 2026)',
    sourceUrl: SRC.cnv2026,
  },
  {
    id: 'ref-hepa',
    name: 'Hepatite A (inativada)',
    manufacturer: 'Conforme laboratório produtor (SUS)',
    summary:
      'Dose única aos 15 meses para prevenir a infecção pelo vírus da hepatite A. Quem perdeu essa idade pode receber 1 dose o mais breve possível, e ela segue disponível na rede pública até 4 anos, 11 meses e 29 dias. Não é indicada para menores de 12 meses.',
    protectsAgainst: ['Hepatite A'],
    sideEffects: 'O calendário oficial não detalha eventos adversos; consulte a bula e o profissional de saúde.',
    source: 'Ministério da Saúde (PNI 2026)',
    sourceUrl: SRC.cnv2026,
  },
  {
    id: 'ref-vzv',
    name: 'Varicela (catapora)',
    manufacturer: 'Conforme laboratório produtor (SUS)',
    summary:
      'Vacina de vírus atenuado em 2 doses, aos 15 meses e aos 4 anos, para crianças sem histórico da doença. Também é indicada a trabalhadores de saúde em qualquer idade e a povos indígenas a partir de 15 meses; a partir de 60 anos a indicação é avaliada caso a caso.',
    protectsAgainst: ['Varicela (catapora)'],
    sideEffects: 'O calendário oficial não detalha eventos adversos; consulte a bula e o profissional de saúde.',
    source: 'Ministério da Saúde (PNI 2026)',
    sourceUrl: SRC.cnv2026,
  },
  {
    id: 'ref-dtp',
    name: 'DTP (tríplice bacteriana, reforços)',
    manufacturer: 'Conforme laboratório produtor (SUS)',
    summary:
      'Reforços contra difteria, tétano e coqueluche depois do esquema de 3 doses da Penta: o 1º aos 15 meses e o 2º aos 4 anos. Em caso de atraso, os reforços podem ser dados até 6 anos, 11 meses e 29 dias, com 6 meses de intervalo.',
    protectsAgainst: ['Difteria', 'Tétano', 'Coqueluche (Pertussis)'],
    sideEffects: 'O calendário oficial não detalha eventos adversos da DTP; consulte a bula e o profissional de saúde.',
    source: 'Ministério da Saúde (PNI 2026)',
    sourceUrl: SRC.cnv2026,
  },
  {
    id: 'ref-scrv',
    name: 'Tetraviral (SCRV)',
    manufacturer: 'Conforme laboratório produtor (SUS)',
    summary:
      'Combina a proteção da tríplice viral com a da varicela. No calendário 2026 é usada quando a varicela monovalente está indisponível, e duas doses contam como esquema completo contra sarampo, caxumba, rubéola e varicela. Também é indicada na 1ª e 2ª doses quando não há tríplice viral livre de proteínas do leite.',
    protectsAgainst: ['Sarampo', 'Caxumba', 'Rubéola', 'Varicela (catapora)'],
    sideEffects: 'O calendário oficial não detalha eventos adversos; consulte a bula e o profissional de saúde.',
    source: 'Ministério da Saúde (PNI 2026)',
    sourceUrl: SRC.cnv2026,
  },
  {
    id: 'ref-pneumo23',
    name: 'Pneumocócica 23-valente (VPP23)',
    manufacturer: 'Conforme laboratório produtor (CRIE/SUS)',
    summary:
      'Vacina polissacarídica contra o pneumococo, disponível nos Centros de Referência para Imunobiológicos Especiais (CRIE) para pessoas com indicação especial, após avaliação clínica. No calendário 2026, idosos de 60 a 84 anos acamados ou institucionalizados e todos a partir de 85 anos passam a receber a pneumocócica 20-valente.',
    protectsAgainst: ['Pneumonia pneumocócica', 'Meningite pneumocócica', 'Doença pneumocócica invasiva'],
    sideEffects: 'Consulte a bula e a equipe do CRIE; o manual detalha as indicações e as precauções.',
    source: 'Ministério da Saúde (Manual do CRIE, 6ª edição)',
    sourceUrl: SRC.crie,
  },
  {
    id: 'ref-dtpa-crie',
    name: 'DTPa, Penta acelular e Hexa acelular (CRIE)',
    manufacturer: 'Conforme laboratório produtor (CRIE/SUS)',
    summary:
      'Versões acelulares das vacinas contra difteria, tétano e coqueluche, que nas combinações incluem também Hib, hepatite B e poliomielite. São usadas em situações especiais, como evento adverso grave após a Penta de células inteiras, sempre com avaliação e encaminhamento ao CRIE.',
    protectsAgainst: ['Difteria', 'Tétano', 'Coqueluche (Pertussis)', 'Haemophilus influenzae b', 'Hepatite B', 'Poliomielite (Paralisia Infantil)'],
    sideEffects: 'Consulte a bula e a equipe do CRIE; o manual detalha as indicações e as precauções.',
    source: 'Ministério da Saúde (Manual do CRIE, 6ª edição)',
    sourceUrl: SRC.crie,
  },
  {
    id: 'ref-hib',
    name: 'Haemophilus influenzae b (Hib, conjugada)',
    manufacturer: 'Conforme laboratório produtor (CRIE/SUS)',
    summary:
      'Protege contra as doenças invasivas causadas pela bactéria Haemophilus influenzae tipo b. Na rotina, já vem na Penta; nos CRIE é oferecida isoladamente a pessoas com condições especiais, após avaliação clínica.',
    protectsAgainst: ['Haemophilus influenzae b', 'Meningite por Hib'],
    sideEffects: 'Consulte a bula e a equipe do CRIE; o manual detalha as indicações e as precauções.',
    source: 'Ministério da Saúde (Manual do CRIE, 6ª edição)',
    sourceUrl: SRC.crie,
  },
  {
    id: 'ref-dt',
    name: 'Dupla infantil (DT)',
    manufacturer: 'Conforme laboratório produtor (CRIE/SUS)',
    summary:
      'Protege contra difteria e tétano sem o componente da coqueluche. Está disponível nos CRIE para crianças em que a vacina com o componente pertussis é contraindicada, após avaliação clínica.',
    protectsAgainst: ['Difteria', 'Tétano'],
    sideEffects: 'Consulte a bula e a equipe do CRIE; o manual detalha as indicações e as precauções.',
    source: 'Ministério da Saúde (Manual do CRIE, 6ª edição)',
    sourceUrl: SRC.crie,
  },
  {
    id: 'ref-raiva',
    name: 'Raiva (inativada)',
    manufacturer: 'Conforme laboratório produtor (SUS)',
    summary:
      'O SUS fornece a vacina antirrábica humana para a profilaxia antes e depois de uma exposição ao vírus, por exemplo após mordedura ou arranhadura de animal. A indicação e o esquema de doses são definidos pelo serviço de saúde, que avalia o tipo de exposição e o animal envolvido.',
    protectsAgainst: ['Raiva humana'],
    sideEffects: 'Consulte a bula e o serviço de saúde que fará a avaliação.',
    source: 'Ministério da Saúde (Nota Informativa 3/2024 e protocolo de profilaxia da raiva)',
    sourceUrl: SRC.raiva,
  },
];

/** Código do PNI de cada vacina do banco, para ligar o registro à linha do tempo. */
export const REFERENCE_PNI_CODE: Record<string, string> = {
  'ref-bcg': 'PNI-01',
  'ref-hepb': 'PNI-02',
  'ref-penta': 'PNI-03',
  'ref-vip': 'PNI-04',
  'ref-pneumo': 'PNI-05',
  'ref-meningo': 'PNI-06',
  'ref-yf': 'PNI-07',
  'ref-scr': 'PNI-08',
  'ref-hpv': 'PNI-09',
  'ref-tdap': 'PNI-10',
  'ref-flu': 'PNI-11',
  'ref-covid': 'PNI-12',
  'ref-pneumo23': 'PNI-13',
  'ref-rota': 'PNI-14',
  'ref-hepa': 'PNI-15',
  'ref-vzv': 'PNI-16',
  'ref-dng': 'PNI-17',
  'ref-dng-butantan': 'PNI-17',
  'ref-vvsr': 'PNI-18',
  'ref-dtp': 'PNI-10',
  'ref-scrv': 'PNI-08',
};

/** Nomes usados no calendário (linha do tempo) que apontam para o item do banco. */
const NAME_TO_REFERENCE_ID: Record<string, string> = {
  BCG: 'ref-bcg',
  'Hepatite B': 'ref-hepb',
  'Penta (DTP+Hib+HB)': 'ref-penta',
  'Poliomielite inativada (VIP)': 'ref-vip',
  'Rotavírus humano': 'ref-rota',
  'Pneumocócica 20-valente': 'ref-pneumo',
  'Pneumocócica 10-valente': 'ref-pneumo',
  'Meningocócica C': 'ref-meningo',
  'Meningocócica ACWY': 'ref-meningo',
  'Meningite meningocócica ACWY': 'ref-meningo',
  'Influenza trivalente': 'ref-flu',
  'COVID-19': 'ref-covid',
  'Febre Amarela': 'ref-yf',
  'Tríplice viral (SCR)': 'ref-scr',
  DTP: 'ref-dtp',
  Varicela: 'ref-vzv',
  'Hepatite A': 'ref-hepa',
  HPV4: 'ref-hpv',
  'DNG4 (Dengue)': 'ref-dng',
  'Dengue (Butantan-DV)': 'ref-dng-butantan',
  'dT (Dupla adulto)': 'ref-tdap',
  'dT (ou dTpa p/ saúde)': 'ref-tdap',
  dTpa: 'ref-tdap',
  'Vírus Sincicial Respiratório (VVSR)': 'ref-vvsr',
};

function normalizeName(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

/**
 * Acha o item do banco para um nome de vacina: primeiro o apelido do calendário,
 * depois o nome exato e por fim o nome contido no outro. Sem acerto, devolve undefined.
 */
export function resolveVaccineReference(name: string): VaccineReferenceInfo | undefined {
  // Vacinas de pets: só por nome exato, para não cruzar com o banco humano.
  const petName = normalizeName(name);
  const pet = PET_VACCINE_REFERENCES.find((r) => normalizeName(r.name) === petName);
  if (pet) return pet;
  const byAlias = NAME_TO_REFERENCE_ID[name];
  if (byAlias) return VACCINE_REFERENCES.find((r) => r.id === byAlias);
  const n = normalizeName(name);
  if (!n) return undefined;
  return (
    VACCINE_REFERENCES.find((r) => normalizeName(r.name) === n) ??
    VACCINE_REFERENCES.find((r) => {
      const rn = normalizeName(r.name);
      return rn.includes(n) || n.includes(rn);
    })
  );
}
