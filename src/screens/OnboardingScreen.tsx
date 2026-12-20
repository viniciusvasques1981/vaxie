import React, { useState } from 'react';
import { GoogleLogo, ShieldCheck } from '@phosphor-icons/react';
import { Button } from '../ds';
import { isFirebaseConfigured, signInWithGoogle } from '../services/firebaseService';
import { useParallax } from '../hooks/useParallax';
import { useVaxie } from '../state/vaxieStore';

export const OnboardingScreen: React.FC<{ onSuccess?: (msg: string) => void }> = ({
  onSuccess,
}) => {
  const { t, locale, setLocale, loginLocal } = useVaxie();
  const [loading, setLoading] = useState(false);
  const heroImgRef = useParallax<HTMLImageElement>({ maxX: 10, maxY: 14, baseScale: 1.07 });

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      if (isFirebaseConfigured()) {
        const user = await signInWithGoogle();
        if (user) {
          loginLocal(user.email ?? undefined);
          onSuccess?.(`Bem-vindo(a), ${user.displayName ?? 'usuário'}!`);
          return;
        }
      }
      loginLocal('marjorie.silva@vaxie.local');
      onSuccess?.('Conectado em modo local offline');
    } catch {
      loginLocal('marjorie.silva@vaxie.local');
      onSuccess?.('Conectado em modo local offline');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100dvh',
        background: '#163D3C',
        display: 'flex',
        justifyContent: 'center',
        fontFamily: 'var(--font-sans)',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 'var(--vaxie-phone-max)',
          minHeight: '100dvh',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#1E6F6E',
          color: '#FFFFFF',
          overflow: 'hidden',
          boxShadow: '0 0 60px rgba(0, 0, 0, 0.35)',
        }}
      >
        <img
          ref={heroImgRef}
          className="vaxie-hero-parallax"
          src={`${import.meta.env.BASE_URL}img/onboarding-passport.jpg`}
          alt="Vaxie Onboarding"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center top',
            opacity: 0.92,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(20, 74, 73, 0.62) 0%, rgba(20, 74, 73, 0.10) 44%, rgba(16, 58, 57, 0.92) 100%)',
          }}
        />

        {/* ZONA DE LEITURA (TOPO): Marca + Headline */}
        <div
          className="vaxie-hero-reveal"
          style={{ position: 'relative', zIndex: 2, padding: 'calc(18px + var(--vaxie-safe-top)) var(--vaxie-gutter) 12px' }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 17, letterSpacing: '0.06em', marginBottom: 14 }}>
            <ShieldCheck size={22} weight="fill" />
            <span>VAXIE</span>
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: 22,
              lineHeight: 1.22,
              fontWeight: 500,
              maxWidth: 280,
              textShadow: '0 2px 12px rgba(0,0,0,0.28)',
            }}
          >
            {t('appTagline')}
          </h1>
        </div>

        {/* ZONA DO POLEGAR (BASE): Idioma + CTAs */}
        <div
          className="vaxie-hero-cta"
          style={{
            position: 'relative',
            zIndex: 2,
            padding: '18px var(--vaxie-gutter) calc(22px + var(--vaxie-safe-bottom))',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
            {(['pt', 'en', 'es'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLocale(l)}
                style={{
                  minHeight: 36,
                  minWidth: 48,
                  border: '1px solid rgba(255,255,255,0.45)',
                  background: locale === l ? 'rgba(255,255,255,0.30)' : 'rgba(0,0,0,0.22)',
                  color: '#FFFFFF',
                  borderRadius: 999,
                  padding: '4px 12px',
                  fontSize: 12,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                }}
              >
                {l}
              </button>
            ))}
          </div>

          <div style={{ fontSize: 13, fontWeight: 500, opacity: 0.95 }}>
            {t('accessPassport')}
          </div>

          <Button
            className="vaxie-btn-motion vaxie-btn-amber-glow"
            onClick={handleGoogleLogin}
            disabled={loading}
            style={{ width: '100%', minHeight: 48, justifyContent: 'center', fontSize: 15 }}
          >
            <GoogleLogo size={20} weight="bold" />
            <span>{loading ? '...' : t('loginGoogle')}</span>
          </Button>

          <button
            type="button"
            onClick={() => loginLocal()}
            style={{
              background: 'rgba(255,255,255,0.14)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.32)',
              color: '#FFFFFF',
              borderRadius: 999,
              padding: '10px 18px',
              width: '100%',
              minHeight: 46,
              fontSize: 13,
              fontWeight: 500,
              fontFamily: 'var(--font-sans)',
              cursor: 'pointer',
            }}
          >
            {t('continueOffline')}
          </button>
        </div>
      </div>
    </div>
  );
};
