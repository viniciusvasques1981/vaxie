import React, { useEffect } from 'react';
import { ArrowLeft } from '@phosphor-icons/react';
import { Button } from '../ds';
import { useVaxie } from '../state/vaxieStore';

/**
 * Privacidade e LGPD. O texto descreve só o que o app faz com os registros do usuário:
 * ficam no armazenamento do aparelho (localStorage), sem servidor próprio e sem análise de uso.
 */
export const PrivacyScreen: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { t } = useVaxie();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="vx-shell">
      <div className="vx-app">
        <header className="vx-priv-bar">
          <Button variant="ghost" icon={<ArrowLeft size={20} />} iconPosition="start" onClick={onClose}>
            {t('Voltar')}
          </Button>
        </header>
        <main className="vx-page vx-priv">
          <h1 className="vx-page-title">{t('Privacidade e seus dados')}</h1>
          <p className="vx-text">
            {t('Seus dados de vacinação ficam só neste aparelho. O Vaxie não tem servidor próprio e não tem acesso a eles.')}
          </p>

          <section className="vx-priv-sec">
            <h2 className="vx-priv-h">{t('O que fica salvo aqui')}</h2>
            <p className="vx-text">
              {t('Perfis, vacinas, doses, lotes, datas, fotos anexadas e as preferências do app. Tudo fica no armazenamento deste aparelho.')}
            </p>
          </section>

          <section className="vx-priv-sec">
            <h2 className="vx-priv-h">{t('Quem tem acesso')}</h2>
            <p className="vx-text">
              {t('Seus registros só podem ser lidos por quem usa este aparelho. Não há conta nem envio desses dados ao desenvolvedor, e o app não usa ferramentas de análise de uso.')}
            </p>
          </section>

          <section className="vx-priv-sec">
            <h2 className="vx-priv-h">{t('Dados de saúde')}</h2>
            <p className="vx-text">
              {t('Informações de vacinação são dados de saúde, que a LGPD (Lei 13.709/2018) classifica como dados pessoais sensíveis. Como ficam no aparelho, a guarda deles é sua.')}
            </p>
          </section>

          <section className="vx-priv-sec">
            <h2 className="vx-priv-h">{t('Seus direitos, no próprio app')}</h2>
            <p className="vx-text">
              {t('No menu de perfis, em Dados e privacidade: “{export}” gera uma cópia dos seus dados e “{clear}” remove tudo deste aparelho.', {
                export: t('exportJson'),
                clear: t('clearData'),
              })}
            </p>
          </section>

          <section className="vx-priv-sec">
            <h2 className="vx-priv-h">{t('Cuidados')}</h2>
            <p className="vx-text">
              {t('Sem conta nem sincronização, os registros não podem ser recuperados: se você limpar os dados do navegador ou trocar de aparelho, eles se perdem. Exporte uma cópia antes. Use o bloqueio de tela do aparelho.')}
            </p>
          </section>
        </main>
      </div>
    </div>
  );
};
