import React, { useState } from 'react';
import { Heartbeat, ShieldCheck, Sparkle } from '@phosphor-icons/react';
import { Button, DatePicker, TextField } from '../ds';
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
  const [isPregnant, setIsPregnant] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Informe seu nome completo para criar a carteira.');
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
      lifeStage: inferLifeStage(birthDate, isPregnant),
    });
    onCreated?.(name.trim());
  };

  return (
    <div
      style={{
        minHeight: '100dvh',
        background: '#163D3C',
        display: 'flex',
        justifyContent: 'center',
        fontFamily: 'var(--font-sans)',
      }}
    >
      <div
        className="vaxie-bg-teal-mesh"
        style={{
          width: '100%',
          maxWidth: 'var(--vaxie-phone-max)',
          minHeight: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxShadow: '0 0 60px rgba(0, 0, 0, 0.35)',
        }}
      >
        {/* ZONA DE LEITURA (TOPO) */}
        <div
          style={{
            padding: 'calc(20px + var(--vaxie-safe-top)) var(--vaxie-gutter) 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            flex: 1,
          }}
        >
          <div style={{ color: '#FFFFFF' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.06em',
                opacity: 0.9,
                marginBottom: 8,
              }}
            >
              <ShieldCheck size={18} weight="fill" color="#FBB04C" />
              <span>VAXIE · PRIMEIRO ACESSO</span>
            </div>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, lineHeight: 1.15 }}>
              Crie sua carteira do zero
            </h1>
            <p style={{ margin: '6px 0 0', fontSize: 13.5, opacity: 0.9, lineHeight: 1.45 }}>
              Seus dados ficam salvos só no seu aparelho para posicionar você na linha do tempo do SUS (PNI) e validar viagens.
            </p>
          </div>

          <form
            id="vaxie-first-profile-form"
            onSubmit={handleSubmit}
            className="vaxie-glass-card vaxie-mobile-scope"
            style={{
              borderRadius: 22,
              padding: '18px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <TextField
              label="Nome completo"
              value={name}
              onChange={(v) => {
                setName(v);
                if (error) setError('');
              }}
              placeholder="Ex.: Ana Paula Souza"
            />
            {error ? (
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--vaxie-coral-500)', marginTop: -8 }}>
                {error}
              </div>
            ) : null}

            <DatePicker
              label="Data de nascimento"
              value={birthDate}
              onChange={setBirthDate}
            />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--vaxie-teal-700)' }}>
                Está gestante? (Calendário PNI)
              </span>
              <button
                type="button"
                aria-pressed={isPregnant}
                className="vaxie-chip-hit"
                onClick={() => setIsPregnant((v) => !v)}
                style={{
                  height: 32,
                  padding: '0 14px',
                  borderRadius: 999,
                  border: isPregnant ? '1.5px solid var(--vaxie-teal-500)' : '1px solid #D4E7E6',
                  background: isPregnant ? 'var(--vaxie-teal-50)' : '#F5FAFA',
                  color: isPregnant ? 'var(--vaxie-teal-700)' : '#4A5F5F',
                  fontFamily: 'var(--font-sans)',
                  fontSize: 12,
                  fontWeight: isPregnant ? 700 : 500,
                  cursor: 'pointer',
                }}
              >
                {isPregnant ? 'Sim · Gestante' : 'Não'}
              </button>
            </div>

            <TextField
              label="CPF ou Passaporte (opcional)"
              value={documentId}
              onChange={setDocumentId}
              placeholder="000.000.000-00"
            />
            <TextField
              label="Cartão do SUS — CNS (opcional)"
              value={cnsNumber}
              onChange={setCnsNumber}
              placeholder="704 2087 1635 0001"
            />
          </form>
        </div>

        {/* ZONA DO POLEGAR (BASE) */}
        <div
          style={{
            padding: '12px var(--vaxie-gutter) calc(20px + var(--vaxie-safe-bottom))',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <Button
            type="submit"
            form="vaxie-first-profile-form"
            className="vaxie-btn-motion vaxie-btn-amber-glow"
            style={{ width: '100%', minHeight: 48 }}
          >
            <span>Criar minha carteira</span>
          </Button>

          <div style={{ display: 'flex', gap: 10 }}>
            {onImportHealth ? (
              <button
                type="button"
                className="vaxie-btn-motion"
                onClick={onImportHealth}
                style={{
                  flex: 1,
                  minHeight: 44,
                  borderRadius: 999,
                  border: '1px solid rgba(255,255,255,0.35)',
                  background: 'rgba(255,255,255,0.14)',
                  color: '#FFFFFF',
                  fontFamily: 'var(--font-sans)',
                  fontSize: 12,
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  cursor: 'pointer',
                }}
              >
                <Heartbeat size={16} weight="bold" />
                <span>App Saúde</span>
              </button>
            ) : null}
            <button
              type="button"
              className="vaxie-btn-motion"
              onClick={loadDemoData}
              style={{
                flex: 1,
                minHeight: 44,
                borderRadius: 999,
                border: '1px solid rgba(255,255,255,0.35)',
                background: 'rgba(255,255,255,0.14)',
                color: '#FFFFFF',
                fontFamily: 'var(--font-sans)',
                fontSize: 12,
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                cursor: 'pointer',
              }}
            >
              <Sparkle size={16} weight="fill" />
              <span>Usar exemplo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
