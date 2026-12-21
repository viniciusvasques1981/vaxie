import React from 'react';
import { ChildSchedule } from '../components/vaxie';
import { useVaxie } from '../state/vaxieStore';

/** Último passo do cadastro inicial: marcar o esquema da infância já tomado (perfis do Brasil). */
export const ScheduleSetupScreen: React.FC<{ onDone: (saved: number) => void }> = ({ onDone }) => {
  const { t, activeProfile, activeRecords } = useVaxie();
  return (
    <div className="vx-shell">
      <div className="vx-app">
        <main className="vx-page">
          <header className="vx-stack">
            <span className="vx-wordmark">VAXIE</span>
            <h1 className="vx-page-title">{t("O que você já tomou?")}</h1>
            <p className="vx-text">{t("Marque as vacinas do calendário que você já tomou. Você pode pular e registrar depois.")}</p>
          </header>
          <ChildSchedule
            profileId={activeProfile.id}
            birthDate={activeProfile.birthDate}
            records={activeRecords}
            onDone={onDone}
          />
        </main>
      </div>
    </div>
  );
};
