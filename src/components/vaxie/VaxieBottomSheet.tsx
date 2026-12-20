import React, { useEffect, useRef } from 'react';
import { X } from '@phosphor-icons/react';

export interface VaxieBottomSheetProps {
  open: boolean;
  title?: string;
  subtitle?: string;
  onClose: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Bottom Sheet padrão Vaxie para telas de 6":
 * - Abre sempre vindo de baixo da tela
 * - Informação/leitura no topo (.vaxie-sheet-scroll)
 * - Interações principais ancoradas na base (.vaxie-sheet-footer), perto dos dedos
 */
export const VaxieBottomSheet: React.FC<VaxieBottomSheetProps> = ({
  open,
  title,
  subtitle,
  onClose,
  footer,
  children,
}) => {
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && sheetRef.current) {
        const selector =
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
        const focusables = Array.from(
          sheetRef.current.querySelectorAll<HTMLElement>(selector)
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);

        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (e.shiftKey) {
          if (active === first || !active || !sheetRef.current.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last || !active || !sheetRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      previousFocusRef.current?.focus();
    };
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
      <div ref={sheetRef} className="vaxie-bottom-sheet">
        <div className="vaxie-sheet-handle" />

        {/* Zona de Leitura (Topo) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 12,
            flexShrink: 0,
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>
              {title ?? ''}
            </h3>
            {subtitle ? (
              <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>{subtitle}</p>
            ) : null}
          </div>
          <button
            ref={closeBtnRef}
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
              flexShrink: 0,
            }}
          >
            <X size={18} weight="bold" />
          </button>
        </div>

        <div className="vaxie-sheet-scroll">{children}</div>

        {/* Zona do Polegar (Base) */}
        {footer ? <div className="vaxie-sheet-footer">{footer}</div> : null}
      </div>
    </div>
  );
};
