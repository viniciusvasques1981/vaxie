/**
 * Esquema de doses por vacina de referência (ids de `VACCINE_REFERENCES`), usado para sugerir a dose no registro.
 * Só entra aqui o que a descrição oficial do banco de vacinas afirma (calendário 2026 do PNI, Ministério da Saúde).
 * Vacina sem regra aqui não recebe sugestão: o campo fica como a pessoa deixou.
 *
 * - `single`: dose única (ou dose anual a cada campanha).
 * - `series`: esquema de `doses` doses; depois dele, o que vier é reforço.
 * - `periodic`: 1ª dose e, nas seguintes, reforço.
 */
export type DoseRule = { kind: 'single' } | { kind: 'series'; doses: number } | { kind: 'periodic' };

export const DOSE_RULES: Record<string, DoseRule> = {
  'ref-bcg': { kind: 'single' }, // "Aplicada ao nascer em dose única"
  'ref-hpv': { kind: 'single' }, // "dose única dos 9 aos 14 anos pelo SUS"
  'ref-dng-butantan': { kind: 'single' }, // "dose única"
  'ref-hepa': { kind: 'single' }, // "Dose única aos 15 meses"
  'ref-flu': { kind: 'single' }, // dose anual em campanha
  'ref-penta': { kind: 'series', doses: 3 }, // 2, 4 e 6 meses
  'ref-vip': { kind: 'series', doses: 3 }, // 2, 4 e 6 meses, depois reforços
  'ref-rota': { kind: 'series', doses: 2 }, // 2 doses
  'ref-dng': { kind: 'series', doses: 2 }, // 2 doses
  'ref-vzv': { kind: 'series', doses: 2 }, // 15 meses e 4 anos
  'ref-scrv': { kind: 'series', doses: 2 }, // duas doses = esquema completo
  'ref-tdap': { kind: 'periodic' }, // reforço a cada 10 anos
  'ref-covid': { kind: 'periodic' }, // esquema e reforços periódicos
  'ref-pneumo23': { kind: 'periodic' }, // reforço em 5 anos
  'pet-dog-poli': { kind: 'series', doses: 3 }, // filhote: 6, 10 e 14 semanas, depois reforço (Serasa, Correio Braziliense)
  'pet-rabies': { kind: 'periodic' }, // 1ª dose a partir de 3 meses; depois, reforço anual
};
