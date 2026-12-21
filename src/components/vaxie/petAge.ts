type Translate = (key: string, vars?: Record<string, string | number>) => string;

/** Idade do pet em semanas (até 3 meses), meses (até 2 anos) ou anos, para a carteira e o esquema. */
export function petAgeLabel(birthDate: string, t: Translate, now: Date = new Date()): string {
  const b = new Date(birthDate);
  if (Number.isNaN(b.getTime())) return '';
  const days = Math.max(0, Math.floor((now.getTime() - b.getTime()) / 86_400_000));
  if (days < 91) {
    const w = Math.max(1, Math.floor(days / 7));
    return t(w === 1 ? '{n} semana' : '{n} semanas', { n: w });
  }
  const months = Math.floor(days / 30.4375);
  if (months < 24) return t(months === 1 ? '{n} mês' : '{n} meses', { n: months });
  const years = Math.floor(days / 365.25);
  return t(years === 1 ? '{n} ano' : '{n} anos', { n: years });
}
