# Vaxie Design System

Sistema de design mobile-first projetado especificamente para **smartphones de 6"** (iPhones e Androids de entrada e intermediários, `360 px` a `412 px`), priorizando legibilidade no topo, conforto tátil na zona do polegar e superfícies modernas com degradês suaves e desfoque (*glassmorphism*).

---

## 1. Premissas de UX Mobile (6" One-Handed)

1. **Informação em cima, interação em baixo:**
   - **Zona de Leitura (Topo/Centro):** títulos, `PassportCard`, listas de vacinas, calendário, exigências de viagem e resultados de postos de saúde.
   - **Zona do Polegar (Base):** barras de ação fixas (`.vaxie-thumb-dock`), campos de busca de país/localização, botões de ação (`Exportar PDF`, `Salvar .ics`, `+`, `Vamos lá!`) e `VaxieTabBar`.
2. **100% dos Modais e Drawers vêm de baixo:**
   - Todos os diálogos, formulários e confirmações usam `VaxieBottomSheet` (`.vaxie-bottom-sheet`), abrindo a partir da borda inferior da tela com cantos superiores arredondados (`28 px`), *drag handle* e rodapé fixo de ações (`.vaxie-sheet-footer`).
3. **Ergonomia & Acessibilidade (HIG / WCAG 2.1 AA):**
   - Área mínima de toque de **`44 × 44 px`** em todos os elementos interativos.
   - Zero overflow horizontal a partir de `360 px` de largura.

---

## 2. Tipografia

- **Família única:** **`Outfit`** (`Outfit-latin.woff2` e `Outfit-latin-ext.woff2` embutidas localmente em `src/ds/fonts/`).
- **Variáveis:** `--font-sans` e `--font-serif` mapeadas para `"Outfit", "Helvetica Neue", Arial, sans-serif`.

| Estilo | Classe | Tamanho | Peso | Uso |
| :--- | :--- | :--- | :--- | :--- |
| Display | `.display` | `44 px` | `800` | Headlines hero (`MAKE A SAFE TRIP`) |
| Title Page | `.title-page` | `28 px` | `700` | Títulos principais de tela |
| Title Section | `.title-section` | `18 px` | `700` | Cabeçalhos de seção (`Next doses`) |
| Card Title | `.card-title` | `16 px` | `600` | Títulos de cards e unidades de saúde |
| Body | `.body` | `16 px` | `400` | Textos corridos e descrições |
| Label | `.label` | `14 px` | `400–600` | Botões, campos e itens de lista |
| Caption | `.caption` | `13 px` | `400` | Metadados, distâncias e prazos |

---

## 3. Paleta de Cores & Fundos Atmosféricos

### Tokens de Marca e Feedback

| Token | Hex | Papel |
| :--- | :--- | :--- |
| `--vaxie-teal-600` | `#359695` | Cor principal da marca |
| `--vaxie-teal-500` | `#47B5B3` | Ação primária, controles ativos, status em dia |
| `--vaxie-teal-700` | `#287B7A` | Textos e ícones acessíveis sobre fundo claro |
| `--vaxie-teal-100` | `#CDE8E6` | Base do header nas telas claras |
| `--bg` (`Mint 50`) | `#E3F3F2` | Fundo padrão das telas internas |
| `--accent` (`Amber 400`) | `#FBB04C` | CTAs de destaque (`Entrar com Google`, `Vamos lá!`, `Exportar PDF`) |
| `--danger` (`Coral 500`) | `#C25B5B` | Alertas críticos, vacinas vencidas ou pendentes |
| `--ink` | `#243434` | Texto principal |
| `--surface` | `#FFFFFF` | Cards, pílulas e inputs |

### Fundos Mesh & Glassmorphism (`src/styles/vaxie-tokens.css`)

- **`.vaxie-bg-mint-mesh`:** degradê Mint suave com brilhos radiais em teal e âmbar.
- **`.vaxie-bg-teal-mesh`:** degradê diagonal em teal com pontos de luz para *Passport* e *Travel Guide*.
- **`.vaxie-glass-card` / `.vaxie-glass-teal-card`:** superfícies translúcidas com `backdrop-filter: blur(16px–18px) saturate(140%)`.
- **`.vaxie-header-glass-*` / `.vaxie-tabbar-glass`:** barras fixas translúcidas com desfoque.

---

## 4. Medidas Mobile & Movimento

| Token | Valor | Descrição |
| :--- | :--- | :--- |
| `--vaxie-phone-max` | `412 px` | Container de referência para telas de 6" |
| `--vaxie-gutter` | `16 px` | Margem lateral padrão |
| `--vaxie-touch-min` | `44 px` | Alvo mínimo de toque |
| `--vaxie-input-height` | `48 px` | Altura dos inputs em formato pílula |
| `--vaxie-header-height` | `52 px` | Altura do cabeçalho |
| `--vaxie-tabbar-height` | `62 px` | Altura da barra de abas inferior |
| `--vaxie-sheet-radius` | `28 px` | Raio superior dos Bottom Sheets |
| `--vaxie-ease-spring` | `cubic-bezier(0.22, 1.25, 0.36, 1)` | Curva elástica para hover, press (`scale(0.96)`) e barras |

---

## 5. Biblioteca de Ícones

- **Pacote:** **`@phosphor-icons/react`** (pesos `regular`, `bold`, `fill` e `duotone`).
- Principais ícones de domínio: `Syringe`, `Virus`, `GlobeHemisphereWest`, `Hospital`, `QrCode`, `IdentificationCard`, `Cake`, `CalendarBlank`, `Camera`, `WarningDiamond`, `CheckCircle`, `MapPin`, `Compass`, `EnvelopeSimple`, `Phone`.

---

## 6. Inventário de Componentes (`src/components/vaxie/`)

- **`VaxieHeader`:** cabeçalho translúcido com perfil (`UserCircle`), título e notificações (`Bell`) ou voltar/fechar.
- **`VaxieTabBar`:** navegação inferior fixa em vidro com as 3 abas (`travel`, `passport`, `reminder`).
- **`VaxieBottomSheet`:** modal/drawer padrão vindo da base da tela, com corpo rolável e rodapé fixo (`.vaxie-sheet-footer`).
- **`PassportCard`:** cartão translúcido com avatar, dados do titular e **QR Code** dinâmico.
- **`VaccineReminderCard`:** card de dose com barra de progresso animada por urgência (`expired`, `warning`, `ok`, `single`).
- **`HealthCenterCard`:** unidade de saúde com endereço, distância (`km away`) e ações de telefone/e-mail com alvo de `44 px`.
- **`TravelRequirementRow` & `VaxiePillRow`:** linhas em pílula com micro-interação de deslize da seta (`.vaxie-chevron`).
- **`VaxieDoseSelector` & `VaxiePhotoCaptureButton`:** seletor de dose 2×2 em pílulas e captura de foto da carteirinha (`capture="environment"`).
