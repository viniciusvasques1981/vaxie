import React, { useState } from 'react';
import { GoogleLogo, ShieldCheck } from '@phosphor-icons/react';
import { Button } from '../ds';
import { isFirebaseConfigured, signInWithGoogle } from '../services/firebaseService';
import { useVaxie } from '../state/vaxieStore';

export const OnboardingScreen: React.FC<{ onSuccess?: (msg: string) => void }> = ({
  onSuccess,
}) => {
  const { t, locale, setLocale, loginLocal } = useVaxie();
  const [loading, setLoading] = useState(false);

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
      // Fallback gratuito local quando Firebase env não estiver configurado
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
          maxWidth: 480,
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
        src="/img/onboarding-passport.png"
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
            'linear-gradient(180deg, rgba(20, 74, 73, 0.58) 0%, rgba(20, 74, 73, 0.12) 45%, rgba(18, 66, 65, 0.88) 100%)',
        }}
      />

      {/* Topo: Idioma + Headline */}
      <div style={{ position: 'relative', zIndex: 2, padding: '20px 22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 18, letterSpacing: '0.06em' }}>
            <ShieldCheck size={22} weight="fill" />
            <span>VAXIE</span>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {(['pt', 'en', 'es'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLocale(l)}
                style={{
                  border: '1px solid rgba(255,255,255,0.45)',
                  background: locale === l ? 'rgba(255,255,255,0.28)' : 'rgba(0,0,0,0.18)',
                  color: '#FFFFFF',
                  borderRadius: 999,
                  padding: '4px 10px',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                }}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <h1
          style={{
            margin: 0,
            fontSize: 24,
            lineHeight: 1.2,
            fontWeight: 400,
            maxWidth: 280,
            textShadow: '0 2px 12px rgba(0,0,0,0.25)',
          }}
        >
          {t('appTagline')}
        </h1>
      </div>

      {/* Base: Ações de Login */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          padding: '24px 22px calc(30px + var(--vaxie-safe-bottom))',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          alignItems: 'center',
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 500, opacity: 0.95 }}>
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
            minHeight: 44,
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
