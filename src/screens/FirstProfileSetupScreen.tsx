import React, { useState } from "react";
import { Heartbeat } from "@phosphor-icons/react";
import { Button, DatePicker, TextField } from "../ds";
import { VaxieAvatarField, VaxieChoice, VaxieScene } from "../components/vaxie";
import { useVaxie } from "../state/vaxieStore";
import type { LifeStage } from "../types/vaxie";

function inferLifeStage(birthDate: string, isPregnant: boolean): LifeStage {
  if (isPregnant) return "pregnant";
  const b = new Date(birthDate);
  if (Number.isNaN(b.getTime())) return "adult";
  const age = Math.floor(
    (Date.now() - b.getTime()) / (1000 * 60 * 60 * 24 * 365.25),
  );
  if (age < 10) return "child";
  if (age < 25) return "adolescent";
  if (age >= 60) return "elderly";
  return "adult";
}

export const FirstProfileSetupScreen: React.FC<{
  onCreated?: (name: string) => void;
  onImportHealth?: () => void;
}> = ({ onCreated, onImportHealth }) => {
  const { t } = useVaxie();
  const { addProfile } = useVaxie();
  const [name, setName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>();
  const [birthDate, setBirthDate] = useState("");
  const [documentId, setDocumentId] = useState("");
  const [cnsNumber, setCnsNumber] = useState("");
  const [pregnant, setPregnant] = useState<"yes" | "no">("no");
  const [error, setError] = useState("");
  const [dateError, setDateError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Informe o nome completo para criar a carteira.");
      document.getElementById("vaxie-first-name")?.focus();
      return;
    }
    if (!birthDate) {
      setError("");
      setDateError(
        "Informe a data de nascimento para montar o calendário de vacinas.",
      );
      document.getElementById("vaxie-first-birth")?.focus();
      return;
    }
    setError("");
    setDateError("");
    addProfile({
      name: name.trim(),
      birthDate,
      country: "Brasil",
      documentId: documentId.trim(),
      cnsNumber: cnsNumber.trim() || undefined,
      avatarUrl,
      role: "titular",
      lifeStage: inferLifeStage(birthDate, pregnant === "yes"),
      scheduleReviewed: false,
    });
    onCreated?.(name.trim());
  };

  return (
    <div className="vx-shell">
      <div className="vx-app">
        <main className="vx-page is-scene">
          <VaxieScene
            image={`${import.meta.env.BASE_URL}img/scene-reception.jpg`}
            alt={t("Atendimento em um posto de vacinação: a enfermeira entrega o cartão de vacina")}
            focus="62% 50%"
            variant="peek"
            top={
              <span className="vx-wordmark">VAXIE</span>
            }
          >
            <header className="vx-stack">
              <h1 className="vx-page-title">{t("Crie sua carteira do zero")}</h1>
              <p className="vx-text">
                {t("Os dados ficam salvos só neste aparelho e posicionam você na linha do tempo do SUS (PNI) e nas exigências de viagem.")}
              </p>
            </header>

            <form
              id="vaxie-first-profile-form"
              className="vx-stack"
              onSubmit={handleSubmit}
            >
              <VaxieAvatarField
                value={avatarUrl}
                onChange={setAvatarUrl}
                name={name}
              />
              <TextField
                id="vaxie-first-name"
                label={t("Nome completo")}
                value={name}
                onChange={(v) => {
                  setName(v);
                  if (error) setError("");
                }}
                placeholder={t("Ex.: Ana Paula Souza")}
                status={error ? "error" : undefined}
                message={error || undefined}
              />
              <DatePicker
                id="vaxie-first-birth"
                label={t("Data de nascimento")}
                value={birthDate}
                onChange={(v) => {
                  setBirthDate(v);
                  if (dateError) setDateError("");
                }}
                status={dateError ? "error" : undefined}
                message={dateError || undefined}
              />
              <VaxieChoice
                label={t("Está gestante? (calendário PNI)")}
                value={pregnant}
                onChange={setPregnant}
                options={[
                  { id: "no", label: t("Não") },
                  { id: "yes", label: t("Sim") },
                ]}
              />
              <TextField
                label={t("CPF ou passaporte (opcional)")}
                value={documentId}
                onChange={setDocumentId}
                placeholder="000.000.000-00"
              />
              <TextField
                label={t("Cartão do SUS, CNS (opcional)")}
                value={cnsNumber}
                onChange={setCnsNumber}
                placeholder="000 0000 0000 0000"
              />
            </form>

            <div className="vx-stack">
              <Button
                type="submit"
                form="vaxie-first-profile-form"
                variant="primary"
                className="is-block"
              >
                {t("Criar minha carteira")}
              </Button>
              {onImportHealth ? (
                <Button
                  variant="secondary"
                  className="is-block"
                  icon={<Heartbeat size={18} />}
                  iconPosition="start"
                  onClick={onImportHealth}
                >
                  {t("Importar do App Saúde")}
                </Button>
              ) : null}
            </div>
          </VaxieScene>
        </main>
      </div>
    </div>
  );
};
