/**
 * Primeira data em que a vacina pôde ser aplicada no Brasil (registro na Anvisa ou primeira aplicação),
 * por vacina de referência. Só entram vacinas em que há uma data inequívoca e fonte oficial ou
 * jornalística de referência; vacina fora daqui não gera aviso. Serve para avisar sobre datas
 * impossíveis, nunca para bloquear o registro (a pessoa pode ter tomado no exterior).
 */
export interface Availability {
  /** AAAA-MM-DD */
  from: string;
  source: string;
}

export const FIRST_AVAILABLE_BR: Record<string, Availability> = {
  'ref-covid': {
    from: '2021-01-17',
    source: 'Primeira aplicação no Brasil, após o uso emergencial aprovado pela Anvisa em 17/01/2021.',
  },
  'ref-dng': {
    from: '2023-03-02',
    source: 'Anvisa: registro da Qdenga (Takeda) pela Resolução RE 661, de 02/03/2023.',
  },
  'ref-dng-butantan': {
    from: '2025-11-26',
    source: 'Anvisa: aprovação da Butantan-DV em 26/11/2025 (registro publicado em 08/12/2025).',
  },
  'ref-vvsr': {
    from: '2024-04-01',
    source: 'Anvisa: registro da Abrysvo (Pfizer) para gestantes, publicado em 01/04/2024.',
  },
};
