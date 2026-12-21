import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  ClipboardText,
  Heartbeat,
  MapPin,
  PencilSimple,
  PawPrint,
  Plus,
  ShieldCheck,
  SignOut,
  Trash,
  UploadSimple,
  UserCircle,
} from '@phosphor-icons/react';
import {
  AppHeader,
  Avatar,
  BottomNav,
  Button,
  Callout,
  Chip,
  DatePicker,
  Fab,
  formatDateBr,
  IconButton,
  List,
  ListItem,
  TextField,
  ToastRegion,
  Toggle,
  useToasts,
} from './ds';
import {
  DoseOption,
  VaxieAvatarField,
  VaxieBottomSheet,
  VaxieChoice,
  VaxieDoseSelector,
  VaxiePhotoCaptureButton,
  VaxieVaccinePicker,
  findVaccineReference,
  initialsOf,
} from './components/vaxie';
import { REPEAT_OPTIONS } from './data/boosterRules';
import { SPECIES_LABEL, isPet, petCatalogFor } from './data/petVaccines';
import { REFERENCE_PNI_CODE, VACCINE_REFERENCES, resolveVaccineReference } from './data/susSchedule';
import { LOCALES, type Locale } from './i18n/translations';
import { FirstProfileSetupScreen } from './screens/FirstProfileSetupScreen';
import { ScheduleSetupScreen } from './screens/ScheduleSetupScreen';
import { HealthCentersScreen } from './screens/HealthCentersScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { IntroScreen, hasSeenIntro } from './screens/IntroScreen';
import { PrivacyScreen } from './screens/PrivacyScreen';
import { PassportScreen } from './screens/PassportScreen';
import { PniScreen } from './screens/PniScreen';
import { ReminderScreen } from './screens/ReminderScreen';
import { TravelScreen } from './screens/TravelScreen';
import { VaccineGuideScreen } from './screens/VaccineGuideScreen';
import { exportLgpdJson } from './services/exportService';
import { availabilityWarning, orderByAvailability, suggestBoosterDate, suggestDose } from './services/doseService';
import { HealthCenterFinder } from './components/vaxie/HealthCenterFinder';
import { parseHealthExportFile } from './services/healthImportService';
import { readVaccineCardOcr } from './services/ocrService';
import { signOutGoogle } from './services/firebaseService';
import { useVaxie } from './state/vaxieStore';
import type { HealthCenterResult, LifeStage, PetSpecies, ProfileRole, VaccineReferenceInfo, VaxieProfile } from './types/vaxie';

type VaxieTab = 'passport' | 'reminder' | 'guide' | 'centers' | 'travel';

const ROLE_OPTIONS: { id: ProfileRole; label: string }[] = [
  { id: 'titular', label: 'Titular' },
  { id: 'dependent', label: 'Dependente' },
  { id: 'patient', label: 'Paciente' },
];

const LIFE_STAGE_OPTIONS: { id: LifeStage; label: string }[] = [
  { id: 'child', label: 'Criança' },
  { id: 'adolescent', label: 'Adolescente' },
  { id: 'adult', label: 'Adulto' },
  { id: 'pregnant', label: 'Gestante' },
  { id: 'elderly', label: 'Idoso (60+)' },
];

type ProfileKind = 'human' | PetSpecies;

const SPECIES_OPTIONS: { id: PetSpecies; label: string }[] = [
  { id: 'dog', label: 'Cão' },
  { id: 'cat', label: 'Gato' },
];

const BLOOD_TYPE_OPTIONS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((id) => ({ id, label: id }));

const ROLE_LABELS: Record<ProfileRole, string> = {
  titular: 'Titular',
  dependent: 'Dependente',
  patient: 'Paciente',
};

export default function App() {
  const {
    isAuthenticated,
    hasProfiles,
    activeProfile,
    profiles,
    records,
    t,
    locale,
    setLocale,
    setActiveProfileId,
    addProfile,
    updateProfile,
    removeProfile,
    addRecord,
    clearAllLocalData,
    isDemo,
    logout,
  } = useVaxie();

  const toasts = useToasts();
  const [tabState, setTab] = useState<VaxieTab>('passport');
  // Pets não usam postos (CNES) nem o guia de viagem: se o perfil ativo é um pet, essas abas voltam para a carteira.
  const tab: VaxieTab = isPet(activeProfile) && (tabState === 'centers' || tabState === 'travel') ? 'passport' : tabState;
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [travelBack, setTravelBack] = useState<(() => void) | null>(null);

  // Todos os modais/drawers são Bottom Sheets vindos da base da tela
  const [registerOpen, setRegisterOpen] = useState(false);
  const [healthCenterOpen, setHealthCenterOpen] = useState(false);
  const [vaccineInfoName, setVaccineInfoName] = useState<string | null>(null);
  const [profileSheetOpen, setProfileSheetOpen] = useState(false);
  const [clearSheetOpen, setClearSheetOpen] = useState(false);

  // Cadastro / Edição de Perfil + Dados de Saúde + Exclusão + Importação iOS/Android
  const [kindPickerOpen, setKindPickerOpen] = useState(false);
  const [introDone, setIntroDone] = useState(() => hasSeenIntro());
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [profileFormOpen, setProfileFormOpen] = useState(false);
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [profileToDelete, setProfileToDelete] = useState<VaxieProfile | null>(null);
  const [healthImportOpen, setHealthImportOpen] = useState(false);
  const healthFileRef = useRef<HTMLInputElement>(null);

  const [pfName, setPfName] = useState('');
  const [pfBirthDate, setPfBirthDate] = useState('');
  const [pfCountry, setPfCountry] = useState('Brazil');
  const [pfDocument, setPfDocument] = useState('');
  const [pfCnsNumber, setPfCnsNumber] = useState('');
  const [pfAvatar, setPfAvatar] = useState<string | undefined>();
  const [pfKind, setPfKind] = useState<ProfileKind>('human');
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
  const [unknownDate, setUnknownDate] = useState(false);
  const [pickerKey, setPickerKey] = useState(0);
  const [expirationDate, setExpirationDate] = useState('');
  const [repeatId, setRepeatId] = useState<string>('auto');
  const [dose, setDose] = useState<DoseOption>('dose 1');
  // Dose e data de reforço são preenchidas a partir da vacina até a pessoa mexer no campo.
  const [doseAuto, setDoseAuto] = useState(true);
  const [expirationAuto, setExpirationAuto] = useState(true);
  const [ocrBusy, setOcrBusy] = useState(false);

  // Health Center Finder
  const [selectedCenterForMap, setSelectedCenterForMap] = useState<HealthCenterResult | null>(null);

  const handleTravelBack = useCallback((fn: (() => void) | null) => setTravelBack(() => fn), []);

  const openProfileForm = (profile?: VaxieProfile, kind: ProfileKind = 'human') => {
    if (profile) {
      setEditingProfileId(profile.id);
      setPfName(profile.name);
      setPfBirthDate(profile.birthDate);
      setPfCountry(profile.country);
      setPfDocument(profile.documentId);
      setPfCnsNumber(profile.cnsNumber ?? '');
      setPfAvatar(profile.avatarUrl);
      setPfKind(profile.species ?? 'human');
      setPfRole(profile.role);
      setPfLifeStage(profile.lifeStage);
      setPfBloodType(profile.health?.bloodType ?? '');
      setPfAllergies(profile.health?.allergies ?? '');
      setPfConditions(profile.health?.conditions ?? '');
      setPfEmergency(profile.health?.emergencyContact ?? '');
    } else {
      setEditingProfileId(null);
      setPfName('');
      setPfBirthDate('');
      setPfCountry('Brasil');
      setPfDocument('');
      setPfCnsNumber('');
      setPfAvatar(undefined);
      setPfKind(kind);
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
    const pfPet = pfKind !== 'human';
    if (!pfName.trim()) {
      toasts.push({ title: pfPet ? t("Informe o nome do pet") : t("Informe o nome completo do perfil"), tone: 'alert' });
      return;
    }
    if (!pfBirthDate) {
      toasts.push({ title: pfPet ? t("Informe a data de nascimento do pet") : t("Informe a data de nascimento do perfil"), tone: 'alert' });
      return;
    }
    const payload: Omit<VaxieProfile, 'id'> = pfPet
      ? {
          name: pfName.trim(),
          birthDate: pfBirthDate,
          country: 'Brasil',
          documentId: '',
          avatarUrl: pfAvatar,
          role: 'dependent',
          lifeStage: 'adult',
          species: pfKind,
          health: { allergies: pfAllergies.trim() || undefined },
        }
      : {
      name: pfName.trim(),
      birthDate: pfBirthDate,
      country: pfCountry.trim() || 'Brasil',
      documentId: pfDocument.trim(),
      cnsNumber: pfCnsNumber.trim() || undefined,
      avatarUrl: pfAvatar,
      role: pfRole,
      lifeStage: pfLifeStage,
      species: undefined,
      health: {
        bloodType: pfBloodType.trim() || undefined,
        allergies: pfAllergies.trim() || undefined,
        conditions: pfConditions.trim() || undefined,
        emergencyContact: pfEmergency.trim() || undefined,
      },
    };
    if (editingProfileId) {
      updateProfile(editingProfileId, payload);
      toasts.push({ title: t("Dados do perfil atualizados!"), tone: 'success' });
    } else {
      addProfile(payload);
      toasts.push({ title: t("Perfil cadastrado!"), tone: 'success' });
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
        title: t('Importação concluída: {n} vacina(s) e dados de saúde', { n: imported.vaccines.length }),
        tone: 'success',
      });
    } catch (err) {
      toasts.push({
        title: err instanceof Error ? t(err.message) : t('Erro ao ler arquivo de saúde'),
        tone: 'error',
      });
    }
  };

  const dateWarning = availabilityWarning(vaccineName.trim(), unknownDate ? undefined : appliedDate);
  const pet = isPet(activeProfile);
  const isBrazilProfile = !pet && /^(brasil|brazil)$/i.test(activeProfile?.country?.trim() ?? '');
  const registerCatalog = activeProfile?.species
    ? petCatalogFor(activeProfile.species)
    : orderByAvailability(VACCINE_REFERENCES, activeProfile?.birthDate, isBrazilProfile);
  const repeatMonthsChoice = REPEAT_OPTIONS.find((o) => o.id === repeatId)?.months;

  // 1ª dose, dose única ou reforço, conforme a regra da vacina e as doses que o perfil já tem dela.
  useEffect(() => {
    if (!doseAuto || !vaccineName.trim() || !activeProfile) return;
    const profileRecords = records.filter((r) => r.profileId === activeProfile.id);
    const suggested = suggestDose(vaccineName.trim(), profileRecords);
    if (suggested) setDose(suggested);
  }, [doseAuto, vaccineName, records, activeProfile]);

  // Reforço: data da dose + intervalo da vacina. Sem data da dose, não há reforço.
  useEffect(() => {
    if (!expirationAuto) return;
    setExpirationDate(
      suggestBoosterDate(vaccineName.trim(), unknownDate ? undefined : appliedDate, repeatMonthsChoice, dose) ?? '',
    );
  }, [expirationAuto, vaccineName, appliedDate, unknownDate, repeatMonthsChoice, dose]);

  if (privacyOpen) {
    return <PrivacyScreen onClose={() => setPrivacyOpen(false)} />;
  }

  if (!isAuthenticated && !introDone) {
    return <IntroScreen onDone={() => setIntroDone(true)} />;
  }

  if (!isAuthenticated) {
    return (
      <>
        <ToastRegion toasts={toasts} />
        <OnboardingScreen
          onOpenPrivacy={() => setPrivacyOpen(true)}
          onSuccess={(msg) => toasts.push({ title: msg, tone: 'success' })}
          onError={(msg) => toasts.push({ title: msg, tone: 'alert' })}
        />
      </>
    );
  }

  if (!hasProfiles) {
    return (
      <>
        <ToastRegion toasts={toasts} />
        <FirstProfileSetupScreen
          onCreated={(name) => toasts.push({ title: t('Carteira de {name} criada!', { name }), tone: 'success' })}
        />
      </>
    );
  }

  const scheduleDone = (n: number) =>
    toasts.push({ title: n > 0 ? t('{n} vacinas salvas no passaporte', { n }) : t('Esquema de vacinação dispensado'), tone: 'success' });

  if (activeProfile.scheduleReviewed === false && /^(brasil|brazil)$/i.test(activeProfile.country?.trim() ?? '')) {
    return (
      <>
        <ToastRegion toasts={toasts} />
        <ScheduleSetupScreen onDone={scheduleDone} />
      </>
    );
  }

  const handleOcrPhoto = async (file: File | null) => {
    if (!file) return;
    setOcrBusy(true);
    try {
      const extracted = await readVaccineCardOcr(file);
      if (extracted.vaccineName) {
        const ref = findVaccineReference(registerCatalog, extracted.vaccineName);
        setVaccineName(ref ? ref.name : extracted.vaccineName);
        if (ref) setDisease(ref.protectsAgainst.join(', '));
      }
      if (extracted.batchNumber) setBatchNumber(extracted.batchNumber);
      if (extracted.date) setAppliedDate(extracted.date);
      toasts.push({
        title: extracted.vaccineName
          ? t('OCR detectou: {name}', { name: t(extracted.vaccineName) })
          : t('Foto anexada! Preencha os campos se necessário.'),
        tone: 'info',
      });
    } catch {
      toasts.push({ title: t("Foto anexada como backup!"), tone: 'info' });
    } finally {
      setOcrBusy(false);
    }
  };

  const handleSaveVaccine = (another = false) => {
    if (!vaccineName.trim()) {
      toasts.push({ title: t("Escolha a vacina na busca ou informe o nome manualmente"), tone: 'alert' });
      return;
    }
    if (!unknownDate && !appliedDate) {
      toasts.push({ title: t("Informe a data da aplicação ou marque que não sabe a data"), tone: 'alert' });
      return;
    }
    addRecord({
      profileId: activeProfile.id,
      vaccineName: vaccineName.trim(),
      diseaseProtection: disease.trim() || vaccineName.trim(),
      pniCode: REFERENCE_PNI_CODE[VACCINE_REFERENCES.find((r) => r.name === vaccineName.trim())?.id ?? ''],
      batchNumber: unknownDate ? '' : batchNumber.trim(),
      appliedDate: unknownDate ? undefined : appliedDate,
      expirationDate: unknownDate ? undefined : expirationDate.trim() || undefined,
      repeatMonths: repeatMonthsChoice,
      dose,
    });
    if (!another) setRegisterOpen(false);
    setDisease('');
    setVaccineName('');
    setBatchNumber('');
    setExpirationDate('');
    setRepeatId('auto');
    setDose('dose 1');
    setDoseAuto(true);
    setExpirationAuto(true);
    setPickerKey((k) => k + 1);
    // Outra vacina no mesmo dia: mantém a data (ou "não sei a data") e limpa o resto.
    if (!another) {
      setUnknownDate(false);
      setAppliedDate(new Date().toISOString().slice(0, 10));
    }
    toasts.push({ title: t("Vacina salva no passaporte!"), tone: 'success' });
  };

  const matchedRef: VaccineReferenceInfo | null = vaccineInfoName
    ? resolveVaccineReference(vaccineInfoName) ?? {
        id: 'custom',
        name: vaccineInfoName,
        manufacturer: pet ? 'Aplicada por médico-veterinário' : 'OMS / PNI-SUS',
        summary: pet
          ? 'Vacina registrada por você. Consulte o médico-veterinário para orientações sobre esquema de doses e reforços.'
          : 'Imunizante registrado por você. Consulte uma UBS ou clínica credenciada para orientações sobre esquema de doses e reforços.',
        protectsAgainst: [],
        sideEffects: pet ? 'Consulte o rótulo e o médico-veterinário.' : 'Consulte a bula e o profissional de saúde.',
        source: pet ? 'Médico-veterinário' : 'OMS / Ministério da Saúde',
      }
    : null;

  const headerTitle = alertsOpen
    ? t('alertsTitle')
    : tab === 'passport'
      ? t('passportTitle')
      : tab === 'reminder'
        ? pet
          ? t('Esquema de vacinas')
          : t('reminderTitle')
        : tab === 'guide'
          ? t('O que cada vacina faz')
          : tab === 'centers'
            ? t('findHealthCenter')
            : t('Guia de viagem');

  const navItems = [
    { id: 'passport', label: t('tabPassport'), icon: 'shield-check' },
    { id: 'reminder', label: pet ? t('Esquema') : t('tabReminder'), icon: 'calendar-blank' },
    { id: 'guide', label: t('tabGuide'), icon: 'file-text' },
    ...(pet
      ? []
      : [
          { id: 'centers', label: t('tabCenters'), icon: 'map-trifold' },
          { id: 'travel', label: t('tabTravel'), icon: 'compass' },
        ]),
  ];

  const goToTab = (id: string) => {
    setAlertsOpen(false);
    setTab(id as VaxieTab);
    window.scrollTo({ top: 0 });
  };

  const showFab = alertsOpen || tab === 'passport' || tab === 'reminder';
  const showBack = alertsOpen || (tab === 'travel' && travelBack !== null);

  return (
    <div className="vx-shell">
      <ToastRegion toasts={toasts} />

      <div className="vx-app">
        {isDemo ? (
          <div className="vx-demo-banner" role="status">
            <span className="vx-text is-grow">{t('Demonstração: dados fictícios.')}</span>
            <Button variant="ghost" onClick={clearAllLocalData}>
              {t('Sair da demonstração')}
            </Button>
          </div>
        ) : null}
        <AppHeader
          title={headerTitle}
          onBack={showBack ? () => (alertsOpen ? setAlertsOpen(false) : travelBack?.()) : undefined}
          leading={
            showBack ? undefined : (
              <IconButton
                variant="ghost"
                label={t("Perfis e privacidade")}
                icon={<UserCircle size={24} />}
                onClick={() => setProfileSheetOpen(true)}
              />
            )
          }
          actions={
            <IconButton
              variant="ghost"
              label={t("Notificações")}
              icon={<Bell size={22} />}
              onClick={() => setAlertsOpen(true)}
            />
          }
        />

        <main>
          {alertsOpen ? (
            <ReminderScreen
              onFindHealthCenter={() => goToTab('centers')}
              onSelectVaccineInfo={setVaccineInfoName}
              onAddVaccine={() => setRegisterOpen(true)}
            />
          ) : null}

          {!alertsOpen && tab === 'passport' ? (
            <PassportScreen
              onSelectVaccine={setVaccineInfoName}
              onAddVaccine={() => setRegisterOpen(true)}
              onFindHealthCenter={() => goToTab('centers')}
            />
          ) : null}

          {!alertsOpen && tab === 'reminder' ? (
            <PniScreen onSelectVaccine={setVaccineInfoName} onScheduleDone={scheduleDone} />
          ) : null}

          {!alertsOpen && tab === 'guide' ? <VaccineGuideScreen onSelectVaccine={setVaccineInfoName} /> : null}

          {!alertsOpen && tab === 'centers' ? <HealthCentersScreen onSelectCenterForMap={setSelectedCenterForMap} /> : null}

          {!alertsOpen && tab === 'travel' ? (
            <TravelScreen
              onFindHealthCenter={() => goToTab('centers')}
              onSelectVaccineInfo={setVaccineInfoName}
              onBackChange={handleTravelBack}
            />
          ) : null}
        </main>

        <div className="vx-dock">
          {showFab ? (
            <Fab label={t("Registrar vacina")} icon="plus" contained onClick={() => setRegisterOpen(true)} />
          ) : null}
          <BottomNav contained label={t('Navegação principal')} items={navItems} value={tab} onChange={goToTab} />
        </div>
      </div>

      {/* Registrar vacina + OCR */}
      <VaxieBottomSheet
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        title={t('registerVaccineTitle')}
        footer={
          <>
            <Button variant="secondary" onClick={() => setRegisterOpen(false)}>
              {t("Cancelar")}
            </Button>
            <Button variant="secondary" onClick={() => handleSaveVaccine(true)}>
              {t("Registrar e adicionar outra")}
            </Button>
            <Button variant="primary" onClick={() => handleSaveVaccine()}>
              {t('registerBtn')}
            </Button>
          </>
        }
      >
        <VaxiePhotoCaptureButton
          label={ocrBusy ? t('ocrReading') : t('photoCard')}
          disabled={ocrBusy}
          onFileSelected={handleOcrPhoto}
        />
        <p className="vx-caption">{t("Opcional: preenche nome, lote e data a partir da foto.")}</p>
        {profiles.length > 1 ? (
          <p className="vx-caption">
            <strong className="vx-label">{t("Para:")}</strong> {activeProfile.name}
          </p>
        ) : null}
        <VaxieVaccinePicker
          key={pickerKey}
          catalog={registerCatalog}
          name={vaccineName}
          disease={disease}
          onChange={(v) => {
            setVaccineName(v.name);
            setDisease(v.disease);
          }}
        />
        {unknownDate ? null : (
          <TextField label={t('batchNumber')} value={batchNumber} onChange={setBatchNumber} placeholder={t("BM-2026-09B")} />
        )}
        <Toggle label={t('appliedUnknown')} checked={unknownDate} onChange={setUnknownDate} describedBy="vx-unknown-date-hint" />
        {unknownDate ? (
          <p id="vx-unknown-date-hint" className="vx-caption">{t('appliedUnknownHint')}</p>
        ) : (
          <>
            <DatePicker label={t('appliedAt')} value={appliedDate} onChange={setAppliedDate} />
            {isBrazilProfile && dateWarning ? (
              <Callout tone="alert" role="status">
                {t("No Brasil, essa vacina só passou a ser aplicada em {date}. Confira a data da aplicação.", {
                  date: formatDateBr(dateWarning.from),
                })}
              </Callout>
            ) : null}
          </>
        )}
        {unknownDate ? (
          <p className="vx-caption">{t("Sem a data da aplicação, o reforço não é calculado.")}</p>
        ) : (
          <>
            <DatePicker
              label={t('expirationTime')}
              value={expirationDate}
              onChange={(v) => {
                setExpirationAuto(false);
                setExpirationDate(v);
              }}
            />
            {expirationAuto && expirationDate ? (
              <p className="vx-caption">{t("Reforço calculado pela data da dose e pela regra da vacina. Você pode editar.")}</p>
            ) : null}
          </>
        )}
        <VaxieChoice<string>
          label={t('Repetir a cada')}
          options={REPEAT_OPTIONS.map((o) => ({ id: o.id, label: t(o.label) }))}
          value={repeatId}
          onChange={setRepeatId}
        />
        <p className="vx-caption">
          {pet
            ? t('Automático usa o intervalo de referência da vacina, quando existe (reforço anual). O veterinário pode indicar outro.')
            : t('Automático usa a regra oficial da vacina, quando existe (dT/dTpa 10 anos, gripe anual).')}
        </p>
        <VaxieDoseSelector
          value={dose}
          onChange={(d) => {
            setDoseAuto(false);
            setDose(d);
          }}
          label={t('doseNumber')}
        />
      </VaxieBottomSheet>

      {/* Buscar posto de saúde */}
      <VaxieBottomSheet open={healthCenterOpen} onClose={() => setHealthCenterOpen(false)} title={t('findHealthCenter')}>
        {healthCenterOpen ? <HealthCenterFinder onSelectCenterForMap={setSelectedCenterForMap} /> : null}
      </VaxieBottomSheet>

      {/* Sobre a vacina */}
      <VaxieBottomSheet
        open={Boolean(matchedRef)}
        onClose={() => setVaccineInfoName(null)}
        title={t('vaccineInfoTitle')}
        footer={
          matchedRef ? (
            <>
              {matchedRef.id.startsWith('pet-') || (pet && matchedRef.id === 'custom') ? null : (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setVaccineInfoName(null);
                    setHealthCenterOpen(true);
                  }}
                >
                  {t('searchHealthCenter')}
                </Button>
              )}
              <Button
                variant="primary"
                onClick={() => {
                  setVaccineName(matchedRef.name);
                  setDisease(matchedRef.id === 'custom' ? '' : matchedRef.protectsAgainst.join(', '));
                  setVaccineInfoName(null);
                  setRegisterOpen(true);
                }}
              >
                {t('registerVaccineTitle')}
              </Button>
            </>
          ) : undefined
        }
      >
        {matchedRef ? (
          <>
            <div className="vx-container is-brand">
              <h3 className="vx-heading">{t(matchedRef.name)}</h3>
              <p className="vx-caption">{t(matchedRef.manufacturer)}</p>
            </div>
            <p className="vx-text">{t(matchedRef.summary)}</p>
            {matchedRef.protectsAgainst.length > 0 ? (
              <>
                <span className="vx-label">{t('protectsAgainst')}</span>
                <div className="vx-wrap">
                  {matchedRef.protectsAgainst.map((d) => (
                    <Chip key={d} icon="shield-check" label={t(d)} />
                  ))}
                </div>
              </>
            ) : null}
            <span className="vx-label">{t('Cuidados e eventos adversos')}</span>
            <p className="vx-text">{t(matchedRef.sideEffects)}</p>
            <p className="vx-caption">
              {t('Fonte')}: {matchedRef.sourceUrl ? (
                <a href={matchedRef.sourceUrl} target="_blank" rel="noopener noreferrer">
                  {t(matchedRef.source)}
                </a>
              ) : (
                t(matchedRef.source)
              )}
            </p>
          </>
        ) : null}
      </VaxieBottomSheet>

      {/* Perfis e privacidade */}
      <VaxieBottomSheet
        open={profileSheetOpen}
        onClose={() => setProfileSheetOpen(false)}
        title={t('selectProfile')}
        subtitle={t("Troque de carteira, adicione dependentes ou gerencie a privacidade.")}
        footer={
          <Button variant="primary" icon={<Plus size={18} />} iconPosition="start" onClick={() => setKindPickerOpen(true)}>
            {t("Cadastrar novo perfil")}
          </Button>
        }
      >
        <List inset label={t("Perfis")}>
          {profiles.map((p) => (
            <ListItem
              key={p.id}
              icon={p.avatarUrl ? <Avatar name={p.name} initials={initialsOf(p.name)} src={p.avatarUrl} /> : p.species ? <PawPrint size={20} /> : <UserCircle size={20} />}
              title={p.name}
              description={
                p.species
                  ? t(SPECIES_LABEL[p.species])
                  : `${t(ROLE_LABELS[p.role])}${p.health?.bloodType ? ` · ${p.health.bloodType}` : ''}`
              }
              selected={p.id === activeProfile.id}
              onClick={() => {
                setActiveProfileId(p.id);
                setProfileSheetOpen(false);
                toasts.push({ title: t('Perfil ativo: {name}', { name: p.name }), tone: 'info' });
              }}
              action={
                <>
                  <IconButton
                    variant="ghost"
                    label={t('Editar {name}', { name: p.name })}
                    icon={<PencilSimple size={20} />}
                    onClick={() => openProfileForm(p)}
                  />
                  {profiles.length > 1 ? (
                    <IconButton
                      variant="ghost"
                      label={t('Excluir {name}', { name: p.name })}
                      icon={<Trash size={20} />}
                      onClick={() => setProfileToDelete(p)}
                    />
                  ) : null}
                </>
              }
            />
          ))}
        </List>

        <VaxieChoice<Locale>
          label={t('Idioma')}
          options={LOCALES.map((l) => ({ id: l.id, label: l.label }))}
          value={locale}
          onChange={setLocale}
        />

        <List inset label={t("Dados e privacidade")}>
          {pet ? null : (
            <ListItem
              icon={<Heartbeat size={20} />}
              title={t("Importar do App Saúde")}
              description={t("iOS (Apple Saúde) e Android (Health Connect)")}
              chevron
              onClick={() => setHealthImportOpen(true)}
            />
          )}
          <ListItem
            icon={<ShieldCheck size={20} />}
            title={t('exportJson')}
            chevron
            onClick={() => {
              exportLgpdJson({ profiles, records });
              toasts.push({ title: t("Dados exportados (JSON)"), tone: 'success' });
            }}
          />
          <ListItem
            icon={<ClipboardText size={20} />}
            title={t("Privacidade e LGPD")}
            chevron
            onClick={() => {
              setProfileSheetOpen(false);
              setPrivacyOpen(true);
            }}
          />
          <ListItem
            icon={<Trash size={20} />}
            tone="alert"
            title={t('clearData')}
            onClick={() => setClearSheetOpen(true)}
          />
          <ListItem
            icon={<SignOut size={20} />}
            title={t("Sair da conta")}
            onClick={async () => {
              await signOutGoogle();
              logout();
              setProfileSheetOpen(false);
            }}
          />
        </List>
        <p className="vx-caption">{t('Projeto de design para portfólio. Não substitui orientação médica.')}</p>
      </VaxieBottomSheet>

      {/* Antes do cadastro: pessoa ou pet */}
      <VaxieBottomSheet
        open={kindPickerOpen}
        onClose={() => setKindPickerOpen(false)}
        title={t("Quem você vai cadastrar?")}
      >
        <List inset label={t("Quem você vai cadastrar?")}>
          <ListItem
            icon={<UserCircle size={20} />}
            title={t("Pessoa")}
            description={t("Calendário SUS, dados de saúde e viagem")}
            chevron
            onClick={() => {
              setKindPickerOpen(false);
              openProfileForm(undefined, 'human');
            }}
          />
          <ListItem
            icon={<PawPrint size={20} />}
            title={t("Pet")}
            description={t("Cão ou gato")}
            chevron
            onClick={() => {
              setKindPickerOpen(false);
              openProfileForm(undefined, 'dog');
            }}
          />
        </List>
      </VaxieBottomSheet>

      {/* Cadastro e edição de perfil */}
      <VaxieBottomSheet
        open={profileFormOpen}
        onClose={() => setProfileFormOpen(false)}
        title={editingProfileId ? 'Editar perfil' : 'Novo perfil'}
        subtitle={
          pfKind === 'human'
            ? t("Personalize o calendário SUS (PNI) e mantenha dados críticos de saúde na carteira.")
            : t("Registre as vacinas do seu pet e receba o lembrete de reforço.")
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setProfileFormOpen(false)}>
              {t("Cancelar")}
            </Button>
            <Button variant="primary" onClick={handleSaveProfile}>
              {t("Salvar perfil")}
            </Button>
          </>
        }
      >
        {editingProfileId || pfKind === 'human' ? null : (
          <VaxieChoice<PetSpecies>
            label={t("Espécie")}
            options={SPECIES_OPTIONS.map((o) => ({ ...o, label: t(o.label) }))}
            value={pfKind}
            onChange={setPfKind}
          />
        )}
        <VaxieAvatarField value={pfAvatar} onChange={setPfAvatar} name={pfName} />
        <TextField
          label={pfKind === 'human' ? t("Nome completo") : t("Nome do pet")}
          value={pfName}
          onChange={setPfName}
          placeholder={pfKind === 'human' ? t("Nome e sobrenome") : t("Como o pet é chamado")}
        />
        <DatePicker
          label={pfKind === 'human' ? t("Data de nascimento") : t("Data de nascimento (aproximada, se não souber)")}
          value={pfBirthDate}
          onChange={setPfBirthDate}
        />
        {pfKind !== 'human' ? (
          <TextField
            label={t("Alergias ou reações a vacinas")}
            value={pfAllergies}
            onChange={setPfAllergies}
            placeholder={t("Nenhuma conhecida")}
          />
        ) : (
          <>
        <TextField label={t("País")} value={pfCountry} onChange={setPfCountry} placeholder={t("Brasil")} />
        <TextField label={t("CPF ou passaporte")} value={pfDocument} onChange={setPfDocument} placeholder="000.000.000-00" />
        <TextField label={t("Cartão do SUS (CNS)")} value={pfCnsNumber} onChange={setPfCnsNumber} placeholder="000 0000 0000 0000" />
        <VaxieChoice<ProfileRole> label={t("Tipo de perfil")} options={ROLE_OPTIONS.map((o) => ({ ...o, label: t(o.label) }))} value={pfRole} onChange={setPfRole} />
        <VaxieChoice<LifeStage>
          label={t("Ciclo de vida (calendário SUS)")}
          options={LIFE_STAGE_OPTIONS.map((o) => ({ ...o, label: t(o.label) }))}
          value={pfLifeStage}
          onChange={setPfLifeStage}
        />
        <span className="vx-heading">{t("Dados de saúde")}</span>
        <VaxieChoice
          label={t("Tipo sanguíneo")}
          options={BLOOD_TYPE_OPTIONS}
          value={pfBloodType}
          onChange={(bt) => setPfBloodType(pfBloodType === bt ? '' : bt)}
        />
        <TextField label={t("Alergias (ovo, látex, medicamentos)")} value={pfAllergies} onChange={setPfAllergies} placeholder={t("Nenhuma conhecida")} />
        <TextField label={t("Condições médicas")} value={pfConditions} onChange={setPfConditions} placeholder={t("Ex.: diabetes, asma")} />
        <TextField label={t("Contato de emergência")} value={pfEmergency} onChange={setPfEmergency} placeholder={t("Nome e telefone")} />
          </>
        )}
      </VaxieBottomSheet>

      {/* Importar do App Saúde */}
      <VaxieBottomSheet
        open={healthImportOpen}
        onClose={() => setHealthImportOpen(false)}
        title={t("Importar do App Saúde")}
        subtitle={t('Os dados entram no perfil ativo ({name}).', { name: activeProfile.name })}
        footer={
          <>
            <input
              ref={healthFileRef}
              type="file"
              accept=".xml,.json,text/xml,application/json"
              hidden
              onChange={(e) => {
                handleImportHealthFile(e.target.files?.[0] ?? null);
                e.target.value = '';
              }}
            />
            <Button
              variant="primary"
              icon={<UploadSimple size={18} />}
              iconPosition="start"
              onClick={() => healthFileRef.current?.click()}
            >
              {t("Selecionar arquivo (XML ou JSON)")}
            </Button>
          </>
        }
      >
        <div className="vx-container is-tint">
          <span className="vx-label">{t("Por que via arquivo?")}</span>
          <p className="vx-text">
            {t("Por segurança do iOS e do Android, o navegador não acessa o Apple HealthKit nem o Google Health Connect sem app nativo. Exporte o arquivo no app de saúde e envie aqui.")}
          </p>
        </div>
        <span className="vx-label">{t("iOS (Apple Saúde)")}</span>
        <p className="vx-text">
          {t("Abra o app Saúde, toque na sua foto, escolha Exportar todos os dados de saúde e envie o arquivo export.xml.")}
        </p>
        <span className="vx-label">{t("Android (Health Connect e Meu SUS Digital)")}</span>
        <p className="vx-text">{t("Exporte os registros em HL7 FHIR (.json) ou use um backup JSON gerado pelo Vaxie.")}</p>
      </VaxieBottomSheet>

      {/* Confirmar exclusão de perfil */}
      <VaxieBottomSheet
        open={Boolean(profileToDelete)}
        onClose={() => setProfileToDelete(null)}
        title={t('Excluir {name}?', { name: profileToDelete?.name ?? t('perfil') })}
        subtitle={t("O perfil e todas as vacinas vinculadas a ele serão removidos.")}
        footer={
          <>
            <Button variant="secondary" onClick={() => setProfileToDelete(null)}>
              {t("Cancelar")}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (profileToDelete) {
                  removeProfile(profileToDelete.id);
                  toasts.push({ title: t('Perfil {name} excluído', { name: profileToDelete.name }), tone: 'info' });
                  setProfileToDelete(null);
                }
              }}
            >
              {t("Excluir perfil")}
            </Button>
          </>
        }
      >
        <p className="vx-text">
          {t("Para guardar uma cópia antes, cancele e use")} <strong>{t('exportJson')}</strong>.
        </p>
      </VaxieBottomSheet>

      {/* Mapa e rota */}
      <VaxieBottomSheet
        open={Boolean(selectedCenterForMap)}
        onClose={() => setSelectedCenterForMap(null)}
        title={selectedCenterForMap?.name ?? ''}
        subtitle={selectedCenterForMap?.address}
        footer={
          selectedCenterForMap ? (
            <Button
              variant="primary"
              icon={<MapPin size={18} />}
              iconPosition="start"
              onClick={() =>
                window.open(
                  `https://www.google.com/maps/dir/?api=1&destination=${selectedCenterForMap.lat},${selectedCenterForMap.lng}`,
                  '_blank',
                )
              }
            >
              {t("Traçar rota")}
            </Button>
          ) : undefined
        }
      >
        {selectedCenterForMap ? (
          <iframe
            className="vx-map"
            title={t('Mapa de {name}', { name: selectedCenterForMap.name })}
            loading="lazy"
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${selectedCenterForMap.lng - 0.01},${selectedCenterForMap.lat - 0.01},${selectedCenterForMap.lng + 0.01},${selectedCenterForMap.lat + 0.01}&layer=mapnik&marker=${selectedCenterForMap.lat},${selectedCenterForMap.lng}`}
          />
        ) : null}
      </VaxieBottomSheet>

      {/* Confirmar apagar dados locais */}
      <VaxieBottomSheet
        open={clearSheetOpen}
        onClose={() => setClearSheetOpen(false)}
        title={t('clearData')}
        subtitle={t("Todos os registros locais serão removidos deste aparelho (LGPD).")}
        footer={
          <>
            <Button variant="secondary" onClick={() => setClearSheetOpen(false)}>
              {t("Cancelar")}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                clearAllLocalData();
                setClearSheetOpen(false);
                setProfileSheetOpen(false);
                toasts.push({ title: t("Dados locais apagados"), tone: 'info' });
              }}
            >
              {t("Apagar")}
            </Button>
          </>
        }
      >
        <p className="vx-text">
          {t("Esta ação não pode ser desfeita. Para guardar uma cópia antes, use")} <strong>{t('exportJson')}</strong>.
        </p>
      </VaxieBottomSheet>
    </div>
  );
}
