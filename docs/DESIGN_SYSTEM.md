# Vaxie Design System

O Vaxie usa o **PMForge DS** (`src/ds/`) como única fonte de componentes, medidas e comportamento. `src/styles/vaxie-tokens.css` só aplica a paleta da marca sobre os tokens do DS e define as classes de layout `.vx-*`. Estilo **flat**: separação por borda (`--line`), sem sombra, degradê, vidro ou parallax.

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
| Ação principal da tela | `Fab contained` | Um por tela (abas Vacinas e Alertas). |
| Status | `Tag`, `ProgressBar`, `EmptyState`, `Loading`, `Toast` | |

## 2. Medidas (tokens do DS, sem valores soltos)

- **Espaçamento:** `--space-1..10` (4, 6, 8, 12, 16, 20, 24, 32, 40).
- **Grade mobile:** margem lateral 16, gutter e espaço entre linhas 12, espaço entre seções 20.
- **Raios:** `--radius-sm/md/lg/xl` (8, 12, 16, 20) e `--radius-pill`.
- **Alturas:** AppHeader 56 (barra), BottomNav 72, alvo de toque mínimo 44, item de lista 56 (72 com descrição), chip 28.
- **Tipografia (Outfit):** `--text-title-page`, `--text-title-section`, `--text-card-title`, `--text-body-s`, `--text-label`, `--text-caption`.
- **Proibido em `src/` (fora de `ds/` e `vaxie-tokens.css`):** hex, `rgba`, `px` inline, `boxShadow`, gradientes, `backdrop-filter`, `<button>` cru. Exceção documentada: cores do QR Code (`PassportCard`) e o `<button>` radio do `VaxieChoice`.

## 3. Cor

- **Uma cor de ação:** teal-700 `#287B7A` (texto branco com 5,0:1, AA). Âmbar fica restrito a aviso ("vence em breve") e coral a erro e ação destrutiva.
- Temas claro e escuro vêm dos tokens do DS (`--ink`, `--muted`, `--line`, `--surface`, `--chip`), sobrescritos na paleta Vaxie.

## 4. Estrutura de telas

- **5 abas:** Vacinas, Alertas, Guia, Postos, Viagem.
- Layout por classes: `.vx-page` (`.has-fab`), `.vx-section`, `.vx-stack`, `.vx-row`, `.vx-actions`, `.vx-sheet*`.
- O conteúdo usa coluna única de até 440px (`--vaxie-phone-max`); acima disso, a coluna é centralizada.

## 5. Decisões a validar

1. **Busca no topo, sem "thumb-dock"** (decisão que reverte a premissa anterior de zona do polegar). Motivo: um só lugar para a busca em todas as telas.
2. **Uma única cor de ação.** Os CTAs âmbar e coral com brilho foram removidos.
3. **Interface flat.** Sem vidro, malha de fundo, brilho nem sombra.
4. **Desktop e tablet:** mantida a coluna de 440px. Adotar a grade de 8/12 colunas do PMForge está em aberto.
