import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Barcode,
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
  const [view, setView] = useState<'vaxie' | 'sus'>('vaxie');

  const brDate = useMemo(() => formatBrDate(birthDate), [birthDate]);
  const brCountry = useMemo(() => formatCountryBr(country), [country]);
  const cnsDisplay = cnsNumber?.trim() || 'Não informado';
  const barcodeBars = useMemo(() => buildBarcodeBars(cnsDisplay), [cnsDisplay]);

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
    <div
      className="vaxie-glass-teal-card"
      style={{
        borderRadius: 20,
        padding: 18,
        color: '#FFFFFF',
        fontFamily: 'var(--font-sans)',
      }}
    >
      {view === 'vaxie' ? (
        <>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              marginBottom: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
              <Avatar
                name={name}
                initials={name
                  .split(' ')
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase() ?? '')
                  .join('')}
                src={avatarUrl}
                size="lg"
              />
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 17,
                    fontWeight: 700,
                    letterSpacing: '-0.01em',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {name}, {age}
                </div>
                <div style={{ fontSize: 11, opacity: 0.86, fontWeight: 500 }}>
                  Carteira Digital · PNI / SUS
                </div>
              </div>
            </div>

            {bloodType ? (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  padding: '4px 9px',
                  borderRadius: 999,
                  background: 'rgba(255, 255, 255, 0.20)',
                  border: '1px solid rgba(255, 255, 255, 0.35)',
                  flexShrink: 0,
                }}
              >
                {bloodType}
              </span>
            ) : null}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <Cake size={17} weight="regular" />
                <span>{brDate}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <GlobeHemisphereWest size={17} weight="regular" />
                <span>{brCountry}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <IdentificationCard size={17} weight="regular" />
                <span>CPF: {documentId}</span>
              </div>
              {cnsNumber ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <ShieldPlus size={17} weight="regular" />
                  <span style={{ fontWeight: 600 }}>CNS: {cnsNumber}</span>
                </div>
              ) : null}
            </div>

            <div
              style={{
                background: '#FFFFFF',
                padding: 6,
                borderRadius: 10,
                width: 96,
                height: 96,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR Code de ${name}`}
                  style={{ width: '100%', height: '100%' }}
                />
              ) : null}
            </div>
          </div>
        </>
      ) : (
        /* Verso: Cartão Nacional de Saúde (SUS / CNS) com código de barras */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              borderBottom: '1px solid rgba(255, 255, 255, 0.22)',
              paddingBottom: 8,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldPlus size={20} weight="fill" color="#FFE6BF" />
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: '0.02em' }}>
                  Sistema Único de Saúde
                </div>
                <div style={{ fontSize: 10.5, opacity: 0.85 }}>
                  Cartão Nacional de Saúde (CNS)
                </div>
              </div>
            </div>
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                padding: '3px 8px',
                borderRadius: 999,
                background: 'rgba(255, 255, 255, 0.16)',
              }}
            >
              Disque 136
            </span>
          </div>

          <div
            style={{
              background: '#FFFFFF',
              color: '#142626',
              borderRadius: 12,
              padding: '10px 12px',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                gap: 8,
                fontSize: 12,
              }}
            >
              <span style={{ fontWeight: 700, textTransform: 'uppercase' }}>{name}</span>
              <span style={{ color: '#4A5F5F', fontWeight: 600 }}>Nasc.: {brDate}</span>
            </div>

            <div
              style={{
                fontSize: 15,
                fontWeight: 800,
                letterSpacing: '0.06em',
                color: '#163D3C',
              }}
            >
              CNS: {cnsDisplay}
            </div>

            {cnsNumber ? (
              <svg
                viewBox="0 0 110 26"
                width="100%"
                height="34"
                preserveAspectRatio="none"
                aria-label={`Código de barras CNS ${cnsDisplay}`}
              >
                {barcodeBars.map((b, idx) => (
                  <rect key={idx} x={b.x} y={1} width={b.w} height={24} fill="#142626" />
                ))}
              </svg>
            ) : (
              <div style={{ fontSize: 11.5, color: '#5A7070', padding: '4px 0' }}>
                Adicione seu número do CNS no perfil para gerar o código de barras.
              </div>
            )}
          </div>

          <div style={{ fontSize: 10.5, opacity: 0.86, textAlign: 'center' }}>
            Cartão de uso pessoal e intransferível · Válido em todo o território nacional
          </div>
        </div>
      )}

      {/* Paginador discreto (Frente Vaxie ↔ Cartão SUS) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          marginTop: 14,
        }}
      >
        {(
          [
            { id: 'vaxie', label: 'Carteira Vaxie' },
            { id: 'sus', label: 'Cartão SUS (CNS)' },
          ] as const
        ).map((item) => {
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              className="vaxie-chip-hit"
              onClick={() => setView(item.id)}
              style={{
                height: 26,
                padding: '0 10px',
                borderRadius: 999,
                border: active
                  ? '1px solid rgba(255, 255, 255, 0.7)'
                  : '1px solid rgba(255, 255, 255, 0.25)',
                background: active ? 'rgba(255, 255, 255, 0.24)' : 'transparent',
                color: '#FFFFFF',
                fontFamily: 'var(--font-sans)',
                fontSize: 10.5,
                fontWeight: active ? 700 : 500,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                cursor: 'pointer',
              }}
            >
              {item.id === 'sus' ? <Barcode size={13} weight="bold" /> : null}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
