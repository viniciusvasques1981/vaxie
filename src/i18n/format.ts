import type { Locale } from './translations';

const INTL_TAG: Record<Locale, string> = { pt: 'pt-BR', en: 'en', es: 'es' };

/** Data ISO (AAAA-MM-DD) no formato do idioma; devolve o texto original se não for uma data válida. */
export function formatDate(iso: string, locale: Locale): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return iso;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(INTL_TAG[locale], { year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

export function intlTag(locale: Locale): string {
  return INTL_TAG[locale];
}
