import { useState } from 'react';
import { Compass, Plus, ShieldCheck, SignOut, Trash, Virus } from '@phosphor-icons/react';
import {
  AlertDialog,
  Button,
  DatePicker,
  Modal,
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

  // Modais / Sheets
  const [registerOpen, setRegisterOpen] = useState(false);
  const [healthCenterOpen, setHealthCenterOpen] = useState(false);
  const [vaccineInfoName, setVaccineInfoName] = useState<string | null>(null);
  const [profileSheetOpen, setProfileSheetOpen] = useState(false);
  const [clearAlertOpen, setClearAlertOpen] = useState(false);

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

      {/* Container Mobile-First PWA */}
      <div
        className={isTealTab ? 'vaxie-bg-teal-mesh' : 'vaxie-bg-mint-mesh'}
        style={{
          width: '100%',
          maxWidth: 480,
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

        <main style={{ flex: 1 }}>
          {tab === 'passport' ? (
            <PassportScreen
              onSelectVaccine={(name) => setVaccineInfoName(name)}
              onNotify={(msg) => toasts.push({ title: msg, tone: 'success' })}
            />
          ) : null}

          {tab === 'reminder' ? (
            <ReminderScreen
              onFindHealthCenter={() => handleOpenHealthCenters()}
              onSelectVaccineInfo={(name) => setVaccineInfoName(name)}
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

        {/* FAB para adicionar vacina */}
        {tab === 'passport' || tab === 'reminder' ? (
          <button
            type="button"
            aria-label={t('registerVaccineTitle')}
            className="vaxie-btn-motion vaxie-btn-teal-glow"
            onClick={() => setRegisterOpen(true)}
            style={{
              position: 'fixed',
              bottom: 80,
              right: 'max(20px, calc(50% - 220px))',
              width: 56,
              height: 56,
              borderRadius: '50%',
              border: '2px solid rgba(255,255,255,0.6)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              zIndex: 35,
            }}
          >
            <Plus size={26} weight="bold" />
          </button>
        ) : null}

        <div style={{ position: 'fixed', bottom: 0, width: '100%', maxWidth: 480, zIndex: 30 }}>
          <VaxieTabBar activeTab={tab} onChange={setTab} />
        </div>
      </div>

      {/* Modal: Register Vaccine + OCR */}
      <Modal
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        title={t('registerVaccineTitle')}
        footer={
          <div style={{ display: 'flex', gap: 10, width: '100%' }}>
            <Button variant="secondary" onClick={() => setRegisterOpen(false)} style={{ flex: 1 }}>
              Cancelar
            </Button>
            <Button className="vaxie-btn-motion vaxie-btn-teal-glow" onClick={handleSaveVaccine} style={{ flex: 2 }}>
              {t('registerBtn')}
            </Button>
          </div>
        }
      >
        <div className="vaxie-mobile-scope" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <VaxiePhotoCaptureButton
            label={ocrBusy ? t('ocrReading') : t('photoCard')}
            onFileSelected={handleOcrPhoto}
          />
          <TextField label={t('diseaseProtection')} value={disease} onChange={setDisease} placeholder="Febre Amarela" />
          <TextField label={t('vaccineName')} value={vaccineName} onChange={setVaccineName} placeholder="Yellow Fever (Attenuated)" />
          <TextField label={t('batchNumber')} value={batchNumber} onChange={setBatchNumber} placeholder="BM-2026-09B" />
          <DatePicker label={t('appliedAt')} value={appliedDate} onChange={setAppliedDate} />
          <DatePicker label={t('expirationTime')} value={expirationDate} onChange={setExpirationDate} />
          <VaxieDoseSelector value={dose} onChange={setDose} label={t('doseNumber')} />
        </div>
      </Modal>

      {/* Modal: Find a Health Center (Google Maps / OSM) */}
      <Modal
        open={healthCenterOpen}
        onClose={() => setHealthCenterOpen(false)}
        title={t('findHealthCenter')}
      >
        <div className="vaxie-mobile-scope" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ flex: 1 }}>
              <TextField
                label={t('searchByLocation')}
                value={cityQuery}
                onChange={setCityQuery}
                placeholder="Belo Horizonte, MG"
              />
            </div>
            <button
              type="button"
              aria-label="Buscar por localização"
              className="vaxie-btn-motion vaxie-btn-teal-glow"
              onClick={() => handleOpenHealthCenters(cityQuery)}
              style={{
                alignSelf: 'flex-end',
                height: 48,
                width: 48,
                borderRadius: '50%',
                border: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <Compass size={22} />
            </button>
          </div>

          {loadingCenters ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--muted)', fontSize: 14 }}>
              Buscando unidades de saúde próximas...
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: '52vh', overflowY: 'auto' }}>
              {centers.map((c) => (
                <HealthCenterCard
                  key={c.id}
                  name={c.name}
                  address={c.address}
                  distanceLabel={`${c.distanceKm} km away`}
                  onPhoneClick={() => c.phone && window.open(`tel:${c.phone}`)}
                  onEmailClick={() => c.email && window.open(`mailto:${c.email}`)}
                />
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* Modal: Vaccine Info (Guia de Referência OMS / PNI) */}
      <Modal
        open={Boolean(matchedRef)}
        onClose={() => setVaccineInfoName(null)}
        title={t('vaccineInfoTitle')}
      >
        {matchedRef ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="vaxie-bg-teal-mesh" style={{ borderRadius: 18, padding: 16 }}>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{matchedRef.name}</div>
              <div style={{ fontSize: 12, opacity: 0.9 }}>{matchedRef.manufacturer}</div>
            </div>
            <div style={{ fontSize: 14, lineHeight: 1.55, color: 'var(--ink)' }}>
              {matchedRef.summary}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--vaxie-teal-700)', marginBottom: 6 }}>
                {t('protectsAgainst')}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {matchedRef.protectsAgainst.map((d) => (
                  <div key={d} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                    <Virus size={16} color="var(--vaxie-teal-500)" weight="duotone" />
                    <span>{d}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <Button
                className="vaxie-btn-motion vaxie-btn-teal-glow"
                style={{ flex: 1 }}
                onClick={() => {
                  setVaccineName(matchedRef.name);
                  setVaccineInfoName(null);
                  setRegisterOpen(true);
                }}
              >
                {t('registerVaccineTitle')}
              </Button>
              <Button
                variant="secondary"
                style={{ flex: 1 }}
                onClick={() => {
                  setVaccineInfoName(null);
                  handleOpenHealthCenters();
                }}
              >
                {t('searchHealthCenter')}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Bottom Sheet: Perfis, Idioma e LGPD */}
      <VaxieBottomSheet
        open={profileSheetOpen}
        onClose={() => setProfileSheetOpen(false)}
        title={t('selectProfile')}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {profiles.map((p) => (
            <VaxiePillRow
              key={p.id}
              label={`${p.name} (${p.role})${p.id === activeProfile.id ? ' ✓' : ''}`}
              onClick={() => {
                setActiveProfileId(p.id);
                setProfileSheetOpen(false);
                toasts.push({ title: `Perfil ativo: ${p.name}`, tone: 'info' });
              }}
            />
          ))}

          <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
            <input
              type="text"
              value={newProfileName}
              onChange={(e) => setNewProfileName(e.target.value)}
              placeholder={t('addProfile')}
              style={{
                flex: 1,
                height: 44,
                borderRadius: 999,
                border: '1px solid var(--field-border)',
                padding: '0 14px',
                fontFamily: 'var(--font-sans)',
              }}
            />
            <Button
              className="vaxie-btn-motion vaxie-btn-teal-glow"
              onClick={() => {
                if (!newProfileName.trim()) return;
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
              +
            </Button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 6 }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{t('language')}</span>
            <div style={{ display: 'flex', gap: 6 }}>
              {(['pt', 'en', 'es'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLocale(l)}
                  style={{
                    border: '1px solid var(--line)',
                    background: locale === l ? 'var(--vaxie-teal-500)' : '#FFFFFF',
                    color: locale === l ? '#FFFFFF' : 'var(--ink)',
                    borderRadius: 999,
                    padding: '4px 12px',
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                  }}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--line)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--vaxie-teal-700)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={16} />
              <span>{t('privacyLgpd')}</span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button
                variant="secondary"
                style={{ flex: 1 }}
                onClick={() => {
                  exportLgpdJson({ profiles, records });
                  toasts.push({ title: 'Dados exportados (JSON)', tone: 'success' });
                }}
              >
                {t('exportJson')}
              </Button>
              <Button
                className="vaxie-btn-motion vaxie-btn-coral-glow"
                onClick={() => setClearAlertOpen(true)}
              >
                <Trash size={16} />
              </Button>
              <Button
                variant="secondary"
                onClick={async () => {
                  await signOutGoogle();
                  logout();
                  setProfileSheetOpen(false);
                }}
              >
                <SignOut size={16} />
              </Button>
            </div>
          </div>
        </div>
      </VaxieBottomSheet>

      <AlertDialog
        open={clearAlertOpen}
        onClose={() => setClearAlertOpen(false)}
        tone="danger"
        title={t('clearData')}
        description="Todos os registros locais serão removidos deste dispositivo (LGPD)."
        actions={[
          <Button key="cancel" variant="secondary" onClick={() => setClearAlertOpen(false)}>
            Cancelar
          </Button>,
          <Button
            key="confirm"
            className="vaxie-btn-motion vaxie-btn-coral-glow"
            onClick={() => {
              clearAllLocalData();
              setClearAlertOpen(false);
              setProfileSheetOpen(false);
              toasts.push({ title: 'Dados locais apagados', tone: 'error' });
            }}
          >
            Apagar
          </Button>,
        ]}
      />
    </div>
  );
}
