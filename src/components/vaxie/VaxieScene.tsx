import React, { useEffect, useRef } from 'react';

/** Deslocamento máximo do parallax, em px. Discreto de propósito. */
const MAX_SCROLL_SHIFT = 24;
const MAX_POINTER_SHIFT = 6;

/**
 * Cena: imagem em tela inteira (fixa atrás de cabeçalho, conteúdo e navegação),
 * com cartão de vidro ancorado na base. Padrão único para onboarding, guia de viagem
 * e primeiro cadastro. O parallax é leve (rolagem e toque) e some com "reduzir movimento".
 */
export const VaxieScene: React.FC<{
  image: string;
  alt: string;
  /** Ponto focal da imagem (object-position). */
  focus?: string;
  /** Conteúdo sobre a imagem, acima do cartão (marca, por exemplo). */
  top?: React.ReactNode;
  /** `full`: sem cabeçalho/navegação. `tab`: dentro de uma aba. `peek`: mostra a imagem no topo e o cartão rola por cima. */
  variant?: 'full' | 'tab' | 'peek';
  children: React.ReactNode;
}> = ({ image, alt, focus = '50% 50%', top, variant = 'full', children }) => {
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (!img || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let scrollY = 0;
    let px = 0;
    let frame = 0;
    const apply = () => {
      frame = 0;
      img.style.setProperty('--vx-px', `${px.toFixed(1)}px`);
      img.style.setProperty('--vx-py', `${(-scrollY).toFixed(1)}px`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onScroll = () => {
      scrollY = Math.min(window.scrollY * 0.08, MAX_SCROLL_SHIFT);
      schedule();
    };
    const onPointer = (e: PointerEvent) => {
      px = ((e.clientX / window.innerWidth) * 2 - 1) * -MAX_POINTER_SHIFT;
      schedule();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className={`vx-scene is-${variant}`}>
      <div className="vx-scene-bg" aria-hidden="false">
        <img ref={imgRef} className="vx-scene-img" src={image} alt={alt} style={{ objectPosition: focus }} />
        <div className="vx-scene-scrim" aria-hidden="true" />
      </div>
      {top ? <div className="vx-scene-top">{top}</div> : null}
      <div className="vx-scene-card">{children}</div>
    </section>
  );
};
