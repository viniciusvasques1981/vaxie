import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Cake,
  GlobeHemisphereWest,
  IdentificationCard,
  ShieldPlus,
} from '@phosphor-icons/react';
import { Avatar } from '../../ds';
import { VaxieChoice } from './VaxieChoice';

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
  const [view, setView] = useState<'vaxie' | 'sus'>('vaxie');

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
      width: 112,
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
    <div className="vx-stack">
      <article className="vx-container is-brand">
        {view === 'vaxie' ? (
          <>
            <div className="vx-row">
              <Avatar name={name} initials={initials} src={avatarUrl} size="lg" />
              <div className="is-grow">
                <h2 className="vx-heading">
                  {name}, {age}
                </h2>
                <p className="vx-caption">Carteira digital · PNI / SUS</p>
              </div>
              {bloodType ? <span className="vx-badge-on-brand">{bloodType}</span> : null}
            </div>

            <div className="vx-row">
              <div className="vx-stack is-grow">
                <span className="vx-fact">
                  <Cake size={18} /> {brDate}
                </span>
                <span className="vx-fact">
                  <GlobeHemisphereWest size={18} /> {brCountry}
                </span>
                <span className="vx-fact">
                  <IdentificationCard size={18} /> CPF: {documentId}
                </span>
                {cnsNumber ? (
                  <span className="vx-fact">
                    <ShieldPlus size={18} /> CNS: {cnsNumber}
                  </span>
                ) : null}
              </div>
              <div className="vx-qr">
                {qrDataUrl ? <img src={qrDataUrl} alt={`QR Code de ${name}`} width="100%" height="100%" /> : null}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="vx-row">
              <ShieldPlus size={24} />
              <div className="is-grow">
                <h2 className="vx-heading">Sistema Único de Saúde</h2>
                <p className="vx-caption">Cartão Nacional de Saúde (CNS)</p>
              </div>
              <span className="vx-badge-on-brand">Disque 136</span>
            </div>

            <div className="vx-inner">
              <div className="vx-row">
                <span className="vx-label is-grow">{name.toUpperCase()}</span>
                <span className="vx-caption">Nasc.: {brDate}</span>
              </div>
              <span className="vx-heading">CNS: {cnsDisplay}</span>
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
                <p className="vx-caption">Adicione o número do CNS no perfil para gerar o código de barras.</p>
              )}
            </div>
            <p className="vx-caption">Uso pessoal e intransferível · Válido em todo o território nacional</p>
          </>
        )}
      </article>

      <VaxieChoice
        ariaLabel="Frente da carteira"
        value={view}
        onChange={setView}
        options={[
          { id: 'vaxie', label: 'Carteira Vaxie' },
          { id: 'sus', label: 'Cartão SUS (CNS)' },
        ]}
      />
    </div>
  );
};
