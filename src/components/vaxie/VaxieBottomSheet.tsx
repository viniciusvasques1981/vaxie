import React, { useEffect } from 'react';
import { Icon } from '../../ds';

export interface VaxieBottomSheetProps {
  open: boolean;
  title?: string;
  onClose: () => void;
  children: React.ReactNode;
}

export const VaxieBottomSheet: React.FC<VaxieBottomSheetProps> = ({
  open,
  title,
  onClose,
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="vaxie-bottom-sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title ?? 'Painel'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="vaxie-bottom-sheet">
        <div className="vaxie-sheet-handle" />
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
        >
          <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: 'var(--ink)' }}>
            {title ?? ''}
          </h3>
          <button
              type="button"
              aria-label="Fechar"
              onClick={onClose}
              style={{
                width: 'var(--vaxie-touch-min)',
                height: 'var(--vaxie-touch-min)',
                borderRadius: '50%',
                border: 'none',
                background: 'var(--surface-2)',
                color: 'var(--ink)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
          <Icon name="x" size={18} />
        </button>
      </div>
        {children}
      </div>
    </div>
  );
};
