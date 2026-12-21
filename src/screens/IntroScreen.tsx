import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from '@phosphor-icons/react';
import { useVaxie } from '../state/vaxieStore';

/** Duração do fade que encerra cada tela. Deve acompanhar `--vx-intro-fade` no CSS. */
const FADE_MS = 450;

const BASE = import.meta.env.BASE_URL;

interface IntroSlide {
  image: string;
  focus: string;
  alt: string;
  title: string;
  body: string;
}

const SLIDES: IntroSlide[] = [
  {
    image: `${BASE}img/scene-vaccination.jpg`,
    focus: '45% 50%',
    alt: 'Mãe com o filho no colo sendo vacinado por uma enfermeira',
    title: 'Uma carteira para toda a família',
    body: 'Cadastre você, filhos e dependentes. Cada pessoa tem a própria carteira, com doses, lotes e reforços.',
  },
  {
    image: `${BASE}img/intro-pets.jpg`,
    focus: '40% 50%',
    alt: 'Um cão e um gato sentados lado a lado numa sala',
    title: 'Pets também têm carteira',
    body: 'Cães e gatos com vacinas de referência e reforço anual. Não substitui o veterinário.',
  },
  {
    image: `${BASE}img/scene-reception.jpg`,
    focus: '50% 50%',
    alt: 'Enfermeira entregando o cartão de vacina no balcão de um posto de saúde',
    title: 'Tudo em dia, em casa ou na viagem',
    body: 'Esquema do SUS, avisos de reforço, postos de vacinação e vacinas exigidas por país.',
  },
];

export const INTRO_SEEN_KEY = 'vaxie_intro_seen_v1';

export function hasSeenIntro(): boolean {
  try {
    return localStorage.getItem(INTRO_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function markIntroSeen() {
  try {
    localStorage.setItem(INTRO_SEEN_KEY, '1');
  } catch {
    /* sem armazenamento: a introdução volta na próxima visita */
  }
}

/**
 * Introdução em 3 telas, antes do login. Cada tela repete a mesma sequência:
 * a foto entra sozinha, depois sobe o cartão com o texto e o botão de avançar;
 * ao avançar, a tela inteira (foto e cartão) some em fade e a próxima começa.
 */
export const IntroScreen: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const { t } = useVaxie();
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const timer = useRef<number>();
  const slide = SLIDES[index];
  const last = index === SLIDES.length - 1;

  useEffect(() => {
    SLIDES.forEach((s) => {
      const img = new Image();
      img.src = s.image;
    });
    return () => window.clearTimeout(timer.current);
  }, []);

  const leave = (after: () => void) => {
    if (leaving) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setLeaving(true);
    timer.current = window.setTimeout(() => {
      after();
      setLeaving(false);
    }, reduce ? 0 : FADE_MS);
  };

  const finish = () => {
    markIntroSeen();
    onDone();
  };

  const advance = () => leave(last ? finish : () => setIndex((i) => i + 1));
  const skip = () => leave(finish);

  return (
    <div className="vx-shell">
      <div className="vx-app vx-intro">
        <div className="vx-intro-top">
          <span className="vx-wordmark">VAXIE</span>
          {!last ? (
            <button type="button" className="vx-intro-skip" onClick={skip} disabled={leaving}>
              {t('Pular')}
            </button>
          ) : null}
        </div>

        <section
          key={index}
          className={`vx-intro-slide${leaving ? ' is-leaving' : ''}`}
          aria-roledescription="slide"
          aria-label={t('{n} de {total}', { n: index + 1, total: SLIDES.length })}
        >
          <div className="vx-intro-bg">
            <img
              className="vx-intro-img"
              src={slide.image}
              alt={t(slide.alt)}
              style={{ objectPosition: slide.focus }}
            />
            <div className="vx-scene-scrim" aria-hidden="true" />
          </div>

          <div className="vx-intro-card">
            <div className="vx-intro-copy">
              <div className="vx-intro-dots" aria-hidden="true">
                {SLIDES.map((s, i) => (
                  <span key={s.image} className={`vx-intro-dot${i === index ? ' is-active' : ''}`} />
                ))}
              </div>
              <h1 className="vx-intro-title">{t(slide.title)}</h1>
              <p className="vx-intro-body">{t(slide.body)}</p>
            </div>
            <button
              type="button"
              className={`vx-intro-next${last ? ' is-last' : ''}`}
              onClick={advance}
              disabled={leaving}
              aria-label={last ? t('Começar') : t('Avançar')}
            >
              {last ? <span className="vx-intro-next-label">{t('Começar')}</span> : null}
              <ArrowRight size={24} weight="regular" aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
