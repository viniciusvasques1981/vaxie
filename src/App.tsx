import { useState } from 'react';
import { ClipboardText, Compass, Heartbeat, MapPin, ShieldCheck, SignOut, Trash, Virus } from '@phosphor-icons/react';
import {
  Button,
  DatePicker,
  TextField,
  ToastRegion,
  useToasts,
} from './ds';
import {
  DoseOption,
  HealthCenterCard,
  VaxieBottomSheet,
  VaxieDoseSelector,
  VaxieHeader,
  VaxiePhotoCaptureButton,
  VaxiePillRow,
  VaxieTab,
  VaxieTabBar,
} from './components/vaxie';
import { VACCINE_REFERENCES } from './data/susSchedule';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { PassportScreen } from './screens/PassportScreen';
import { ReminderScreen } from './screens/ReminderScreen';
import { TravelScreen } from './screens/TravelScreen';
import { exportLgpdJson } from './services/exportService';
import { searchHealthCenters } from './services/healthCenterService';
import { readVaccineCardOcr } from './services/ocrService';
import { signOutGoogle } from './services/firebaseService';
import { useVaxie } from './state/vaxieStore';
import type { HealthCenterResult } from './types/vaxie';

export default function App() {
  const {
    isAuthenticated,
    activeProfile,
    profiles,
    records,
    locale,
    t,
    setLocale,
    setActiveProfileId,
    addProfile,
    addRecord,
    clearAllLocalData,
    logout,
  } = useVaxie();

  const toasts = useToasts();
  const [tab, setTab] = useState<VaxieTab>('passport');

  // Todos os modais/drawers são Bottom Sheets vindos da base da tela
  const [registerOpen, setRegisterOpen] = useState(false);
  const [healthCenterOpen, setHealthCenterOpen] = useState(false);
  const [vaccineInfoName, setVaccineInfoName] = useState<string | null>(null);
  const [profileSheetOpen, setProfileSheetOpen] = useState(false);
  const [clearSheetOpen, setClearSheetOpen] = useState(false);

  // Form Register Vaccine + OCR
  const [disease, setDisease] = useState('');
  const [vaccineName, setVaccineName] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [appliedDate, setAppliedDate] = useState(new Date().toISOString().slice(0, 10));
  const [expirationDate, setExpirationDate] = useState('');
  const [dose, setDose] = useState<DoseOption>('dose 1');
  const [ocrBusy, setOcrBusy] = useState(false);

  // Health Center Finder
  const [cityQuery, setCityQuery] = useState('');
  const [centers, setCenters] = useState<HealthCenterResult[]>([]);
  const [loadingCenters, setLoadingCenters] = useState(false);
  const [selectedCenterForMap, setSelectedCenterForMap] = useState<HealthCenterResult | null>(null);

  // Add Profile inline form
  const [newProfileName, setNewProfileName] = useState('');

  if (!isAuthenticated) {
    return (
      <>
        <ToastRegion toasts={toasts} />
        <OnboardingScreen onSuccess={(msg) => toasts.push({ title: msg, tone: 'success' })} />
      </>
    );
  }

  const handleOpenHealthCenters = async (query = cityQuery) => {
    setHealthCenterOpen(true);
    setLoadingCenters(true);
    try {
      let lat: number | undefined;
      let lng: number | undefined;
      if (!query && navigator.geolocation) {
        await new Promise<void>((resolve) => {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              lat = pos.coords.latitude;
              lng = pos.coords.longitude;
              resolve();
            },
            () => resolve(),
            { timeout: 3000 },
          );
        });
      }
      const res = await searchHealthCenters({ lat, lng, cityQuery: query });
      setCenters(res);
    } finally {
      setLoadingCenters(false);
    }
  };

  const handleOcrPhoto = async (file: File | null) => {
    if (!file) return;
    setOcrBusy(true);
    try {
      const extracted = await readVaccineCardOcr(file);
      if (extracted.vaccineName) setVaccineName(extracted.vaccineName);
      if (extracted.batchNumber) setBatchNumber(extracted.batchNumber);
      if (extracted.date) setAppliedDate(extracted.date);
      toasts.push({
        title: extracted.vaccineName
          ? `OCR detectou: ${extracted.vaccineName}`
          : 'Foto anexada! Preencha os campos se necessário.',
        tone: 'info',
      });
    } catch {
      toasts.push({ title: 'Foto anexada como backup!', tone: 'info' });
    } finally {
      setOcrBusy(false);
    }
  };

  const handleSaveVaccine = () => {
    if (!vaccineName.trim()) {
      toasts.push({ title: 'Informe o nome da vacina', tone: 'alert' });
      return;
    }
    addRecord({
      profileId: activeProfile.id,
      vaccineName: vaccineName.trim(),
      diseaseProtection: disease.trim() || vaccineName.trim(),
      batchNumber: batchNumber.trim(),
      appliedDate,
      expirationDate: expirationDate.trim() || undefined,
      dose,
    });
    setRegisterOpen(false);
    setDisease('');
    setVaccineName('');
    setBatchNumber('');
    setExpirationDate('');
    toasts.push({ title: 'Vacina salva no passaporte!', tone: 'success' });
  };

  const matchedRef = vaccineInfoName
    ? VACCINE_REFERENCES.find((r) =>
        r.name.toLowerCase().includes(vaccineInfoName.toLowerCase().split(' ')[0]),
      ) ?? {
        id: 'custom',
        name: vaccineInfoName,
        manufacturer: 'OMS / PNI-SUS',
        summary: `Imunizante registrado para proteção contra ${vaccineInfoName}. Consulte uma UBS ou clínica credenciada para orientações sobre esquema de doses e reforços.`,
        protectsAgainst: [vaccineInfoName],
        sideEffects: 'Sensibilidade leve no local da aplicação.',
        source: 'OMS / Ministério da Saúde',
      }
    : null;

  const isTealTab = tab === 'passport' || tab === 'travel';
  const headerTitle =
    tab === 'passport'
      ? t('passportTitle')
      : tab === 'reminder'
        ? t('reminderTitle')
        : 'Travel Planning';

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
      <ToastRegion toasts={toasts} />

      {/* Container Mobile-First 6" (360px–412px) */}
      <div
        className={isTealTab ? 'vaxie-bg-teal-mesh' : 'vaxie-bg-mint-mesh'}
        style={{
          width: '100%',
          maxWidth: 'var(--vaxie-phone-max)',
          minHeight: '100dvh',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 0 60px rgba(0, 0, 0, 0.35)',
        }}
      >
        <div style={{ position: 'sticky', top: 0, zIndex: 30 }}>
          <VaxieHeader
            title={headerTitle}
            variant={isTealTab ? 'teal' : 'mint'}
            onProfileClick={() => setProfileSheetOpen(true)}
            onNotificationsClick={() =>
              toasts.push({ title: `${activeProfile.name}: ${t('offlineReady')}`, tone: 'info' })
            }
          />
        </div>

        <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {tab === 'passport' ? (
            <PassportScreen
              onSelectVaccine={(name) => setVaccineInfoName(name)}
              onAddVaccine={() => setRegisterOpen(true)}
              onNotify={(msg) => toasts.push({ title: msg, tone: 'success' })}
            />
          ) : null}

          {tab === 'reminder' ? (
            <ReminderScreen
              onFindHealthCenter={() => handleOpenHealthCenters()}
              onSelectVaccineInfo={(name) => setVaccineInfoName(name)}
              onAddVaccine={() => setRegisterOpen(true)}
              onNotify={(msg) => toasts.push({ title: msg, tone: 'success' })}
            />
          ) : null}

          {tab === 'travel' ? (
            <TravelScreen
              onFindHealthCenter={() => handleOpenHealthCenters()}
              onSelectVaccineInfo={(name) => setVaccineInfoName(name)}
            />
          ) : null}
        </main>

        <div style={{ position: 'fixed', bottom: 0, width: '100%', maxWidth: 'var(--vaxie-phone-max)', zIndex: 30 }}>
          <VaxieTabBar activeTab={tab} onChange={setTab} />
        </div>
      </div>

      {/* Bottom Sheet: Register Vaccine + OCR (ações no rodapé) */}
      <VaxieBottomSheet
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        title={t('registerVaccineTitle')}
        footer={
          <div style={{ display: 'flex', gap: 10 }}>
            <Button variant="secondary" onClick={() => setRegisterOpen(false)} style={{ flex: 1, minHeight: 46 }}>
              Cancelar
            </Button>
            <Button
              className="vaxie-btn-motion vaxie-btn-teal-glow"
              onClick={handleSaveVaccine}
              style={{ flex: 2, minHeight: 46 }}
            >
              {t('registerBtn')}
            </Button>
          </div>
        }
      >
        <div className="vaxie-mobile-scope" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <VaxiePhotoCaptureButton
              label={ocrBusy ? t('ocrReading') : t('photoCard')}
              onFileSelected={handleOcrPhoto}
            />
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6, paddingLeft: 6 }}>
              Opcional: preenche nome, lote e data automaticamente pela foto.
            </div>
          </div>
          <TextField label={t('diseaseProtection')} value={disease} onChange={setDisease} placeholder="Febre Amarela" />
          <TextField label={t('vaccineName')} value={vaccineName} onChange={setVaccineName} placeholder="Yellow Fever (Attenuated)" />
          <TextField label={t('batchNumber')} value={batchNumber} onChange={setBatchNumber} placeholder="BM-2026-09B" />
          <DatePicker label={t('appliedAt')} value={appliedDate} onChange={setAppliedDate} />
          <DatePicker label={t('expirationTime')} value={expirationDate} onChange={setExpirationDate} />
          <VaxieDoseSelector value={dose} onChange={setDose} label={t('doseNumber')} />
        </div>
      </VaxieBottomSheet>

      {/* Bottom Sheet: Find a Health Center (resultados no topo, busca completa em baixo) */}
      <VaxieBottomSheet
        open={healthCenterOpen}
        onClose={() => setHealthCenterOpen(false)}
        title={t('findHealthCenter')}
        footer={
          <div className="vaxie-mobile-scope" style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <TextField
                label={t('searchByLocation')}
                value={cityQuery}
                onChange={setCityQuery}
                placeholder="Belo Horizonte, MG"
              />
            </div>
            <Button
              className="vaxie-btn-motion vaxie-btn-teal-glow"
              onClick={() => handleOpenHealthCenters(cityQuery)}
              style={{ minHeight: 48, padding: '0 18px', flexShrink: 0 }}
            >
              <Compass size={18} />
              <span>Buscar</span>
            </Button>
          </div>
        }
      >
        {loadingCenters ? (
          <div style={{ padding: 28, textAlign: 'center', color: 'var(--muted)', fontSize: 14 }}>
            Buscando unidades de saúde próximas...
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <img
              src={`${import.meta.env.BASE_URL}img/health-center-clinic.jpg`}
              alt="Sala de Vacinação"
              style={{
                width: '100%',
                height: 150,
                objectFit: 'cover',
                objectPosition: 'center 35%',
                borderRadius: 18,
              }}
            />
            {centers.map((c) => (
              <HealthCenterCard
                key={c.id}
                name={c.name}
                address={c.address}
                distanceLabel={`${c.distanceKm} km away`}
                onMapClick={() => setSelectedCenterForMap(c)}
                onPhoneClick={c.phone ? () => window.open(`tel:${c.phone}`) : undefined}
                onEmailClick={c.email ? () => window.open(`mailto:${c.email}`) : undefined}
              />
            ))}
          </div>
        )}
      </VaxieBottomSheet>

      {/* Bottom Sheet: Vaccine Info (leitura no topo, botões na base) */}
      <VaxieBottomSheet
        open={Boolean(matchedRef)}
        onClose={() => setVaccineInfoName(null)}
        title={t('vaccineInfoTitle')}
        footer={
          matchedRef ? (
            <div style={{ display: 'flex', gap: 10 }}>
              <Button
                variant="secondary"
                style={{ flex: 1, minHeight: 46 }}
                onClick={() => {
                  setVaccineInfoName(null);
                  handleOpenHealthCenters();
                }}
              >
                {t('searchHealthCenter')}
              </Button>
              <Button
                className="vaxie-btn-motion vaxie-btn-teal-glow"
                style={{ flex: 1, minHeight: 46 }}
                onClick={() => {
                  setVaccineName(matchedRef.name);
                  setVaccineInfoName(null);
                  setRegisterOpen(true);
                }}
              >
                {t('registerVaccineTitle')}
              </Button>
            </div>
          ) : undefined
        }
      >
        {matchedRef ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="vaxie-bg-teal-mesh" style={{ borderRadius: 18, padding: 16 }}>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{matchedRef.name}</div>
              <div style={{ fontSize: 12, opacity: 0.9, marginTop: 2 }}>{matchedRef.manufacturer}</div>
            </div>
            <div style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--ink)' }}>
              {matchedRef.summary}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--vaxie-teal-700)', marginBottom: 8 }}>
                {t('protectsAgainst')}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {matchedRef.protectsAgainst.map((d) => (
                  <div key={d} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                    <Virus size={16} color="var(--vaxie-teal-500)" weight="duotone" />
                    <span>{d}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </VaxieBottomSheet>

      {/* Bottom Sheet: Perfis, Idioma e LGPD (reorganizado com respiro e ações em texto) */}
      <VaxieBottomSheet
        open={profileSheetOpen}
        onClose={() => setProfileSheetOpen(false)}
        title={t('selectProfile')}
        subtitle="Troque de carteira, adicione dependentes ou gerencie sua privacidade."
        footer={
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Button
              variant="secondary"
              style={{ width: '100%', minHeight: 46, justifyContent: 'center' }}
              onClick={() => {
                exportLgpdJson({ profiles, records });
                toasts.push({ title: 'Dados exportados (JSON)', tone: 'success' });
              }}
            >
              <ShieldCheck size={18} />
              <span>{t('exportJson')}</span>
            </Button>

            <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', paddingTop: 4 }}>
              <button
                type="button"
                onClick={() => setClearSheetOpen(true)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--vaxie-coral-500)',
                  fontFamily: 'var(--font-sans)',
                  fontSize: 13,
                  fontWeight: 600,
                  padding: '8px 12px',
                  minHeight: 40,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  cursor: 'pointer',
                }}
              >
                <Trash size={15} />
                <span>{t('clearData')}</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  await signOutGoogle();
                  logout();
                  setProfileSheetOpen(false);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--muted)',
                  fontFamily: 'var(--font-sans)',
                  fontSize: 13,
                  fontWeight: 600,
                  padding: '8px 12px',
                  minHeight: 40,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  cursor: 'pointer',
                }}
              >
                <SignOut size={15} />
                <span>Sair da conta</span>
              </button>
            </div>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {/* Lista de Perfis */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {profiles.map((p) => {
              const roleLabel =
                p.role === 'titular'
                  ? 'Titular'
                  : p.role === 'dependent'
                    ? 'Dependente'
                    : 'Paciente';
              return (
                <VaxiePillRow
                  key={p.id}
                  label={p.name}
                  subtitle={roleLabel}
                  iconName="user"
                  selected={p.id === activeProfile.id}
                  onClick={() => {
                    setActiveProfileId(p.id);
                    setProfileSheetOpen(false);
                    toasts.push({ title: `Perfil ativo: ${p.name}`, tone: 'info' });
                  }}
                />
              );
            })}
          </div>

          {/* Adicionar novo perfil */}
          <div className="vaxie-mobile-scope" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <TextField
              label={t('addProfile')}
              value={newProfileName}
              onChange={setNewProfileName}
              placeholder="Ex.: Maria Silva (Mãe)"
            />
            <Button
              variant="secondary"
              style={{ width: '100%', minHeight: 44, justifyContent: 'center' }}
              onClick={() => {
                if (!newProfileName.trim()) {
                  toasts.push({ title: 'Digite o nome do perfil', tone: 'alert' });
                  return;
                }
                addProfile({
                  name: newProfileName.trim(),
                  birthDate: '2024-01-15',
                  country: 'Brazil',
                  documentId: 'SUS-LOCAL',
                  role: 'dependent',
                  lifeStage: 'child',
                });
                setNewProfileName('');
                toasts.push({ title: 'Perfil criado!', tone: 'success' });
              }}
            >
              Adicionar perfil
            </Button>
          </div>

          {/* Controle segmentado de Idioma em texto */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--vaxie-teal-700)' }}>
              {t('language')}
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 6,
                background: 'var(--surface-2)',
                padding: 4,
                borderRadius: 999,
              }}
            >
              {(
                [
                  { id: 'pt', label: 'Português' },
                  { id: 'en', label: 'English' },
                  { id: 'es', label: 'Español' },
                ] as const
              ).map((item) => {
                const active = locale === item.id;
                return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLocale(item.id)}
                  style={{
                    minHeight: 36,
                    border: 'none',
                    background: active ? '#FFFFFF' : 'transparent',
                    color: active ? 'var(--vaxie-teal-700)' : 'var(--muted)',
                    borderRadius: 999,
                    fontFamily: 'var(--font-sans)',
                    fontSize: 12,
                    fontWeight: active ? 700 : 500,
                    boxShadow: active ? '0 2px 8px rgba(20,62,61,0.08)' : 'none',
                    cursor: 'pointer',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
            </div>
          </div>

          {/* Itens do Drawer original: Health App & Terms of Use */}
          <div style={{ borderTop: '1px solid var(--line)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <button
              type="button"
              onClick={() => toasts.push({ title: 'Apple Health / Health Connect: sincronização disponível na Fase 2', tone: 'info' })}
              style={{
                background: 'none',
                border: 'none',
                padding: '10px 4px',
                minHeight: 44,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                fontFamily: 'var(--font-sans)',
                fontSize: 14,
                fontWeight: 500,
                color: 'var(--ink)',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <Heartbeat size={20} color="var(--vaxie-teal-600)" />
              <span>Conectar ao App de Saúde</span>
            </button>

            <button
              type="button"
              onClick={() => toasts.push({ title: 'Termos de Uso & LGPD: dados criptografados localmente', tone: 'info' })}
              style={{
                background: 'none',
                border: 'none',
                padding: '10px 4px',
                minHeight: 44,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                fontFamily: 'var(--font-sans)',
                fontSize: 14,
                fontWeight: 500,
                color: 'var(--ink)',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <ClipboardText size={20} color="var(--vaxie-teal-600)" />
              <span>Termos de Uso &amp; Privacidade</span>
            </button>
          </div>
        </div>
      </VaxieBottomSheet>

      {/* Bottom Sheet: Mapa & Traçar Rota (Mapa.png) */}
      <VaxieBottomSheet
        open={Boolean(selectedCenterForMap)}
        onClose={() => setSelectedCenterForMap(null)}
        title={selectedCenterForMap?.name ?? ''}
        subtitle={selectedCenterForMap?.address}
        footer={
          selectedCenterForMap ? (
            <Button
              className="vaxie-btn-motion vaxie-btn-teal-glow"
              style={{ width: '100%', minHeight: 48, justifyContent: 'center' }}
              onClick={() => {
                window.open(
                  `https://www.google.com/maps/dir/?api=1&destination=${selectedCenterForMap.lat},${selectedCenterForMap.lng}`,
                  '_blank',
                );
              }}
            >
              <MapPin size={18} weight="bold" />
              <span>Traçar rota</span>
            </Button>
          ) : undefined
        }
      >
        {selectedCenterForMap ? (
          <div style={{ borderRadius: 20, overflow: 'hidden', border: '1px solid var(--line)', height: 240 }}>
            <iframe
              title={`Mapa de ${selectedCenterForMap.name}`}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${selectedCenterForMap.lng - 0.01},${selectedCenterForMap.lat - 0.01},${selectedCenterForMap.lng + 0.01},${selectedCenterForMap.lat + 0.01}&layer=mapnik&marker=${selectedCenterForMap.lat},${selectedCenterForMap.lng}`}
            />
          </div>
        ) : null}
      </VaxieBottomSheet>

      {/* Bottom Sheet de confirmação (substitui AlertDialog centrado) */}
      <VaxieBottomSheet
        open={clearSheetOpen}
        onClose={() => setClearSheetOpen(false)}
        title={t('clearData')}
        subtitle="Todos os registros locais serão removidos deste dispositivo (LGPD)."
        footer={
          <div style={{ display: 'flex', gap: 10 }}>
            <Button variant="secondary" style={{ flex: 1, minHeight: 46 }} onClick={() => setClearSheetOpen(false)}>
              Cancelar
            </Button>
            <Button
              className="vaxie-btn-motion vaxie-btn-coral-glow"
              style={{ flex: 1, minHeight: 46 }}
              onClick={() => {
                clearAllLocalData();
                setClearSheetOpen(false);
                setProfileSheetOpen(false);
                toasts.push({ title: 'Dados locais apagados', tone: 'error' });
              }}
            >
              Apagar
            </Button>
          </div>
        }
      >
        <div style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.5 }}>
          Esta ação não pode ser desfeita. Caso queira guardar uma cópia antes, use <strong>{t('exportJson')}</strong>.
        </div>
      </VaxieBottomSheet>
    </div>
  );
}
