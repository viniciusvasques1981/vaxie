/**
 * Regras de recorrência de reforço, por vacina de referência (ids de `VACCINE_REFERENCES`).
 * Só entra aqui o que o banco de vacinas do app já cita como oficial (Ministério da Saúde / PNI).
 * O usuário pode sobrescrever a regra em cada registro ("Repetir a cada").
 */
export interface BoosterRule {
  refId: string;
  months: number;
  basis: string;
}

export const BOOSTER_RULES: BoosterRule[] = [
  { refId: 'ref-tdap', months: 120, basis: 'Ministério da Saúde (PNI): reforço de dT/dTpa a cada 10 anos na vida adulta.' },
  { refId: 'ref-flu', months: 12, basis: 'Ministério da Saúde (PNI): dose anual em campanha nacional.' },
  { refId: 'ref-pneumo23', months: 60, basis: 'Ministério da Saúde (PNI): reforço em 5 anos para idosos 60+ institucionalizados ou acamados.' },
  // Pets: prática veterinária brasileira (Serasa, Gazeta SP, Correio Braziliense) e campanha anual do Ministério da Saúde.
  // A WSAVA indica intervalos de 3 anos ou mais para as essenciais; o veterinário define, e a pessoa pode sobrescrever.
  { refId: 'pet-dog-poli', months: 12, basis: 'Prática veterinária brasileira: reforço anual. WSAVA: intervalos de 3 anos ou mais para as essenciais.' },
  { refId: 'pet-cat-poli', months: 12, basis: 'Prática veterinária brasileira: reforço anual. WSAVA: intervalos de 3 anos ou mais para as essenciais.' },
  { refId: 'pet-rabies', months: 12, basis: 'Ministério da Saúde: campanha anual de vacinação antirrábica de cães e gatos.' },
  { refId: 'pet-dog-gripe', months: 12, basis: 'Reforço anual após o protocolo inicial (Correio Braziliense, jan/2026).' },
  { refId: 'pet-dog-giardia', months: 12, basis: 'Reforço anual (Correio Braziliense, jan/2026).' },
];

/**
 * Vacinas que as pessoas costumam esperar como periódicas, mas que não repetem por padrão.
 * Febre amarela: dose única em adultos (PNI) e certificado válido por toda a vida desde 2016 (OMS/RSI).
 */
export const NO_RECURRENCE_NOTES: Record<string, string> = {
  'ref-yf':
    'Febre amarela é dose única em adultos pelo PNI, e o certificado internacional vale por toda a vida desde 2016 (OMS). Reforço só por indicação médica; defina em "Repetir a cada" se for o seu caso.',
};

/** Opções do campo "Repetir a cada" no registro. `auto` usa a regra da vacina; 0 = não repete. */
export const REPEAT_OPTIONS = [
  { id: 'auto', months: undefined, label: 'Automático' },
  { id: '0', months: 0, label: 'Não repete' },
  { id: '6', months: 6, label: '6 meses' },
  { id: '12', months: 12, label: '1 ano' },
  { id: '60', months: 60, label: '5 anos' },
  { id: '120', months: 120, label: '10 anos' },
] as const;
