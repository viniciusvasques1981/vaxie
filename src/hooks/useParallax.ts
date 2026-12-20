import { useEffect, useRef } from 'react';

interface ParallaxOptions {
  /** Deslocamento máximo horizontal em px (padrão: 10) */
  maxX?: number;
  /** Deslocamento máximo vertical em px (padrão: 14) */
  maxY?: number;
  /** Escala base para evitar bordas expostas durante o movimento (padrão: 1.07) */
  baseScale?: number;
  /** Valor opcional para reativar o hook quando o elemento remonta */
  trigger?: unknown;
}

/**
 * Hook de paralaxe GPU-acelerado (translate3d + scale) sem re-renders no React.
 * Responde a scroll passivo, ponteiro (desktop) e inclinação sutil (mobile),
 * respeitando `prefers-reduced-motion: reduce`.
 */
export function useParallax<T extends HTMLElement = HTMLImageElement>({
  maxX = 10,
  maxY = 14,
  baseScale = 1.07,
  trigger,
}: ParallaxOptions = {}) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) {
      el.style.transform = 'none';
      return;
    }

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId: number | null = null;

    const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

    const tick = () => {
      currentX += (targetX - currentX) * 0.1;
      currentY += (targetY - currentY) * 0.1;

      el.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0) scale(${baseScale})`;

      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const schedule = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetX = clamp(-nx * maxX, -maxX, maxX);
      targetY = clamp(-ny * maxY, -maxY, maxY);
      schedule();
    };

    const onScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      targetY = clamp(-scrollY * 0.08, -maxY, maxY);
      schedule();
    };

    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      const nx = clamp(e.gamma / 30, -1, 1);
      const ny = clamp((e.beta - 45) / 30, -1, 1);
      targetX = clamp(-nx * maxX, -maxX, maxX);
      targetY = clamp(-ny * maxY, -maxY, maxY);
      schedule();
    };

    el.style.transform = `translate3d(0px, 0px, 0) scale(${baseScale})`;

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('deviceorientation', onOrientation, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('deviceorientation', onOrientation);
    };
  }, [maxX, maxY, baseScale, trigger]);

  return ref;
}
