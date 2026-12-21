/**
 * Fontes oficiais de saúde do viajante e a lista da OMS de países com risco de febre amarela.
 *
 * Origem dos dados: OMS, International Travel and Health, "Countries with risk of yellow fever
 * transmission and countries requiring yellow fever vaccination", 18/nov/2022 (revisado em 3/jan/2023),
 * que é a edição publicada em who.int/travel-advice em dez/2026. A lista abaixo traz os países que a
 * extração do PDF devolveu como "em risco". O que NÃO está aqui não prova ausência de risco nem de exigência.
 * As exigências de entrada (CIVP) não são reproduzidas: mudam com frequência e variam pela origem do viajante.
 */
export const YF_LIST_SOURCE = {
  label: 'OMS, lista de países com risco de febre amarela',
  updatedAt: '2022-11-18',
  revisedAt: '2023-01-03',
  url: 'https://www.who.int/travel-advice',
};

/** ISO 3166-1 alfa-2 dos países da lista da OMS (Argentina e outros: risco apenas em parte do território). */
export const YF_RISK_ISO2: ReadonlySet<string> = new Set([
  'AO', 'AR', 'BJ', 'BO', 'BR', 'BF', 'BI', 'CM', 'CF', 'TD', 'CO', 'CG', 'CI', 'CD', 'EC', 'GQ', 'ET',
  'GF', 'GA', 'GM', 'GH', 'GN', 'GW', 'GY', 'KE', 'LR', 'ML', 'MR', 'NE', 'NG', 'PA', 'PY', 'PE', 'SN',
  'SL', 'SS', 'SD', 'SR', 'TG', 'TT', 'UG', 'VE',
]);

export interface TravelSourceLink {
  id: 'anvisa-list' | 'anvisa-civp' | 'who' | 'cdc' | 'iata';
  title: string;
  description: string;
  url: string;
  /** Data da informação na fonte (AAAA-MM-DD). Ausente: consulta ao vivo, sem data fixa. */
  updatedAt?: string;
}

export const TRAVEL_SOURCE_LINKS: TravelSourceLink[] = [
  {
    id: 'anvisa-list',
    title: 'Anvisa: países que exigem o CIVP de febre amarela',
    description: 'Lista em PDF para viajantes do Brasil.',
    url: 'https://www.gov.br/anvisa/pt-br/assuntos/paf/certificado-internacional-de-vacinacao/arquivos/lista-simplificada-de-paises-que-exigem-o-civp-febre-amarela',
    updatedAt: '2022-12-05',
  },
  {
    id: 'anvisa-civp',
    title: 'Emitir o CIVP (gov.br)',
    description: 'Certificado Internacional de Vacinação ou Profilaxia.',
    url: 'https://www.gov.br/pt-br/servicos/obter-o-certificado-internacional-de-vacinacao-e-profilaxia',
  },
  {
    id: 'who',
    title: 'OMS: International Travel and Health',
    description: 'Exigências e recomendações por país.',
    url: 'https://www.who.int/travel-advice',
    updatedAt: '2022-11-19',
  },
  {
    id: 'cdc',
    title: "CDC: Travelers' Health",
    description: 'Vacinas, alertas e surtos por destino.',
    url: 'https://wwwnc.cdc.gov/travel',
  },
  {
    id: 'iata',
    title: 'IATA Travel Centre (Timatic)',
    description: 'Documentos exigidos na entrada, consulta comercial.',
    url: 'https://www.iatatravelcentre.com/',
  },
];

/** Vacinas de rotina que o CDC pede em dia antes de qualquer viagem. */
export const ROUTINE_BEFORE_TRAVEL = ['Tríplice Viral (SCR)', 'Tdap', 'Poliomielite', 'Influenza', 'COVID-19'];
