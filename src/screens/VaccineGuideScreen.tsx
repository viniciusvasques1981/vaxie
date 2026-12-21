import React, { useMemo, useState } from "react";
import { ShieldCheck } from "@phosphor-icons/react";
import { EmptyState, List, ListItem } from "../ds";
import { VaxieSearchInput } from "../components/vaxie";
import { petCatalogFor } from "../data/petVaccines";
import { VACCINE_REFERENCES } from "../data/susSchedule";
import { useVaxie } from '../state/vaxieStore';

export const VaccineGuideScreen: React.FC<{
  onSelectVaccine: (name: string) => void;
}> = ({ onSelectVaccine }) => {
  const { t, activeProfile } = useVaxie();
  const [query, setQuery] = useState("");
  const catalog = activeProfile.species ? petCatalogFor(activeProfile.species) : VACCINE_REFERENCES;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalog;
    return catalog.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        t(v.name).toLowerCase().includes(q) ||
        t(v.summary).toLowerCase().includes(q) ||
        v.protectsAgainst.some((d) => d.toLowerCase().includes(q) || t(d).toLowerCase().includes(q)),
    );
  }, [query, t, catalog]);

  return (
    <div className="vx-page">
      <p className="vx-text">
        {activeProfile.species
          ? t("Entenda o que cada vacina de cães e gatos previne e quais são os cuidados. Conteúdo não revisado por veterinário.")
          : t("Entenda o que cada vacina do SUS (PNI) e da OMS previne, quais doenças evita e seus cuidados.")}
      </p>

      <VaxieSearchInput
        value={query}
        onChange={setQuery}
        placeholder={t("Buscar vacina ou doença")}
      />

      {filtered.length === 0 ? (
        <EmptyState
          compact
          icon="magnifying-glass"
          title={t("Nenhuma vacina encontrada")}
        >
          {t("Tente outro nome de vacina ou de doença.")}
        </EmptyState>
      ) : (
        <List inset label={t("Vacinas")}>
          {filtered.map((item) => (
            <ListItem
              key={item.id}
              icon={<ShieldCheck size={20} />}
              tone="ok"
              title={t(item.name)}
              description={t(item.summary)}
              chevron
              onClick={() => onSelectVaccine(item.name)}
            />
          ))}
        </List>
      )}
    </div>
  );
};
