import React, { useState } from "react";
import { GoogleLogo } from "@phosphor-icons/react";
import { Button } from "../ds";
import { VaxieScene } from "../components/vaxie";
import { GOOGLE_LOGIN_ENABLED } from "../config/features";
import {
  isFirebaseConfigured,
  signInWithGoogle,
} from "../services/firebaseService";
import { useVaxie } from "../state/vaxieStore";

export const OnboardingScreen: React.FC<{
  onSuccess?: (msg: string) => void;
  onError?: (msg: string) => void;
  onOpenPrivacy?: () => void;
}> = ({ onSuccess, onError, onOpenPrivacy }) => {
  const { t, login, startDemo } = useVaxie();
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    if (!isFirebaseConfigured()) {
      console.error(
        "Vaxie: defina as variáveis VITE_FIREBASE_* para habilitar o login com Google.",
      );
      onError?.(
        "Não foi possível entrar com o Google agora. Tente novamente em alguns minutos.",
      );
      return;
    }
    setLoading(true);
    try {
      const user = await signInWithGoogle();
      if (!user) {
        onError?.("Não foi possível entrar com o Google. Tente novamente.");
        return;
      }
      login(user.email ?? undefined);
      onSuccess?.(`Bem-vindo(a), ${user.displayName ?? "usuário"}!`);
    } catch {
      onError?.("Não foi possível entrar com o Google. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="vx-shell">
      <div className="vx-app">
        <main className="vx-page is-scene">
          <VaxieScene
            image={`${import.meta.env.BASE_URL}img/scene-vaccination.jpg`}
            alt={t("Mãe com o filho no colo sendo vacinado por uma enfermeira")}
            focus="45% 50%"
            top={
              <span className="vx-wordmark">VAXIE</span>
            }
            variant="full"
          >
            <h1 className="vx-page-title is-compact">{t("appTagline")}</h1>
            {GOOGLE_LOGIN_ENABLED ? (
              <Button
                variant="primary"
                className="is-block"
                icon={<GoogleLogo size={20} weight="bold" />}
                iconPosition="start"
                loading={loading}
                onClick={handleGoogleLogin}
              >
                {t("loginGoogle")}
              </Button>
            ) : null}
            <Button
              variant={GOOGLE_LOGIN_ENABLED ? "secondary" : "primary"}
              className="is-block"
              onClick={() => {
                login();
                onSuccess?.(
                  "Modo local: os dados ficam salvos só neste aparelho.",
                );
              }}
            >
              {t("continueOffline")}
            </Button>
            <Button variant="ghost" className="is-block" onClick={startDemo}>
              {t('Ver demonstração com dados fictícios')}
            </Button>
            <p className="vx-caption vx-priv-note">
              {t('Seus dados ficam só neste aparelho.')}{' '}
              <button type="button" className="vx-inline-link" onClick={onOpenPrivacy}>
                {t('Privacidade e LGPD')}
              </button>
            </p>
          </VaxieScene>
        </main>
      </div>
    </div>
  );
};
