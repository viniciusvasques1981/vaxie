import React, { useMemo } from 'react';
import { Cake, PawPrint } from '@phosphor-icons/react';
import { Avatar } from '../../ds';
import { initialsOf } from './VaxieAvatarField';
import { petAgeLabel } from './petAge';
import { SPECIES_LABEL } from '../../data/petVaccines';
import { formatDate } from '../../i18n/format';
import { useVaxie } from '../../state/vaxieStore';
import type { PetSpecies } from '../../types/vaxie';

export interface PetPassportCardProps {
  name: string;
  birthDate: string;
  species: PetSpecies;
  avatarUrl?: string;
}

/** Carteira de vacinação do pet: nome, idade, espécie e nascimento. Sem CNS, CPF nem tipo sanguíneo. */
export const PetPassportCard: React.FC<PetPassportCardProps> = ({ name, birthDate, species, avatarUrl }) => {
  const { t, locale } = useVaxie();
  const brDate = useMemo(() => formatDate(birthDate, locale), [birthDate, locale]);
  const age = petAgeLabel(birthDate, t);

  return (
    <article className="vx-container is-brand is-passport">
      <div className="vx-row">
        <Avatar name={name} initials={initialsOf(name)} src={avatarUrl} size="lg" />
        <div className="is-grow">
          <h2 className="vx-heading">
            {name}
            {age ? `, ${age}` : ''}
          </h2>
          <p className="vx-caption">{t("Carteira de vacinação do pet")}</p>
        </div>
      </div>
      <div className="vx-row">
        <div className="vx-stack is-grow">
          <span className="vx-fact">
            <PawPrint size={17} /> {t(SPECIES_LABEL[species])}
          </span>
          <span className="vx-fact">
            <Cake size={17} /> {brDate}
          </span>
        </div>
      </div>
    </article>
  );
};
