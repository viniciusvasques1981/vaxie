import React from 'react';
import { Clock, EnvelopeSimple, MapPin, Phone } from '@phosphor-icons/react';
import { Button, IconButton, Tag } from '../../ds';
import { useVaxie } from '../../state/vaxieStore';
import type { PlaceKind } from '../../types/vaxie';
import type { OpenStatus } from '../../services/healthCenterService';

export interface HealthCenterCardProps {
  name: string;
  address: string;
  distanceLabel: string;
  source?: 'sus' | 'google' | 'osm';
  kind?: PlaceKind;
  popular?: boolean;
  /** Turnos de atendimento já traduzidos, ex.: "Manhã, Tarde". */
  hours?: string;
  status?: OpenStatus;
  onMapClick?: () => void;
  onEmailClick?: () => void;
  onPhoneClick?: () => void;
}

const KIND_TAG: Record<PlaceKind, (popular?: boolean) => string> = {
  ubs: () => 'UBS · SUS',
  upa: () => 'UPA / Pronto atendimento',
  hospital: () => 'Hospital',
  farmacia: (popular) => (popular ? 'Farmácia do Povo' : 'Farmácia'),
};

const STATUS_LABEL: Record<OpenStatus, string> = {
  open: 'Aberta agora',
  closed: 'Fechada agora',
  unknown: 'Horário não informado',
};

const STATUS_COLOR: Record<OpenStatus, string> = {
  open: 'var(--status-ok-fg)',
  closed: 'var(--status-alert-fg)',
  unknown: 'var(--status-watch-fg)',
};

export const HealthCenterCard: React.FC<HealthCenterCardProps> = ({
  name,
  address,
  distanceLabel,
  source,
  kind = 'ubs',
  popular,
  hours,
  status,
  onMapClick,
  onEmailClick,
  onPhoneClick,
}) => {
  const { t } = useVaxie();
  return (
  <article className="vx-container">
    <div className="vx-row">
      <div className="is-grow">
        <h3 className="vx-heading">{t(name)}</h3>
        <p className="vx-caption">{t(address)}</p>
      </div>
      {source === 'sus' ? <Tag tone="neutral">{t(KIND_TAG[kind](popular))}</Tag> : null}
    </div>
    {hours || status ? (
      <p className="vx-caption">
        <Clock size={14} aria-hidden="true" color={status ? STATUS_COLOR[status] : undefined} />{' '}
        {status ? <strong>{t(STATUS_LABEL[status])}</strong> : null}
        {status && hours ? ' · ' : null}
        {hours ? t('Atendimento: {shifts}', { shifts: hours }) : null}
      </p>
    ) : null}
    <div className="vx-row">
      <span className="vx-caption is-grow">{distanceLabel}</span>
      {onMapClick ? (
        <Button variant="secondary" icon={<MapPin size={18} />} iconPosition="start" onClick={onMapClick}>
          {t("Mapa")}
        </Button>
      ) : null}
      {onPhoneClick ? (
        <IconButton variant="secondary" label={t('Ligar para {name}', { name })} icon={<Phone size={20} />} onClick={onPhoneClick} />
      ) : null}
      {onEmailClick ? (
        <IconButton
          variant="secondary"
          label={t('Enviar e-mail para {name}', { name })}
          icon={<EnvelopeSimple size={20} />}
          onClick={onEmailClick}
        />
      ) : null}
    </div>
  </article>
  );
};
