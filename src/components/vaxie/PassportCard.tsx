import React, { useMemo } from 'react';
import {
  Cake,
  Drop,
  GlobeHemisphereWest,
  IdentificationCard,
  ShieldPlus,
} from '@phosphor-icons/react';
import { Avatar } from '../../ds';
import { initialsOf } from './VaxieAvatarField';
import { useVaxie } from '../../state/vaxieStore';
import { formatDate } from '../../i18n/format';

export interface PassportCardProps {
  name: string;
  age: number;
  birthDate: string;
  country: string;
  documentId: string;
  cnsNumber?: string;
  bloodType?: string;
  avatarUrl?: string;
}

function formatCountry(country: string, t: (key: string) => string): string {
  const key = country.trim().toLowerCase();
  if (key === 'brazil' || key === 'brasil') return t('Brasil');
  return country;
}

function buildBarcodeBars(code: string): { x: number; w: number }[] {
  const digits = code.replace(/\D/g, '') || '704208716350001';
  const bars: { x: number; w: number }[] = [];
  let x = 2;
  for (let i = 0; i < digits.length; i++) {
    const d = Number(digits[i]);
    const w1 = (d % 3) + 1.5;
    const gap1 = ((d + 1) % 2) + 1.2;
    const w2 = ((d + 2) % 2) + 1.2;
    const gap2 = (d % 2) + 1.5;
    bars.push({ x, w: w1 });
    x += w1 + gap1;
    bars.push({ x, w: w2 });
    x += w2 + gap2;
  }
  return bars;
}

export const PassportCard: React.FC<PassportCardProps> = ({
  name,
  age,
  birthDate,
  country,
  documentId,
  cnsNumber,
  bloodType,
  avatarUrl,
}) => {
  const { t } = useVaxie();
  const { locale } = useVaxie();
  const brDate = useMemo(() => formatDate(birthDate, locale), [birthDate, locale]);
  const brCountry = useMemo(() => formatCountry(country, t), [country, t]);
  const cnsDisplay = cnsNumber?.trim() || t('Não informado');
  const barcodeBars = useMemo(() => buildBarcodeBars(cnsDisplay), [cnsDisplay]);
  const initials = initialsOf(name);

  return (
    <article className="vx-container is-brand is-passport">
      {/* Cabeçalho unificado Vaxie + SUS */}
      <div className="vx-row">
        <Avatar name={name} initials={initials} src={avatarUrl} size="lg" />
        <div className="is-grow">
          <h2 className="vx-heading">
            {name}, {age}
          </h2>
          <p className="vx-caption">{t("Carteira Digital · Sistema Único de Saúde")}</p>
        </div>
      </div>

      {/* Prioridade: Código de barras do Cartão Nacional de Saúde (CNS / SUS) */}
      <div className="vx-inner">
        <div className="vx-row">
          <span className="vx-label has-icon is-grow">
            <ShieldPlus size={16} weight="fill" />
            <span>{t("CNS · Cartão SUS")}</span>
          </span>
          <span className="vx-caption">{t("Disque 136")}</span>
        </div>
        <span className="vx-heading is-tracked">
          {cnsDisplay}
        </span>
        {cnsNumber ? (
          <svg
            className="vx-barcode"
            viewBox="0 0 110 26"
            preserveAspectRatio="none"
            aria-label={t('Código de barras CNS {code}', { code: cnsDisplay })}
          >
            {barcodeBars.map((b, idx) => (
              <rect key={idx} x={b.x} y={1} width={b.w} height={24} fill="currentColor" />
            ))}
          </svg>
        ) : (
          <p className="vx-caption">
            {t("Adicione o número do CNS no perfil para gerar o código de barras do SUS.")}
          </p>
        )}
      </div>

      {/* Dados civis */}
      <div className="vx-row">
        <div className="vx-stack is-grow">
          <span className="vx-fact">
            <Cake size={17} /> {brDate}
          </span>
          <span className="vx-fact">
            <GlobeHemisphereWest size={17} /> {brCountry}
          </span>
          <span className="vx-fact">
            <IdentificationCard size={17} /> {t("CPF:")} {documentId?.trim() || t('Não informado')}
          </span>
          <span className="vx-fact">
            <Drop size={17} /> {t("Tipo sanguíneo:")} {bloodType?.trim() || t('Não informado')}
          </span>
        </div>
      </div>
    </article>
  );
};
