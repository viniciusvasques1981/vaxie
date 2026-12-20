import React, { useState } from 'react';
import { GoogleLogo, ShieldCheck } from '@phosphor-icons/react';
import { Button } from '../ds';
import { isFirebaseConfigured, signInWithGoogle } from '../services/firebaseService';
import { useVaxie } from '../state/vaxieStore';

export const OnboardingScreen: React.FC<{ onSuccess?: (msg: string) => void }> = ({ onSuccess }) => {
  const { t, loginLocal } = useVaxie();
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
    <div className="vx-shell">
      <div className="vx-app">
        <main className="vx-page is-standalone">
          <span className="vx-brand">
            <ShieldCheck size={24} weight="fill" />
            VAXIE
          </span>

          <img
            className="vx-hero-img"
            src={`${import.meta.env.BASE_URL}img/onboarding-passport.jpg`}
            alt="Carteira de vacinação Vaxie"
          />

          <h1 className="vx-page-title">{t('appTagline')}</h1>

          <div className="vx-actions">
            <p className="vx-text">{t('accessPassport')}</p>
            <Button
              variant="primary"
              className="is-block"
              icon={<GoogleLogo size={20} weight="bold" />}
              iconPosition="start"
              loading={loading}
              onClick={handleGoogleLogin}
            >
              {t('loginGoogle')}
            </Button>
            <Button variant="secondary" className="is-block" onClick={() => loginLocal()}>
              {t('continueOffline')}
            </Button>
          </div>
        </main>
      </div>
    </div>
  );
};
