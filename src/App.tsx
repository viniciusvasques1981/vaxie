import { useRef, useState } from 'react';
import {
  ClipboardText,
  Compass,
  Heartbeat,
  MapPin,
  PencilSimple,
  Plus,
  ShieldCheck,
  SignOut,
  Trash,
  UploadSimple,
  Virus,
} from '@phosphor-icons/react';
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
import { parseHealthExportFile } from './services/healthImportService';
import { readVaccineCardOcr } from './services/ocrService';
import { signOutGoogle } from './services/firebaseService';
import { useVaxie } from './state/vaxieStore';
import type { HealthCenterResult, LifeStage, ProfileRole, VaxieProfile } from './types/vaxie';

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
    updateProfile,
    removeProfile,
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

  // Cadastro / Edição de Perfil + Dados de Saúde + Exclusão + Importação iOS/Android
  const [profileFormOpen, setProfileFormOpen] = useState(false);
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [profileToDelete, setProfileToDelete] = useState<VaxieProfile | null>(null);
  const [healthImportOpen, setHealthImportOpen] = useState(false);
  const healthFileRef = useRef<HTMLInputElement>(null);

  const [pfName, setPfName] = useState('');
  const [pfBirthDate, setPfBirthDate] = useState('1995-01-01');
  const [pfCountry, setPfCountry] = useState('Brazil');
  const [pfDocument, setPfDocument] = useState('');
  const [pfRole, setPfRole] = useState<ProfileRole>('dependent');
  const [pfLifeStage, setPfLifeStage] = useState<LifeStage>('adult');
  const [pfBloodType, setPfBloodType] = useState('');
  const [pfAllergies, setPfAllergies] = useState('');
  const [pfConditions, setPfConditions] = useState('');
  const [pfEmergency, setPfEmergency] = useState('');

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

  const openProfileForm = (profile?: VaxieProfile) => {
    if (profile) {
      setEditingProfileId(profile.id);
      setPfName(profile.name);
      setPfBirthDate(profile.birthDate);
      setPfCountry(profile.country);
      setPfDocument(profile.documentId);
      setPfRole(profile.role);
      setPfLifeStage(profile.lifeStage);
      setPfBloodType(profile.health?.bloodType ?? '');
      setPfAllergies(profile.health?.allergies ?? '');
      setPfConditions(profile.health?.conditions ?? '');
      setPfEmergency(profile.health?.emergencyContact ?? '');
    } else {
      setEditingProfileId(null);
      setPfName('');
      setPfBirthDate('1995-01-01');
      setPfCountry('Brazil');
      setPfDocument('');
      setPfRole('dependent');
      setPfLifeStage('adult');
      setPfBloodType('');
      setPfAllergies('');
      setPfConditions('');
      setPfEmergency('');
    }
    setProfileFormOpen(true);
  };

  const handleSaveProfile = () => {
    if (!pfName.trim()) {
      toasts.push({ title: 'Informe o nome completo do perfil', tone: 'alert' });
      return;
    }
    const payload = {
      name: pfName.trim(),
      birthDate: pfBirthDate || '1995-01-01',
      country: pfCountry.trim() || 'Brazil',
      documentId: pfDocument.trim() || 'SUS-LOCAL',
      role: pfRole,
      lifeStage: pfLifeStage,
      health: {
        bloodType: pfBloodType.trim() || undefined,
        allergies: pfAllergies.trim() || undefined,
        conditions: pfConditions.trim() || undefined,
        emergencyContact: pfEmergency.trim() || undefined,
      },
    };
    if (editingProfileId) {
      updateProfile(editingProfileId, payload);
      toasts.push({ title: 'Dados do perfil atualizados!', tone: 'success' });
    } else {
      addProfile(payload);
      toasts.push({ title: 'Perfil cadastrado!', tone: 'success' });
    }
    setProfileFormOpen(false);
  };

  const handleImportHealthFile = async (file: File | null) => {
    if (!file) return;
    try {
      const imported = await parseHealthExportFile(file);
      if (imported.birthDate || imported.health) {
        updateProfile(activeProfile.id, {
          ...(imported.birthDate ? { birthDate: imported.birthDate } : {}),
          ...(imported.health
            ? { health: { ...(activeProfile.health ?? {}), ...imported.health } }
            : {}),
        });
      }
      imported.vaccines.forEach((v) => {
        addRecord({
          profileId: activeProfile.id,
          vaccineName: v.vaccineName,
          diseaseProtection: v.diseaseProtection,
          batchNumber: v.batchNumber,
          appliedDate: v.appliedDate,
          dose: v.dose,
        });
      });
      setHealthImportOpen(false);
      toasts.push({
        title: `Importação concluída: ${imported.vaccines.length} vacina(s) e dados de saúde`,
        tone: 'success',
      });
    } catch (err) {
      toasts.push({
        title: err instanceof Error ? err.message : 'Erro ao ler arquivo de saúde',
        tone: 'error',
      });
    }
  };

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
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Lista de Perfis com Editar e Excluir */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {profiles.map((p) => {
              const roleLabel =
                p.role === 'titular'
                  ? 'Titular'
                  : p.role === 'dependent'
                    ? 'Dependente'
                    : 'Paciente';
              const healthSummary = p.health?.bloodType ? ` · ${p.health.bloodType}` : '';
              return (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <VaxiePillRow
                      label={p.name}
                      subtitle={`${roleLabel}${healthSummary}`}
                      iconName="user"
                      selected={p.id === activeProfile.id}
                      onClick={() => {
                        setActiveProfileId(p.id);
                        setProfileSheetOpen(false);
                        toasts.push({ title: `Perfil ativo: ${p.name}`, tone: 'info' });
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    aria-label={`Editar ${p.name}`}
                    onClick={() => openProfileForm(p)}
                    style={{
                      width: 'var(--vaxie-touch-min)',
                      height: 'var(--vaxie-touch-min)',
                      borderRadius: '50%',
                      border: '1px solid var(--line)',
                      background: '#FFFFFF',
                      color: 'var(--vaxie-teal-700)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    <PencilSimple size={16} />
                  </button>
                  {profiles.length > 1 ? (
                    <button
                      type="button"
                      aria-label={`Excluir ${p.name}`}
                      onClick={() => setProfileToDelete(p)}
                      style={{
                        width: 'var(--vaxie-touch-min)',
                        height: 'var(--vaxie-touch-min)',
                        borderRadius: '50%',
                        border: '1px solid #F3D1D1',
                        background: '#FFF5F5',
                        color: 'var(--vaxie-coral-500)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
                      <Trash size={16} />
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>

          <Button
            className="vaxie-btn-motion vaxie-btn-teal-glow"
            style={{ width: '100%', minHeight: 46, justifyContent: 'center' }}
            onClick={() => openProfileForm()}
          >
            <Plus size={18} weight="bold" />
            <span>Cadastrar novo perfil</span>
          </Button>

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
                    aria-pressed={active}
                    className="vaxie-chip-hit"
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

          {/* Itens do Drawer: Importar App Saúde & Termos */}
          <div style={{ borderTop: '1px solid var(--line)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <button
              type="button"
              onClick={() => setHealthImportOpen(true)}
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
              <span>Importar do App Saúde (iOS / Android)</span>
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

      {/* Bottom Sheet: Cadastro / Edição de Usuário + Dados de Saúde */}
      <VaxieBottomSheet
        open={profileFormOpen}
        onClose={() => setProfileFormOpen(false)}
        title={editingProfileId ? 'Editar perfil e dados de saúde' : 'Novo perfil e dados de saúde'}
        subtitle="Personalize o calendário SUS (PNI) e mantenha dados críticos de saúde no passaporte."
        footer={
          <div style={{ display: 'flex', gap: 10 }}>
            <Button variant="secondary" style={{ flex: 1, minHeight: 46 }} onClick={() => setProfileFormOpen(false)}>
              Cancelar
            </Button>
            <Button
              className="vaxie-btn-motion vaxie-btn-teal-glow"
              style={{ flex: 2, minHeight: 46 }}
              onClick={handleSaveProfile}
            >
              Salvar perfil
            </Button>
          </div>
        }
      >
        <div className="vaxie-mobile-scope" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <TextField label="Nome completo" value={pfName} onChange={setPfName} placeholder="Ex.: Ellen Peartree" />
          <DatePicker label="Data de nascimento" value={pfBirthDate} onChange={setPfBirthDate} />
          <TextField label="País" value={pfCountry} onChange={setPfCountry} placeholder="Brazil" />
          <TextField label="Documento (CPF / Cartão SUS / Passaporte)" value={pfDocument} onChange={setPfDocument} placeholder="123.456.789-00" />

          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--vaxie-teal-700)', marginBottom: 8 }}>
              Tipo de perfil
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {(
                [
                  { id: 'titular', label: 'Titular' },
                  { id: 'dependent', label: 'Dependente' },
                  { id: 'patient', label: 'Paciente' },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={pfRole === r.id}
                  className="vaxie-chip-hit"
                  onClick={() => setPfRole(r.id)}
                  style={{
                    height: 34,
                    padding: '0 14px',
                    borderRadius: 999,
                    border: pfRole === r.id ? '1.5px solid var(--vaxie-teal-500)' : '1px solid #D4E7E6',
                    background: pfRole === r.id ? 'var(--vaxie-teal-50)' : '#F5FAFA',
                    color: pfRole === r.id ? 'var(--vaxie-teal-700)' : '#4A5F5F',
                    fontFamily: 'var(--font-sans)',
                    fontSize: 12,
                    fontWeight: pfRole === r.id ? 600 : 500,
                    cursor: 'pointer',
                  }}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--vaxie-teal-700)', marginBottom: 8 }}>
              Ciclo de vida (Calendário SUS)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {(
                [
                  { id: 'child', label: 'Criança' },
                  { id: 'adolescent', label: 'Adolescente' },
                  { id: 'adult', label: 'Adulto' },
                  { id: 'pregnant', label: 'Gestante' },
                  { id: 'elderly', label: 'Idoso (60+)' },
                ] as const
              ).map((ls) => (
                <button
                  key={ls.id}
                  type="button"
                  aria-pressed={pfLifeStage === ls.id}
                  className="vaxie-chip-hit"
                  onClick={() => setPfLifeStage(ls.id)}
                  style={{
                    height: 34,
                    padding: '0 14px',
                    borderRadius: 999,
                    border: pfLifeStage === ls.id ? '1.5px solid var(--vaxie-teal-500)' : '1px solid #D4E7E6',
                    background: pfLifeStage === ls.id ? 'var(--vaxie-teal-50)' : '#F5FAFA',
                    color: pfLifeStage === ls.id ? 'var(--vaxie-teal-700)' : '#4A5F5F',
                    fontFamily: 'var(--font-sans)',
                    fontSize: 12,
                    fontWeight: pfLifeStage === ls.id ? 600 : 500,
                    cursor: 'pointer',
                  }}
                >
                  {ls.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--line)', paddingTop: 14 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--vaxie-teal-700)', marginBottom: 10 }}>
              Dados de Saúde
            </div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--vaxie-teal-700)', marginBottom: 8 }}>
              Tipo sanguíneo
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bt) => (
                <button
                  key={bt}
                  type="button"
                  aria-pressed={pfBloodType === bt}
                  className="vaxie-chip-hit"
                  onClick={() => setPfBloodType(pfBloodType === bt ? '' : bt)}
                  style={{
                    height: 32,
                    padding: '0 12px',
                    borderRadius: 999,
                    border: pfBloodType === bt ? '1.5px solid var(--vaxie-teal-500)' : '1px solid #D4E7E6',
                    background: pfBloodType === bt ? 'var(--vaxie-teal-50)' : '#F5FAFA',
                    color: pfBloodType === bt ? 'var(--vaxie-teal-700)' : '#4A5F5F',
                    fontFamily: 'var(--font-sans)',
                    fontSize: 12,
                    fontWeight: pfBloodType === bt ? 700 : 500,
                    cursor: 'pointer',
                  }}
                >
                  {bt}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <TextField label="Alergias (ex.: ovo, látex, medicamentos)" value={pfAllergies} onChange={setPfAllergies} placeholder="Nenhuma conhecida" />
              <TextField label="Condições médicas" value={pfConditions} onChange={setPfConditions} placeholder="Ex.: Diabetes, Asma" />
              <TextField label="Contato de emergência" value={pfEmergency} onChange={setPfEmergency} placeholder="Nome e telefone" />
            </div>
          </div>
        </div>
      </VaxieBottomSheet>

      {/* Bottom Sheet: Importar do App Saúde (iOS Apple Health / Android Health Connect & FHIR) */}
      <VaxieBottomSheet
        open={healthImportOpen}
        onClose={() => setHealthImportOpen(false)}
        title="Importar do App de Saúde"
        subtitle={`Os dados serão importados para o perfil ativo (${activeProfile.name}).`}
        footer={
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <input
              ref={healthFileRef}
              type="file"
              accept=".xml,.json,text/xml,application/json"
              style={{ display: 'none' }}
              onChange={(e) => {
                handleImportHealthFile(e.target.files?.[0] ?? null);
                e.target.value = '';
              }}
            />
            <Button
              className="vaxie-btn-motion vaxie-btn-teal-glow"
              style={{ width: '100%', minHeight: 48, justifyContent: 'center' }}
              onClick={() => healthFileRef.current?.click()}
            >
              <UploadSimple size={18} weight="bold" />
              <span>Selecionar arquivo (XML ou JSON)</span>
            </Button>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: 13, lineHeight: 1.55, color: 'var(--ink)' }}>
          <div style={{ background: 'var(--surface-2)', borderRadius: 16, padding: 14 }}>
            <strong>Por que via arquivo?</strong>
            <div style={{ color: 'var(--muted)', marginTop: 4 }}>
              Por segurança do iOS e Android, navegadores/PWAs não acessam diretamente o Apple HealthKit ou Google Health Connect sem app nativo. Você pode importar o arquivo exportado diretamente aqui.
            </div>
          </div>
          <div>
            <strong>iOS (Apple Saúde):</strong>
            <div style={{ color: 'var(--muted)' }}>
              Abra o app <em>Saúde</em> → toque na sua foto → <em>Exportar todos os dados de saúde</em> → extraia e envie o arquivo <code>export.xml</code>.
            </div>
          </div>
          <div>
            <strong>Android (Health Connect / Meu SUS Digital):</strong>
            <div style={{ color: 'var(--muted)' }}>
              Exporte seus registros no formato <strong>HL7 FHIR (`.json`)</strong> ou use um backup JSON exportado pelo Vaxie.
            </div>
          </div>
        </div>
      </VaxieBottomSheet>

      {/* Bottom Sheet: Confirmar Exclusão de Perfil */}
      <VaxieBottomSheet
        open={Boolean(profileToDelete)}
        onClose={() => setProfileToDelete(null)}
        title={`Excluir ${profileToDelete?.name ?? 'perfil'}?`}
        subtitle="O perfil e todas as vacinas vinculadas a ele serão removidos."
        footer={
          <div style={{ display: 'flex', gap: 10 }}>
            <Button variant="secondary" style={{ flex: 1, minHeight: 46 }} onClick={() => setProfileToDelete(null)}>
              Cancelar
            </Button>
            <Button
              className="vaxie-btn-motion vaxie-btn-coral-glow"
              style={{ flex: 1, minHeight: 46 }}
              onClick={() => {
                if (profileToDelete) {
                  removeProfile(profileToDelete.id);
                  toasts.push({ title: `Perfil ${profileToDelete.name} excluído`, tone: 'info' });
                  setProfileToDelete(null);
                }
              }}
            >
              Excluir perfil
            </Button>
          </div>
        }
      >
        <div style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.5 }}>
          Caso queira guardar uma cópia antes, cancele e use <strong>Exportar meus dados (JSON)</strong>.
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
