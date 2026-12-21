import React from 'react';
import { ShieldCheck, Syringe } from '@phosphor-icons/react';
import { Callout, List, ListItem, SectionHeader } from '../../ds';
import { PET_SCHEDULE, SPECIES_LABEL, petCatalogFor } from '../../data/petVaccines';
import { resolveVaccineReference } from '../../data/susSchedule';
import { useVaxie } from '../../state/vaxieStore';
import { petAgeLabel } from './petAge';
import type { PetSpecies, VaccineRecord } from '../../types/vaxie';

export interface PetScheduleProps {
  name: string;
  birthDate: string;
  species: PetSpecies;
  records: VaccineRecord[];
  onSelectVaccine: (vaccineName: string) => void;
}

/**
 * Esquema de referência do pet por faixa de idade, com a fonte de cada linha. Não estima datas: as fontes dão
 * faixas, e o veterinário define as datas e o produto. Marca o que já está registrado no passaporte do pet.
 */
export const PetSchedule: React.FC<PetScheduleProps> = ({ name, birthDate, species, records, onSelectVaccine }) => {
  const { t } = useVaxie();
  const done = new Set(records.map((r) => resolveVaccineReference(r.vaccineName)?.id).filter(Boolean));
  const catalog = petCatalogFor(species);
  const nameOf = (id: string) => catalog.find((r) => r.id === id)?.name ?? '';
  const optional = catalog.filter((r) => !r.essential);
  const age = petAgeLabel(birthDate, t);
  const rows = PET_SCHEDULE.filter((row) => row.species.includes(species));
  const sources = [...new Set(rows.map((row) => t(row.source)))];

  return (
    <>
      <section className="vx-section">
        <SectionHeader title={t("Esquema de referência")} />
        <p className="vx-text">
          {t("{name} · {species} · {age}", { name, species: t(SPECIES_LABEL[species]), age })}
        </p>
        <Callout tone="info" role="note">
          {t("Referência geral por faixa de idade. O médico-veterinário define as datas e o produto. Conteúdo não revisado por veterinário.")}
        </Callout>
        <List inset label={t("Esquema de referência")}>
          {rows.map((row) => {
            const registered = row.id !== 'pet-annual' && done.has(row.refId);
            return (
              <ListItem
                key={row.id}
                icon={registered ? <ShieldCheck size={20} /> : <Syringe size={20} />}
                tone={registered ? 'ok' : undefined}
                title={registered ? `${t(row.when)} · ${t("Registrada")}` : t(row.when)}
                description={t(row.what)}
                chevron
                onClick={() => onSelectVaccine(nameOf(row.refId))}
              />
            );
          })}
        </List>
        <p className="vx-caption">
          {t("Fonte")}: {sources.join('; ')}
        </p>
      </section>

      {optional.length > 0 ? (
        <section className="vx-section">
          <SectionHeader title={t("Não essenciais, conforme o risco")} />
          <List inset label={t("Não essenciais, conforme o risco")}>
            {optional.map((r) => (
              <ListItem
                key={r.id}
                icon={done.has(r.id) ? <ShieldCheck size={20} /> : <Syringe size={20} />}
                tone={done.has(r.id) ? 'ok' : undefined}
                title={t(r.name)}
                description={r.protectsAgainst.map((d) => t(d)).join(', ')}
                chevron
                onClick={() => onSelectVaccine(r.name)}
              />
            ))}
          </List>
        </section>
      ) : null}
    </>
  );
};
