import React from 'react';
import { VaxieChoice } from './VaxieChoice';
import { useVaxie } from '../../state/vaxieStore';

/**
 * Filtro de perfis para vacinas e alertas: "Todos" ou um perfil. Só aparece com mais de um perfil.
 * Escolher um perfil também o torna o ativo, para que o registro de vacina vá para ele.
 */
export const ProfileFilter: React.FC = () => {
  const { t, profiles, profileFilter, setProfileFilter, setActiveProfileId } = useVaxie();
  if (profiles.length < 2) return null;
  return (
    <VaxieChoice<string>
      ariaLabel={t("Mostrar vacinas de")}
      value={profileFilter}
      onChange={(id) => {
        setProfileFilter(id);
        if (id !== 'all') setActiveProfileId(id);
      }}
      options={[{ id: 'all', label: t("Todos") }, ...profiles.map((p) => ({ id: p.id, label: p.name.trim().split(/\s+/)[0] }))]}
    />
  );
};
