import React from 'react';
import { ArrowLeft, Bell, UserCircle, X } from '@phosphor-icons/react';

export interface VaxieHeaderProps {
  title: string;
  variant?: 'teal' | 'mint' | 'transparent';
  mode?: 'main' | 'modal';
  onProfileClick?: () => void;
  onNotificationsClick?: () => void;
  onBack?: () => void;
  onClose?: () => void;
}

export const VaxieHeader: React.FC<VaxieHeaderProps> = ({
  title,
  variant = 'mint',
  mode = 'main',
  onProfileClick,
  onNotificationsClick,
  onBack,
  onClose,
}) => {
  const isTeal = variant === 'teal' || variant === 'transparent';
  const glassClass =
    variant === 'teal'
      ? 'vaxie-header-glass-teal'
      : variant === 'transparent'
        ? ''
        : 'vaxie-header-glass-mint';
  const fg = isTeal ? '#FFFFFF' : 'var(--vaxie-teal-700)';

  return (
    <header
      className={glassClass}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 'calc(10px + var(--vaxie-safe-top)) 16px 10px',
        minHeight: 'calc(var(--vaxie-header-height) + var(--vaxie-safe-top))',
        background: variant === 'transparent' ? 'transparent' : undefined,
        color: fg,
        fontFamily: 'var(--font-sans)',
      }}
    >
      <div style={{ width: 44, display: 'flex', alignItems: 'center' }}>
        {mode === 'main' ? (
          <button
            type="button"
            aria-label="Perfil"
            onClick={onProfileClick}
            style={{
              width: 44,
              height: 44,
              background: 'none',
              border: 'none',
              color: fg,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <UserCircle size={24} weight="regular" />
          </button>
        ) : onBack ? (
          <button
            type="button"
            aria-label="Voltar"
            onClick={onBack}
            style={{
              width: 44,
              height: 44,
              background: 'none',
              border: 'none',
              color: fg,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ArrowLeft size={22} weight="regular" />
          </button>
        ) : null}
      </div>

      <h1
        style={{
          margin: 0,
          fontSize: 16,
          fontWeight: 600,
          color: fg,
          letterSpacing: '-0.01em',
          textAlign: 'center',
        }}
      >
        {title}
      </h1>

      <div style={{ width: 44, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
        {mode === 'main' ? (
          <button
            type="button"
            aria-label="Notificações"
            onClick={onNotificationsClick}
            style={{
              width: 44,
              height: 44,
              background: 'none',
              border: 'none',
              color: fg,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Bell size={22} weight="regular" />
          </button>
        ) : (
          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            style={{
              width: 44,
              height: 44,
              background: 'none',
              border: 'none',
              color: fg,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={22} weight="regular" />
          </button>
        )}
      </div>
    </header>
  );
};
