# Vaxie — Carteira de Vacinação Digital Internacional (PWA)

> *"Never forget your vaccination health schedule"*

**Vaxie** é um Progressive Web App (**PWA**) 100% mobile-first projetado para funcionar em qualquer país, unindo histórico vacinal completo (compatível com **HL7 FHIR `Immunization`**), **Calendário Nacional do SUS (PNI)**, assistente de viagem internacional (**OMS / CDC**) e localizador de postos de saúde — operando com **custo zero** e suporte **offline-first**.

---

## Principais Funcionalidades

- **Onboarding & Autenticação:** Login com Google via Firebase Auth (plano Spark gratuito) ou **Modo Local** sem conta, com os dados salvos só no aparelho; o app começa sem nenhum perfil ou vacina e o primeiro acesso cria a carteira do zero.
- **Passaporte Vacinal Digital:** Cartão com código de barras do CNS, histórico completo, lista automática de vacinas do **SUS (PNI)** por ciclo de vida (`child`, `adolescent`, `adult`, `pregnant`, `elderly`) e exportação em **PDF bilíngue (PT/EN)** com QR Code.
- **Lembretes Inteligentes:** Calendário mensal retrátil, barras de urgência por validade/reforço (`expired`, `warning`, `ok`, `single`) e exportação de eventos **`.ics`** para Google/Apple Calendar.
- **Cadastro com OCR Gratuito:** Registro manual ou por foto da carteirinha física com leitura automática no navegador via **Tesseract.js** (nome da vacina, lote e data).
- **Guia de Viagem Internacional:** Busca de países em tempo real via **REST Countries API** cruzada com regras da **OMS (CIVP/quarentena)** e **CDC**, comparando vacinas obrigatórias e recomendadas com o histórico do usuário.
- **Localizador de Postos de Saúde:** Busca por GPS ou cidade usando **Google Maps Places API** (opcional) com fallback 100% gratuito via **OpenStreetMap Overpass API + Nominatim**.
- **Multi-perfil, i18n e LGPD:** Troca e criação de múltiplos perfis (titular, dependentes/bebês, pacientes), interface em **português (pt-BR)**, exportação completa em JSON e exclusão de dados locais.

---

## Arquitetura & Stack

- **Frontend:** React 18 + TypeScript + Vite 5
- **PWA:** `vite-plugin-pwa` (Workbox, `manifest.webmanifest`, precache offline de fontes/assets e cache *StaleWhileRevalidate*)
- **Design System:** Vaxie Design System sobre o PMForge DS (Tipografia **Outfit**, **Phosphor Icons**, PMForge DS, estilo flat e 5 abas: Vacinas, Alertas, Guia, Postos e Viagem — ver [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md))
- **OCR Client-Side:** `tesseract.js`
- **Exportação:** `jspdf` + gerador `.ics`
- **Auth (Opcional):** `firebase` (Google Sign-In)

---

## Estrutura do Projeto

```text
src/
├── components/vaxie/   # Componentes de domínio (BottomSheet, PassportCard, VaxieChoice, etc.)
├── data/               # Calendário Nacional do SUS (PNI) e guia de referência OMS/CDC
├── ds/                 # PMForge DS pré-compilado (Button, IconButton, SearchField, List, Chip...) e fontes Outfit
├── i18n/               # Textos da interface (somente pt-BR)
├── screens/            # OnboardingScreen, PassportScreen, ReminderScreen, TravelScreen
├── services/           # travelService, healthCenterService, ocrService, exportService, firebaseService
├── state/              # vaxieStore (Context + persistência offline multi-perfil)
├── styles/             # vaxie-tokens.css (paleta da marca sobre os tokens do DS e classes de layout .vx-*)
└── types/              # Modelos TypeScript (HL7 FHIR Immunization, Profile, SUS, Travel)
```

---

## Como Rodar Localmente

```bash
# 1. Instalar dependências
npm install

# 2. (Opcional) Configurar chaves em .env com base no .env.example
cp .env.example .env

# 3. Rodar em desenvolvimento
npm run dev

# 4. Gerar build de produção + Service Worker PWA
npm run build
```

### Variáveis de Ambiente (`.env`)

Sem as variáveis do Firebase abaixo, o login com Google fica indisponível e o app opera no **Modo Local**. A busca de postos funciona sem chave, via **OpenStreetMap**:

- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`: habilitam o login com Google via Firebase (opcional; sem elas vale o Modo Local).
- `VITE_GOOGLE_MAPS_API_KEY`: habilita a Google Places API (New) no localizador de postos de saúde (com fallback automático para OpenStreetMap Overpass).
