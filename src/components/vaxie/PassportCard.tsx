import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Cake, GlobeHemisphereWest, IdentificationCard } from '@phosphor-icons/react';
import { Avatar } from '../../ds';

export interface PassportCardProps {
  name: string;
  age: number;
  birthDate: string;
  country: string;
  documentId: string;
  avatarUrl?: string;
  qrPayload: string;
}

export const PassportCard: React.FC<PassportCardProps> = ({
  name,
  age,
  birthDate,
  country,
  documentId,
  avatarUrl,
  qrPayload,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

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
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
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
        <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-0.01em' }}>
          {name}, {age}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Cake size={18} weight="regular" />
            <span>{birthDate}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <GlobeHemisphereWest size={18} weight="regular" />
            <span>{country}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <IdentificationCard size={18} weight="regular" />
            <span>{documentId}</span>
          </div>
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
            <img src={qrDataUrl} alt={`QR Code de ${name}`} style={{ width: '100%', height: '100%' }} />
          ) : null}
        </div>
      </div>
    </div>
  );
};
