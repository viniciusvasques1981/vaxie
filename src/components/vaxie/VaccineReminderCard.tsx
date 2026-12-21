import React from 'react';
import { Info, MagnifyingGlass } from '@phosphor-icons/react';
import { Button, IconButton, ProgressBar, Tag } from '../../ds';
import { useVaxie } from '../../state/vaxieStore';

export type ReminderUrgency = 'expired' | 'warning' | 'ok' | 'single';

export interface VaccineReminderCardProps {
  vaccineName: string;
  /** Dono da vacina, quando a exibição mistura perfis. */
  ownerName?: string;
  urgency: ReminderUrgency;
  progress: number;
  statusText?: string;
  onFindHealthCenter?: () => void;
  onInfoClick?: () => void;
}

const URGENCY_COLORS: Record<ReminderUrgency, string> = {
  expired: 'var(--danger)',
  warning: 'var(--vaxie-amber-400)',
  ok: 'var(--vaxie-teal-500)',
  single: 'var(--muted)',
};

export const VaccineReminderCard: React.FC<VaccineReminderCardProps> = ({
  vaccineName,
  ownerName,
  urgency,
  progress,
  statusText,
  onFindHealthCenter,
  onInfoClick,
}) => {
  const { t } = useVaxie();
  return (
  <article className="vx-container">
    <div className="vx-row">
      <h3 className="vx-heading is-grow">{t(vaccineName)}</h3>
      {ownerName ? <Tag tone="ambition">{ownerName}</Tag> : null}
      <IconButton
        variant="ghost"
        label={t('Sobre {name}', { name: t(vaccineName) })}
        icon={<Info size={20} />}
        onClick={onInfoClick}
      />
    </div>
    <ProgressBar
      value={Math.max(4, Math.min(100, progress))}
      label={false}
      ariaLabel={`${t(vaccineName)}: ${statusText ?? ''}`}
      color={URGENCY_COLORS[urgency]}
      fluid
      animate={false}
    />
    <div className="vx-row">
      <span className="vx-caption is-grow">{statusText}</span>
      {urgency === 'expired' && onFindHealthCenter ? (
        <Button variant="primary" icon={<MagnifyingGlass size={18} />} iconPosition="start" onClick={onFindHealthCenter}>
          {t("Buscar posto")}
        </Button>
      ) : null}
    </div>
  </article>
  );
};
