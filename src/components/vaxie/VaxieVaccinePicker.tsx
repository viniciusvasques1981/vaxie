import React, { useMemo, useState } from 'react';
import { MagnifyingGlass, Plus, Syringe } from '@phosphor-icons/react';
import { Button, Chip, List, ListItem, TextField } from '../../ds';
import { VaxieSearchInput } from './VaxieSearchInput';
import type { VaccineReferenceInfo } from '../../types/vaxie';

const MAX_RESULTS = 6;

/** Minúsculas e sem acento, para a busca ignorar "Tétano" x "tetano". */
function normalize(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

/** Acha no banco a vacina que corresponde a um nome (por exemplo, lido do OCR). */
export function findVaccineReference(
  catalog: VaccineReferenceInfo[],
  name: string,
): VaccineReferenceInfo | undefined {
  const n = normalize(name);
  if (!n) return undefined;
  return (
    catalog.find((r) => normalize(r.name) === n) ??
    catalog.find((r) => {
      const rn = normalize(r.name);
      return rn.includes(n) || n.includes(rn);
    })
  );
}

function searchCatalog(catalog: VaccineReferenceInfo[], query: string): VaccineReferenceInfo[] {
  const tokens = normalize(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];
  return catalog
    .filter((r) => {
      const haystack = normalize(`${r.name} ${r.protectsAgainst.join(' ')}`);
      return tokens.every((tok) => haystack.includes(tok));
    })
    .slice(0, MAX_RESULTS);
}

export interface VaxieVaccinePickerValue {
  name: string;
  disease: string;
}

export interface VaxieVaccinePickerProps {
  /** Banco de vacinas do app. */
  catalog: VaccineReferenceInfo[];
  name: string;
  disease: string;
  onChange: (next: VaxieVaccinePickerValue) => void;
}

/**
 * Escolha da vacina no registro: busca por nome ou doença no banco do app.
 * A vacina escolhida mostra os chips de proteção (sem digitar a doença de novo).
 * Para vacina fora do banco há o preenchimento manual.
 */
export const VaxieVaccinePicker: React.FC<VaxieVaccinePickerProps> = ({
  catalog,
  name,
  disease,
  onChange,
}) => {
  const [query, setQuery] = useState('');
  const [manual, setManual] = useState(false);

  const selected = useMemo(
    () => (name ? catalog.find((r) => r.name === name) : undefined),
    [catalog, name],
  );
  const results = useMemo(() => searchCatalog(catalog, query), [catalog, query]);
  const isManual = !selected && (manual || name !== '');

  const choose = (ref: VaccineReferenceInfo) => {
    setQuery('');
    setManual(false);
    onChange({ name: ref.name, disease: ref.protectsAgainst.join(', ') });
  };

  const reset = () => {
    setQuery('');
    setManual(false);
    onChange({ name: '', disease: '' });
  };

  if (selected) {
    return (
      <div className="vx-picked">
        <span className="vx-label">Vacina</span>
        <h3 className="vx-heading">{selected.name}</h3>
        <p className="vx-caption">{selected.manufacturer}</p>
        <span className="vx-label">Protege contra</span>
        <div className="vx-wrap">
          {selected.protectsAgainst.map((d) => (
            <Chip key={d} icon="shield-check" label={d} />
          ))}
        </div>
        <Button variant="ghost" icon={<MagnifyingGlass size={18} />} iconPosition="start" onClick={reset}>
          Trocar vacina
        </Button>
      </div>
    );
  }

  if (isManual) {
    return (
      <div className="vx-stack">
        <TextField label="Nome da vacina" value={name} onChange={(v) => onChange({ name: v, disease })} placeholder="Nome como está na carteirinha" />
        <TextField label="Doença protegida" value={disease} onChange={(v) => onChange({ name, disease: v })} placeholder="Ex.: Febre amarela" />
        <Button variant="ghost" icon={<MagnifyingGlass size={18} />} iconPosition="start" onClick={reset}>
          Buscar no banco de vacinas
        </Button>
      </div>
    );
  }

  const trimmed = query.trim();
  return (
    <div className="vx-stack">
      <VaxieSearchInput
        value={query}
        onChange={setQuery}
        placeholder="Buscar vacina ou doença"
        ariaLabel="Buscar vacina no banco do app, por nome ou doença"
      />
      {trimmed ? (
        <List inset label="Vacinas encontradas">
          {results.map((r) => (
            <ListItem
              key={r.id}
              icon={<Syringe size={20} />}
              title={r.name}
              description={r.protectsAgainst.join(', ')}
              onClick={() => choose(r)}
            />
          ))}
          <ListItem
            icon={<Plus size={20} />}
            title={results.length === 0 ? `Nenhuma vacina encontrada para “${trimmed}”` : 'Não é nenhuma destas?'}
            description={`Usar “${trimmed}” como vacina fora do banco`}
            onClick={() => {
              setManual(true);
              onChange({ name: trimmed, disease: '' });
            }}
          />
        </List>
      ) : (
        <Button variant="ghost" onClick={() => setManual(true)}>
          Não encontrei: informar manualmente
        </Button>
      )}
    </div>
  );
};
