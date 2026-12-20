import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Cake,
  GlobeHemisphereWest,
  IdentificationCard,
  ShieldPlus,
} from '@phosphor-icons/react';
import { Avatar } from '../../ds';

export interface PassportCardProps {
  name: string;
  age: number;
  birthDate: string;
  country: string;
  documentId: string;
  cnsNumber?: string;
  bloodType?: string;
  avatarUrl?: string;
  qrPayload: string;
}

function formatBrDate(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return iso;
  return `${m[3]}/${m[2]}/${m[1]}`;
}

function formatCountryBr(country: string): string {
  if (country.toLowerCase() === 'brazil') return 'Brasil';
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
  qrPayload,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const brDate = useMemo(() => formatBrDate(birthDate), [birthDate]);
  const brCountry = useMemo(() => formatCountryBr(country), [country]);
  const cnsDisplay = cnsNumber?.trim() || 'Não informado';
  const barcodeBars = useMemo(() => buildBarcodeBars(cnsDisplay), [cnsDisplay]);
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(qrPayload, {
      width: 96,
      margin: 1,
      color: { dark: '#142626', light: '#FFFFFF' },
    }).then((url) => {
      if (active) setQrDataUrl(url);
    });
    return () => {
      active = false;
    };
  }, [qrPayload]);

  return (
    <article className="vx-container is-brand">
      {/* Cabeçalho unificado Vaxie + SUS */}
      <div className="vx-row">
        <Avatar name={name} initials={initials} src={avatarUrl} size="lg" />
        <div className="is-grow">
          <h2 className="vx-heading">
            {name}, {age}
          </h2>
          <p className="vx-caption">Carteira Digital · Sistema Único de Saúde</p>
        </div>
        {bloodType ? <span className="vx-badge-on-brand">{bloodType}</span> : null}
      </div>

      {/* Prioridade: Código de barras do Cartão Nacional de Saúde (CNS / SUS) */}
      <div className="vx-inner">
        <div className="vx-row">
          <span className="vx-label is-grow" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ShieldPlus size={16} weight="fill" />
            <span>CNS · Cartão SUS</span>
          </span>
          <span className="vx-caption">Disque 136</span>
        </div>
        <span className="vx-heading" style={{ letterSpacing: '0.04em' }}>
          {cnsDisplay}
        </span>
        {cnsNumber ? (
          <svg
            className="vx-barcode"
            viewBox="0 0 110 26"
            preserveAspectRatio="none"
            aria-label={`Código de barras CNS ${cnsDisplay}`}
          >
            {barcodeBars.map((b, idx) => (
              <rect key={idx} x={b.x} y={1} width={b.w} height={24} fill="currentColor" />
            ))}
          </svg>
        ) : (
          <p className="vx-caption">
            Adicione o número do CNS no perfil para gerar o código de barras do SUS.
          </p>
        )}
      </div>

      {/* Dados civis + QR Code Vaxie */}
      <div className="vx-row">
        <div className="vx-stack is-grow">
          <span className="vx-fact">
            <Cake size={17} /> {brDate}
          </span>
          <span className="vx-fact">
            <GlobeHemisphereWest size={17} /> {brCountry}
          </span>
          <span className="vx-fact">
            <IdentificationCard size={17} /> CPF: {documentId}
          </span>
        </div>
        <div className="vx-qr">
          {qrDataUrl ? <img src={qrDataUrl} alt={`QR Code de ${name}`} width="100%" height="100%" /> : null}
        </div>
      </div>

      <p className="vx-caption">
        Uso pessoal e intransferível · Válido em todo o território nacional
      </p>
    </article>
  );
};
