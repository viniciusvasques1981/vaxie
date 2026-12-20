import React, { useState } from 'react';
import { Heartbeat, ShieldCheck, Sparkle } from '@phosphor-icons/react';
import { Button, DatePicker, TextField } from '../ds';
import { VaxieChoice, VaxieScene } from '../components/vaxie';
import { useVaxie } from '../state/vaxieStore';
import type { LifeStage } from '../types/vaxie';

function inferLifeStage(birthDate: string, isPregnant: boolean): LifeStage {
  if (isPregnant) return 'pregnant';
  const b = new Date(birthDate);
  if (Number.isNaN(b.getTime())) return 'adult';
  const age = Math.floor((Date.now() - b.getTime()) / (1000 * 60 * 60 * 24 * 365.25));
  if (age < 10) return 'child';
  if (age < 25) return 'adolescent';
  if (age >= 60) return 'elderly';
  return 'adult';
}

export const FirstProfileSetupScreen: React.FC<{
  onCreated?: (name: string) => void;
  onImportHealth?: () => void;
}> = ({ onCreated, onImportHealth }) => {
  const { addProfile, loadDemoData } = useVaxie();
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('1995-01-01');
  const [documentId, setDocumentId] = useState('');
  const [cnsNumber, setCnsNumber] = useState('');
  const [pregnant, setPregnant] = useState<'yes' | 'no'>('no');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Informe o nome completo para criar a carteira.');
      return;
    }
    setError('');
    addProfile({
      name: name.trim(),
      birthDate: birthDate || '1995-01-01',
      country: 'Brasil',
      documentId: documentId.trim() || 'Não informado',
      cnsNumber: cnsNumber.trim() || undefined,
      role: 'titular',
      lifeStage: inferLifeStage(birthDate, pregnant === 'yes'),
    });
    onCreated?.(name.trim());
  };

  return (
    <div className="vx-shell">
      <div className="vx-app">
        <main className="vx-page is-scene">
          <VaxieScene
            image={`${import.meta.env.BASE_URL}img/scene-reception.jpg`}
            alt="Atendimento em um posto de vacinação: a enfermeira entrega o cartão de vacina"
            focus="62% 50%"
            variant="peek"
            top={
              <span className="vx-brand-on-image">
                <ShieldCheck size={20} weight="fill" />
                VAXIE
              </span>
            }
          >
            <header className="vx-stack">
              <h1 className="vx-page-title">Crie sua carteira do zero</h1>
              <p className="vx-text">
                Os dados ficam salvos só neste aparelho e posicionam você na linha do tempo do SUS (PNI) e nas
                exigências de viagem.
              </p>
            </header>

            <form id="vaxie-first-profile-form" className="vx-stack" onSubmit={handleSubmit}>
              <TextField
                label="Nome completo"
                value={name}
                onChange={(v) => {
                  setName(v);
                  if (error) setError('');
                }}
                placeholder="Ex.: Ana Paula Souza"
                status={error ? 'error' : undefined}
                message={error || undefined}
              />
              <DatePicker label="Data de nascimento" value={birthDate} onChange={setBirthDate} />
              <VaxieChoice
                label="Está gestante? (calendário PNI)"
                value={pregnant}
                onChange={setPregnant}
                options={[
                  { id: 'no', label: 'Não' },
                  { id: 'yes', label: 'Sim' },
                ]}
              />
              <TextField label="CPF ou passaporte (opcional)" value={documentId} onChange={setDocumentId} placeholder="000.000.000-00" />
              <TextField label="Cartão do SUS, CNS (opcional)" value={cnsNumber} onChange={setCnsNumber} placeholder="704 2087 1635 0001" />
            </form>

            <div className="vx-stack">
              <Button type="submit" form="vaxie-first-profile-form" variant="primary" className="is-block">
                Criar minha carteira
              </Button>
              {onImportHealth ? (
                <Button
                  variant="secondary"
                  className="is-block"
                  icon={<Heartbeat size={18} />}
                  iconPosition="start"
                  onClick={onImportHealth}
                >
                  Importar do App Saúde
                </Button>
              ) : null}
              <Button
                variant="secondary"
                className="is-block"
                icon={<Sparkle size={18} />}
                iconPosition="start"
                onClick={loadDemoData}
              >
                Usar exemplo
              </Button>
            </div>
          </VaxieScene>
        </main>
      </div>
    </div>
  );
};
