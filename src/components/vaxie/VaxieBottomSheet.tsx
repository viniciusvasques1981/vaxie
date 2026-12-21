import React, { useEffect, useRef } from 'react';
import { X } from '@phosphor-icons/react';
import { IconButton } from '../../ds';
import { useVaxie } from '../../state/vaxieStore';

export interface VaxieBottomSheetProps {
  open: boolean;
  title?: string;
  subtitle?: string;
  onClose: () => void;
  /** Ações da base. Filhos dividem a largura em partes iguais. */
  footer?: React.ReactNode;
  children: React.ReactNode;
}

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Único contêiner de modal: sobe da base, cabeçalho com fechar, corpo rolável
 * e rodapé de ações. Prende o foco e fecha com Esc.
 */
export const VaxieBottomSheet: React.FC<VaxieBottomSheetProps> = ({
  open,
  title,
  subtitle,
  onClose,
  footer,
  children,
}) => {
  const { t } = useVaxie();
  const sheetRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [mounted, setMounted] = React.useState(open);
  const [closing, setClosing] = React.useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      setClosing(false);
      return;
    }
    if (!mounted) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setMounted(false);
      setClosing(false);
      return;
    }
    setClosing(true);
    const timer = window.setTimeout(() => {
      setMounted(false);
      setClosing(false);
    }, 240);
    return () => window.clearTimeout(timer);
  }, [open, mounted]);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    sheetRef.current?.querySelector<HTMLElement>('.vx-sheet-head button')?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !sheetRef.current) return;

      const focusables = Array.from(sheetRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;
      const outside = !active || !sheetRef.current.contains(active);

      if (e.shiftKey && (active === first || outside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || outside)) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      previousFocusRef.current?.focus();
    };
  }, [open, onClose]);

  if (!mounted) return null;

  return (
    <div
      className={`vx-scrim${closing ? ' is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={title ?? t('Painel')}
      onClick={(e) => {
        if (e.target === e.currentTarget && !closing) onClose();
      }}
    >
      <div ref={sheetRef} className={`vx-sheet${closing ? ' is-closing' : ''}`}>
        <div className="vx-sheet-head">
          <div>
            <h2 className="vx-title">{title ?? ''}</h2>
            {subtitle ? <p className="vx-text">{subtitle}</p> : null}
          </div>
          <IconButton variant="ghost" label={t("Fechar")} icon={<X size={20} />} onClick={onClose} />
        </div>
        <div className="vx-sheet-body">{children}</div>
        {footer ? <div className="vx-sheet-foot">{footer}</div> : null}
      </div>
    </div>
  );
};
