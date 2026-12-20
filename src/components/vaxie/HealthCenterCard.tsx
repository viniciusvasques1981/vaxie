import React from 'react';
import { EnvelopeSimple, MapPin, Phone } from '@phosphor-icons/react';
import { Button, IconButton, Tag } from '../../ds';

export interface HealthCenterCardProps {
  name: string;
  address: string;
  distanceLabel: string;
  source?: 'sus' | 'google' | 'osm';
  onMapClick?: () => void;
  onEmailClick?: () => void;
  onPhoneClick?: () => void;
}

export const HealthCenterCard: React.FC<HealthCenterCardProps> = ({
  name,
  address,
  distanceLabel,
  source,
  onMapClick,
  onEmailClick,
  onPhoneClick,
}) => (
  <article className="vx-container">
    <div className="vx-row">
      <div className="is-grow">
        <h3 className="vx-heading">{name}</h3>
        <p className="vx-caption">{address}</p>
      </div>
      {source === 'sus' ? <Tag tone="neutral">UBS · SUS</Tag> : null}
    </div>
    <div className="vx-row">
      <span className="vx-caption is-grow">{distanceLabel}</span>
      {onMapClick ? (
        <Button variant="secondary" icon={<MapPin size={18} />} iconPosition="start" onClick={onMapClick}>
          Mapa
        </Button>
      ) : null}
      {onPhoneClick ? (
        <IconButton variant="secondary" label={`Ligar para ${name}`} icon={<Phone size={20} />} onClick={onPhoneClick} />
      ) : null}
      {onEmailClick ? (
        <IconButton
          variant="secondary"
          label={`Enviar e-mail para ${name}`}
          icon={<EnvelopeSimple size={20} />}
          onClick={onEmailClick}
        />
      ) : null}
    </div>
  </article>
);
