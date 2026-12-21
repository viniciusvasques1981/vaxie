# Vaxie Design System

O Vaxie usa o **PMForge DS** (`src/ds/`) como única fonte de componentes, medidas e comportamento. `src/styles/vaxie-tokens.css` só aplica a paleta da marca sobre os tokens do DS e define as classes de layout `.vx-*`. Estilo **flat com profundidade contida e vidro pontual**: borda (`--line`), uma escala única de elevação e um único recurso de vidro (`--vx-glass-*`) em cabeçalho, navegação, sheets e cartões sobre imagem. Parallax leve só nas cenas. Sem malha de fundo nem brilho colorido.

## 1. Regra de ouro

Cada função tem **um** componente. Não se cria variante local.

| Função | Padrão único | Observação |
|---|---|---|
| Botão com texto | `Button` do DS | `primary` (1 por tela/sheet), `secondary`, `outline`, `ghost`, `danger`. Altura mínima 44px, definida em `.vx-shell .pm-btn`. |
| Botão só com ícone | `IconButton` do DS | Sempre com `label` (acessibilidade) e `variant="ghost"`. |
| Busca | `VaxieSearchInput` (envolve `SearchField` do DS) | Sempre no topo da página, no fluxo. Enter dispara a busca. |
| Seleção (filtro, perfil, dose, tipo sanguíneo) | `VaxieChoice` (`Chip` do DS em radio de 44px) | Substitui todas as "pílulas" antigas. |
| Lista e linha | `List` + `ListItem` | Inclui exigências de viagem, perfis, configurações, vacinas. |
| Cartão / bloco | `.vx-container` (`.is-brand`, `.is-tint`) ou `Card` | Borda 1px, raio `--radius-lg`. |
| Campo de formulário | `TextField`, `DatePicker` | |
| Modal | `VaxieBottomSheet` | Rodapé com botões de largura igual. |
| Cabeçalho / navegação | `AppHeader`, `BottomNav contained` | Voltar fica no `AppHeader`. |
| Ação principal da tela | `Fab contained` | Um por tela (abas Vacinas e Alertas). Círculo de 48px, só ícone. |
| Imagem de tela inteira | `VaxieScene` | `variant` `full`, `tab` ou `peek`. Imagem fixa atrás de tudo, cartão de vidro na base, parallax de até 24px na rolagem e 6px no toque (desligado com "reduzir movimento"). Usos: onboarding (`scene-vaccination.jpg`), abertura do guia de viagem (`scene-travel-map.jpg`) e primeiro cadastro (`scene-reception.jpg`). |
| Status | `Tag`, `ProgressBar`, `EmptyState`, `Loading`, `Toast` | |

## 2. Medidas (tokens do DS, sem valores soltos)

- **Espaçamento:** `--space-1..10` (4, 6, 8, 12, 16, 20, 24, 32, 40).
- **Grade mobile:** margem lateral 16, gutter e espaço entre linhas 12, espaço entre seções 20.
- **Raios:** `--radius-sm/md/lg/xl` (8, 12, 16, 20) e `--radius-pill`.
- **Alturas:** AppHeader 56 (barra), BottomNav 72, alvo de toque mínimo 44, item de lista 56 (72 com descrição), chip 28.
- **Tipografia (Outfit):** `--text-title-page`, `--text-title-section`, `--text-card-title`, `--text-body-s`, `--text-label`, `--text-caption`.
- **Proibido em `src/` (fora de `ds/` e `vaxie-tokens.css`):** hex, `rgba`, `px` inline, `boxShadow`, gradientes, `backdrop-filter`, `<button>` cru. Sombra e gradiente só pelos tokens abaixo. Exceção documentada: cores do QR Code (`PassportCard`) e o `<button>` radio do `VaxieChoice`.

## 3. Elevação e cor

- **Elevação (3 níveis + cabeçalho), só por token:** `--vx-elev-1` cartões, listas e botão principal; `--vx-elev-2` barra de navegação; `--vx-elev-header` cabeçalho; `--vx-elev-3` sheets. Nenhum componente define sombra própria.
- **Gradiente, só por token (referência: protótipo no Figma, arquivo "Project for a Vaccination Tracking App"):** `--vx-brand-gradient` (cartão da carteira e FAB), `--vx-page-gradient` (fundo teal claro) e `--vx-header-gradient` (banda do cabeçalho). Títulos de seção usam `--vx-title-color` (teal-800 no claro). Texto escuro sobre fundo claro, para manter contraste AA.

- **Vidro (glass), só por token:** `--vx-glass-bg`, `--vx-glass-bg-tint`, `--vx-glass-border`, `--vx-glass-filter`. Aplicado em `AppHeader`, `BottomNav`, `VaxieBottomSheet`, cartão e marca da `VaxieScene`. Cartões de lista seguem opacos, para legibilidade.

### Cor

Fonte: protótipo no Figma (arquivo "Project for a Vaccination Tracking App"). O arquivo não tem variáveis nem estilos de cor, então os valores foram lidos dos preenchimentos. `[Figma]` é o valor do arquivo; `[derivado]` é um passo da mesma matiz ajustado para contraste AA.

| Token | Valor | Origem | Uso |
|---|---|---|---|
| `--vaxie-teal-50` | `#e6f4f4` | Figma | fundo, cabeçalho |
| `--vaxie-teal-300` | `#65c3c9` | Figma | ponta clara do degradê, tema escuro |
| `--vaxie-teal-500` | `#3d9ba1` | Figma | marca, ícones, barras, degradê |
| `--vaxie-teal-600` | `#2f7f85` | derivado | seleção, texto teal, estados ativos (branco 4,67:1) |
| `--vaxie-teal-700` | `#26696e` | derivado | cartão da carteira, títulos |
| `--vaxie-amber-400` | `#ffb152` | Figma | **CTA e destaque** |
| `--vaxie-amber-900` | `#4a2e00` | derivado | texto sobre âmbar (6,9:1) |
| `--vaxie-coral-500` | `#c96565` | Figma | alerta, vencida |
| `--ink` | `#585858` | Figma | texto |
| `--surface-2`, `--chip` | `#f5f5f5` | Figma | neutros |
| `--faded` | `#c4c4c4` | Figma | só decorativo e inativo (contraste baixo) |

- **Âmbar é a cor de destaque:** botão primário, botão "+", dia de hoje no calendário e barra da aba ativa. Teal fica para marca, seleção e estados ativos. Coral para erro e ação destrutiva.
- **Texto sobre âmbar é sempre escuro** (`--vaxie-amber-900`). O protótipo usa branco, que daria 1,8:1.
- **Pendências de contraste conhecidas:** `#3d9ba1` com branco dá 3,28:1 (só ícones e elementos grandes); âmbar sobre branco dá 1,8:1 (o botão se separa do fundo pela sombra, não pela cor); `--faded` não serve para texto.
- Temas claro e escuro vêm dos tokens do DS, sobrescritos na paleta Vaxie.

## 4. Estrutura de telas

- **5 abas:** Vacinas, Alertas, Guia, Postos, Viagem.
- Layout por classes: `.vx-page` (`.has-fab`), `.vx-section`, `.vx-stack`, `.vx-row`, `.vx-actions`, `.vx-sheet*`.
- App 100% mobile: coluna única de até 440px (`--vaxie-phone-max`). A barra inferior cabe em 320px (cinco itens de 72px, sem overflow).

## 5. Decisões a validar

1. **Busca no topo, sem "thumb-dock"** (decisão que reverte a premissa anterior de zona do polegar). Motivo: um só lugar para a busca em todas as telas.
2. **Âmbar como destaque.** Reverte a decisão anterior de cor de ação única em teal, a pedido, para ficar próximo do protótipo.
3. **Profundidade e vidro por token.** Sombras suaves em escala única, gradiente de marca e vidro em camadas que flutuam sobre conteúdo ou imagem.
4. **Desktop e tablet:** mantida a coluna de 440px. Adotar a grade de 8/12 colunas do PMForge está em aberto.

## Fases da vida, elevação e cartão de idade

- Fases da vida usam `.vx-stage.is-<fase>` e os tokens `--vx-stage-<fase>-bg/fg`, derivados dos tokens de status do DS e da paleta (teal, âmbar, coral). Sem hex em componentes.
- Elevação: `--vx-elev-1` reduzida (sombra curta, 3px de offset, opacidade ≤ 0,14) e aplicada a cartões e listas. Decisão do projeto: manter sombra discreta, não cartões sem sombra.
- Cartão "Você está aqui": `.vx-age` (pino âmbar, idade em `--text-title-page`, botão de ícone para ir à idade).
- Proibido `!important` e `style={{}}` fora de valores dinâmicos (`objectPosition` em `VaxieScene`). Toasts usam `body .pm-toast*` para vencer a especificidade do DS.

## Revisão better-interface (dez/2026)

- Foco: `--focus` usa `--vaxie-teal-700` (≥ 3:1 sobre o fundo claro e sobre o âmbar).
- Legendas sobre o cartão de marca em branco sólido (a 86% davam 4,1:1).
- Movimento de folha e toast sem overshoot: `cubic-bezier(0.2, 0, 0, 1)`.
- `:hover` do botão principal só em `@media (hover: hover)`.
- Tokens de fase redefinem o fundo também no bloco escuro (var() resolve no `:root`). O tema escuro segue sem chave de ativação no app.
