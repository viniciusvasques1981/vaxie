import React from 'react';
import { AvatarUpload } from '../../ds';
import { useVaxie } from '../../state/vaxieStore';

/** Iniciais exibidas quando o perfil ainda não tem foto. */
export function initialsOf(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export interface VaxieAvatarFieldProps {
  /** Foto atual (data URL); vazio mostra as iniciais. */
  value?: string;
  onChange: (dataUrl: string | undefined) => void;
  /** Nome digitado no formulário, usado nas iniciais e no texto alternativo. */
  name: string;
}

/**
 * Único campo de foto de perfil do Vaxie. A imagem é recortada ao centro e
 * reduzida pelo design system; fica salva só neste aparelho.
 */
export const VaxieAvatarField: React.FC<VaxieAvatarFieldProps> = ({ value, onChange, name }) => {
  const { t } = useVaxie();
  return (
  <div className="vx-avatar-field">
    <AvatarUpload
      value={value ?? null}
      onChange={(dataUrl) => onChange(dataUrl || undefined)}
      initials={initialsOf(name) || '+'}
      name={name.trim() || t('Perfil')}
      title={t("Foto do perfil")}
      subtitle={t("Opcional. Fica salva só neste aparelho.")}
      outputSize={256}
    />
  </div>
  );
};
