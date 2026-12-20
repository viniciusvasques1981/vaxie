import React from 'react';
import { Info, MagnifyingGlass } from '@phosphor-icons/react';
import { Button, IconButton, ProgressBar } from '../../ds';

export type ReminderUrgency = 'expired' | 'warning' | 'ok' | 'single';

export interface VaccineReminderCardProps {
  vaccineName: string;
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
  urgency,
  progress,
  statusText,
  onFindHealthCenter,
  onInfoClick,
}) => (
  <article className="vx-container">
    <div className="vx-row">
      <h3 className="vx-heading is-grow">{vaccineName}</h3>
      <IconButton
        variant="ghost"
        label={`Sobre ${vaccineName}`}
        icon={<Info size={20} />}
        onClick={onInfoClick}
      />
    </div>
    <ProgressBar
      value={Math.max(4, Math.min(100, progress))}
      label={false}
      ariaLabel={`${vaccineName}: ${statusText ?? ''}`}
      color={URGENCY_COLORS[urgency]}
      fluid
      animate={false}
    />
    <div className="vx-row">
      <span className="vx-caption is-grow">{statusText}</span>
      {urgency === 'expired' ? (
        <Button variant="primary" icon={<MagnifyingGlass size={18} />} iconPosition="start" onClick={onFindHealthCenter}>
          Buscar posto
        </Button>
      ) : null}
    </div>
  </article>
);
