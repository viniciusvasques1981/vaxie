import type * as React from 'react';
export interface IconProps {
  /** Nome do ícone Phosphor incluído no bundle (lista em window.ConviverOS.icons); nomes antigos do Lucide funcionam como apelidos (window.ConviverOS.iconAliases). */
  name: string; size?: number; className?: string;
  /** Peso do Phosphor. Padrão: regular. duotone desenha a camada de fundo em currentColor a 20%, ou na cor de `secondary`. */
  weight?: 'regular' | 'bold' | 'fill' | 'duotone';
  /** Cor da camada de fundo do duotone (por exemplo, 'var(--status-ok-bg)'). Sem ela, a camada usa currentColor a 20%. */
  secondary?: string;
  /** Legado do Lucide: 2 ou mais escolhe o peso bold quando weight não é informado. */
  strokeWidth?: number;
  /** Com label o ícone é anunciado (role=img); sem label é decorativo (aria-hidden). */
  label?: string;
}
export declare function Icon(props: IconProps): React.ReactElement | null;
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'link' | 'link-plain';
  /** Mostra o Spinner no lugar do texto, mantém a largura e desabilita o botão (aria-busy). */
  loading?: boolean;
  /** Ícone Phosphor (nome) à direita do rótulo; iconPosition='start' à esquerda. Na ActionBar abaixo de 600px o botão mostra só o ícone. */
  icon?: string | React.ReactNode; iconPosition?: 'start' | 'end';
}
export declare function Button(props: ButtonProps): React.ReactElement;
export type StatusKind = 'manutencao' | 'chamado' | 'reserva' | 'publicacao' | 'morador' | 'agendamento' | 'assinatura' | 'balancete' | 'auto';
export interface StatusChipProps {
  /** Rótulo do vocabulário fixo (ver README). Fora do vocabulário: neutro com “–”. */
  value: string;
  /** Dimensão do vocabulário. Sem kind (ou 'auto'), procura o rótulo em todas, na ordem do README. */
  kind?: StatusKind;
  /** 'text': ícone e rótulo na cor do tom, sem fundo (tabelas densas). Padrão: chip com fundo. */
  variant?: 'chip' | 'text';
  /** Texto curto antes do rótulo, a 75% de opacidade (ex.: “Saúde”). */
  prefix?: string;
  /** Mostra o lápis de “ajustado manualmente”. */
  adjusted?: boolean;
}
export declare function StatusChip(props: StatusChipProps): React.ReactElement;
export declare namespace StatusChip { /** Tom do rótulo: ok, watch, alert, info ou neutral. */ function tone(value: string, kind?: StatusKind): 'ok' | 'watch' | 'alert' | 'info' | 'neutral'; const vocabulary: Record<string, Record<string, [string, string]>>; }
export interface TagProps { tone?: 'neutral' | 'product' | 'project' | 'produto' | 'projeto' | 'lever' | 'ambition'; /** Cor do ponto (CSS), para categorias definidas pelo usuário. */ dot?: string; /** Ícone no lugar do ponto. */ icon?: React.ReactNode; /** Vira botão (filtro). */ onClick?: () => void; title?: string; children?: React.ReactNode }
export declare function Tag(props: TagProps): React.ReactElement;
export interface ProgressBarProps { value: number; /** false esconde o cabeçalho; use ariaLabel para o nome acessível. */ label?: string | false; ariaLabel?: string; /** Cor do preenchimento (padrão: cyan). */ color?: string; width?: number | string; /** Sem largura mínima. */ fluid?: boolean; /** false: sem a animação de entrada. */ animate?: boolean }
export declare function ProgressBar(props: ProgressBarProps): React.ReactElement;
export interface SliderProps {
  label?: string | false; ariaLabel?: string; min?: number; max?: number; step?: number;
  value?: number; defaultValue?: number; onChange?: (value: number) => void;
  unit?: string; format?: (value: number) => string; showRange?: boolean; disabled?: boolean;
  /** Número de marcas abaixo do trilho (padrão macOS), incluindo as pontas. */
  ticks?: number;
}
/** Controle de valor no padrão macOS 27: trilho fino, botão em cápsula horizontal, marcas opcionais. */
export declare function Slider(props: SliderProps): React.ReactElement;
export interface AvatarProps { initials: string; name: string; size?: 'md' | 'lg' | 'xl'; /** Foto; sem ela, mostra as iniciais. */ src?: string | null; className?: string }
export declare function Avatar(props: AvatarProps): React.ReactElement;
export interface KpiTileProps { label: string; value: React.ReactNode; sub?: React.ReactNode; /** Ação no cabeçalho, à direita do rótulo. */ action?: React.ReactNode; /** Conteúdo extra abaixo do valor (ex.: ProgressBar). */ children?: React.ReactNode }
export declare function KpiTile(props: KpiTileProps): React.ReactElement;
export interface InitiativeCardProps {
  /** Dimensão do StatusChip para `health` (manutencao, chamado, reserva, publicacao, morador); padrão: procura em todas. */
  healthKind?: string;
  name: string; category?: 'Produto' | 'Projeto'; model?: string;
  health: 'No prazo' | 'Acompanhar' | 'Atenção'; progress: number;
  okr?: string; milestones?: string; value?: string;
  leads?: { initials: string; name: string }[]; href?: string;
}
export declare function InitiativeCard(props: InitiativeCardProps): React.ReactElement;
export interface SurfaceProps {
  /** Título do cabeçalho (h2, 18px). Cabeçalho com no mínimo 36px (size-surface-head). */
  title?: string; actions?: React.ReactNode; onClose?: () => void;
  /** Rodapé em 2 colunas iguais com space-5 entre elas; um único elemento ocupa a largura toda. */
  footer?: React.ReactNode | React.ReactNode[];
  /** false: superfície opaca no lugar do vidro. */
  glass?: boolean; scroll?: boolean;
  /** Linha de 1px (line) entre os blocos do corpo. Padrão no Drawer. */
  divided?: boolean; className?: string; style?: React.CSSProperties; children?: React.ReactNode;
}
/** Base do grid de contêiner: radius-xl, border-1, padding space-5; cabeçalho, corpo e rodapé separados por space-5. */
export declare function Surface(props: SurfaceProps): React.ReactElement;
export declare function Panel(props: SurfaceProps): React.ReactElement;
export interface ModalProps extends SurfaceProps {
  open: boolean; onClose?: () => void;
  /** false: clique no fundo não fecha. */
  dismissible?: boolean; contained?: boolean;
}
export declare function Modal(props: ModalProps): React.ReactElement | null;
export interface DrawerProps extends SurfaceProps {
  open: boolean; onClose?: () => void; side?: 'right' | 'left';
  /** Com fundo esmaecido que bloqueia a tela (aria-modal). Sem ele, o conteúdo atrás continua usável. */
  overlay?: boolean; contained?: boolean;
}
export declare function Drawer(props: DrawerProps): React.ReactElement | null;
export interface ViewSwitcherProps { items: { id: string; label: string; href?: string }[]; current: string; label?: string; /** Com onChange vira seletor de valor (botões com aria-pressed), sem navegar. */ onChange?: (id: string) => void }
export declare function ViewSwitcher(props: ViewSwitcherProps): React.ReactElement;
export interface GridProps {
  /** Modelo denso do desktop (gutter e margens de 8px): Portfólio, Roadmap, Evolução de métricas, Impacto e valor. */
  dense?: boolean; className?: string; children?: React.ReactNode;
}
/** Página com margens por faixa e grid de 4/8/12 colunas. Filhos ocupam colunas com style={{ gridColumn: 'span N' }}. */
export declare function Grid(props: GridProps): React.ReactElement;
export interface SectionsProps {
  /** Envolve em pm-page (margens da página); sem ela, use dentro de uma página que já tem margens. */
  page?: boolean;
  /** Modelo denso do desktop (24px entre seções); com page. */
  dense?: boolean; className?: string; style?: React.CSSProperties; children?: React.ReactNode;
}
/** Pilha de seções da página com size-section-gap-* (20/24/32px; 24px no denso). Cada filho é uma seção: título + Grid, tabela ou gráfico. */
export declare function Sections(props: SectionsProps): React.ReactElement;
export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Nome acessível obrigatório: vira aria-label e title. */
  label: string; icon?: React.ReactNode; variant?: 'primary' | 'secondary' | 'outline' | 'ghost'; square?: boolean;
}
export declare function IconButton(props: IconButtonProps): React.ReactElement;
export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> { label?: React.ReactNode; indeterminate?: boolean }
export declare function Checkbox(props: CheckboxProps): React.ReactElement;
export interface RadioProps extends React.InputHTMLAttributes<HTMLInputElement> { label?: React.ReactNode }
export declare function Radio(props: RadioProps): React.ReactElement;
export interface ToggleProps {
  label?: string; ariaLabel?: string; checked?: boolean; defaultChecked?: boolean; disabled?: boolean;
  /** Aparência de alerta (trilho âmbar, botão à direita), extensão do ConviverOS ao padrão iOS. Só visual: explique o alerta em texto via describedBy. */
  alert?: boolean; describedBy?: string; onChange?: (on: boolean) => void;
}
export declare function Toggle(props: ToggleProps): React.ReactElement;
export interface DropdownItem { value: string; label: string; icon?: React.ReactNode;
  /** Cabeçalho de grupo (modo lista): itens seguidos com o mesmo group ficam sob um título. */
  group?: string }
export interface DropdownProps {
  items: DropdownItem[];
  /** list: escolha imediata; multi: caixas com Limpar e Aplicar; single: radios com Aplicar. */
  mode?: 'list' | 'multi' | 'single'; label?: string; title?: string; placeholder?: string; compact?: boolean;
  /** Controlado: o valor vem de fora e muda só por onChange. Sem value, o componente guarda o próprio estado (defaultValue). */
  value?: string | string[] | null;
  defaultValue?: string | string[]; defaultOpen?: boolean; onChange?: (value: string | string[] | null) => void;
  /** Nome acessível do gatilho quando não há label visível. */
  ariaLabel?: string; id?: string; required?: boolean; disabled?: boolean;
  helper?: string; status?: 'error'; message?: string;
  /** block: largura total (formulários); fit: largura do conteúdo (filtros). */
  block?: boolean; fit?: boolean; size?: 'm' | 's';
  /** Filtro: borda control-on e fundo chip quando há valor escolhido. */
  active?: boolean; className?: string;
}
export declare function Dropdown(props: DropdownProps): React.ReactElement;
export interface CalloutProps {
  tone?: 'info' | 'success' | 'alert' | 'error'; title?: string;
  /** Presente: mostra um Toggle no título; desligado troca para as cores neutras. */
  toggle?: boolean; onToggle?: (on: boolean) => void; role?: 'note' | 'status' | 'alert'; children?: React.ReactNode;
  /** Presente: mostra um X para fechar o aviso (quem usa guarda que foi fechado). */
  onClose?: () => void; closeLabel?: string; className?: string;
}
export declare function Callout(props: CalloutProps): React.ReactElement;
export interface TooltipProps {
  /** Elemento de origem (focável). */
  children: React.ReactElement; text?: string;
  /** Detalhe: título e linhas rótulo/valor (role=group). */
  title?: string; rows?: { label: string; value: string }[]; placement?: 'top' | 'bottom'; open?: boolean;
  /** Tempo de permanência do cursor antes de abrir, em ms. Padrão 2000. Foco pelo teclado abre na hora. */
  delay?: number;
}
export declare function Tooltip(props: TooltipProps): React.ReactElement;
export interface ToastProps { tone?: 'info' | 'success' | 'alert' | 'error'; title?: string; leaving?: boolean; children?: React.ReactNode }
export declare function Toast(props: ToastProps): React.ReactElement;
/** Com toasts (retorno de useToasts), renderiza a pilha e descarta a mais antiga quando não cabe na altura. */
export declare function ToastRegion(props: { toasts?: ReturnType<typeof useToasts>; contained?: boolean; children?: React.ReactNode }): React.ReactElement;
export declare function useToasts(opts?: { duration?: number; max?: number }): {
  toasts: (ToastProps & { key: number })[]; push: (t: ToastProps) => void; remove: (key: number) => void;
};
export interface ScrollbarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Nome da região rolável (role=region, focável por teclado). */
  label: string; axis?: 'x' | 'y'; visible?: boolean;
}
export declare function Scrollbar(props: ScrollbarProps): React.ReactElement;
export interface TextFieldProps {
  label?: string; value?: string; defaultValue?: string; onChange?: (value: string, e?: React.ChangeEvent) => void;
  placeholder?: string; helper?: string;
  /** Estado de validação; message substitui helper e ganha ícone na cor do estado. */
  status?: 'error' | 'warning' | 'success'; message?: string;
  /** Ícone Phosphor à esquerda (ex.: 'search', 'at-sign'). */
  icon?: string | React.ReactNode; prefix?: string; suffix?: string; clearable?: boolean;
  type?: 'text' | 'email' | 'password' | 'search' | 'url' | 'tel'; size?: 'm' | 's';
  required?: boolean; disabled?: boolean; readOnly?: boolean; maxLength?: number; showCount?: boolean;
  id?: string; name?: string; autoComplete?: string; inputMode?: string; className?: string;
  onBlur?: React.FocusEventHandler; onFocus?: React.FocusEventHandler; onKeyDown?: React.KeyboardEventHandler; trailing?: React.ReactNode; leading?: React.ReactNode;
  /** Atributos extras repassados ao input (role, aria-*). */
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
  /** Chips exibidos dentro do campo, antes do texto. */
  chips?: React.ReactNode[];
}
/** Campo de texto no padrão macOS 27. type='password' acrescenta mostrar/ocultar. */
export declare function TextField(props: TextFieldProps): React.ReactElement;
export interface ChipProps {
  label?: string; children?: React.ReactNode; icon?: string;
  /** Com onRemove aparece o botão × (aria-label "Remover {label}"). */
  onRemove?: (e: React.MouseEvent) => void; selected?: boolean; disabled?: boolean; className?: string;
}
/** Chip em pílula de 28px com botão de exclusão opcional. */
export declare function Chip(props: ChipProps): React.ReactElement;
export interface SearchSuggestion { value: string; label: string; meta?: string; icon?: string }
export interface SearchFieldProps extends TextFieldProps {
  /** Lista fixa (filtrada localmente) ou função de busca (síncrona ou Promise, com debounce). */
  suggestions?: (string | SearchSuggestion)[] | ((query: string) => (string | SearchSuggestion)[] | Promise<(string | SearchSuggestion)[]>);
  /** Caracteres mínimos para sugerir. Padrão 3. */
  minChars?: number; maxResults?: number; debounce?: number; onSelect?: (item: SearchSuggestion) => void;
  /** Vários itens: cada escolha vira um Chip com exclusão dentro do campo; Backspace com o campo vazio remove o último. */
  multiple?: boolean; selected?: SearchSuggestion[]; defaultSelected?: SearchSuggestion[]; onSelectedChange?: (items: SearchSuggestion[]) => void; placeholderMore?: string;
}
/** Busca em cápsula preenchida, com lupa, limpar e autocomplete a partir de 3 caracteres (combobox ARIA). */
export declare function SearchField(props: SearchFieldProps): React.ReactElement;
export interface TextAreaProps extends Omit<TextFieldProps, 'icon' | 'prefix' | 'suffix' | 'clearable' | 'type'> { rows?: number }
export declare function TextArea(props: TextAreaProps): React.ReactElement;
export interface NumberFieldProps extends Omit<TextFieldProps, 'type' | 'value' | 'defaultValue'> {
  value?: string; defaultValue?: number | string; min?: number; max?: number; step?: number;
}
/** Número com stepper do macOS (setas empilhadas), vírgula decimal e setas do teclado. */
export declare function NumberField(props: NumberFieldProps): React.ReactElement;
export interface CardProps {
  title?: string; subtitle?: string; icon?: string | React.ReactNode;
  /** Tom do bloco do ícone. */
  tone?: 'ok' | 'watch' | 'alert' | 'info'; action?: React.ReactNode;
  /** Card largo (gráficos): 6 colunas no desktop, 8 no tablet, 4 no smartphone; mínimo 500px. */
  wide?: boolean;
  footer?: React.ReactNode | React.ReactNode[]; as?: string; style?: React.CSSProperties; className?: string; children?: React.ReactNode;
}
/** Card de conteúdo no grid de contêiner (radius-xl, border-1, space-5, vidro). Peças: Card.Stat, Card.Rows, Card.Divider; grade: Card.Grid. */
export declare const Card: ((props: CardProps) => React.ReactElement) & {
  Stat: (props: { value: React.ReactNode; delta?: string; context?: string; trend?: 'up' | 'down'; good?: boolean }) => React.ReactElement;
  Rows: (props: { rows: { label: React.ReactNode; value: React.ReactNode; total?: boolean }[] }) => React.ReactElement;
  Divider: () => React.ReactElement;
  Grid: (props: { children?: React.ReactNode; style?: React.CSSProperties }) => React.ReactElement;
};
export interface ActionBarProps {
  start?: React.ReactNode; end?: React.ReactNode; label?: string; contained?: boolean; static?: boolean; children?: React.ReactNode;
  /** Barra chamada em contexto (ex.: ao selecionar itens): entra de baixo com bounce e sai descendo. */
  contextual?: boolean;
  /** Exibe ou oculta a barra (com animação quando contextual). Padrão true. */
  open?: boolean;
}
/** Barra de ações de vidro flutuante na base (16px das bordas), botões só texto ao centro, itens nas pontas. Na barra reduzida (<600px) os botões mostram só o ícone de `icon`. */
export declare function ActionBar(props: ActionBarProps): React.ReactElement;
export interface AlertDialogProps {
  open: boolean; onClose?: () => void; title: string; description?: string;
  tone?: 'info' | 'warning' | 'danger' | 'confirm' | 'upload' | 'help'; icon?: string;
  /** Botões do rodapé, da ação de sair para a principal. */
  actions?: React.ReactNode[]; contained?: boolean; children?: React.ReactNode;
}
/** Modal de decisão (role=alertdialog): ícone, título, texto e até dois botões, 360px. */
export declare function AlertDialog(props: AlertDialogProps): React.ReactElement | null;
export interface PaginationProps {
  total: number; page: number; pageSize?: number; pageSizes?: number[];
  onPageChange?: (page: number) => void; onPageSizeChange?: (size: number) => void; showRange?: boolean; disabled?: boolean; label?: string; className?: string;
}
export declare function Pagination(props: PaginationProps): React.ReactElement;
export interface TableColumn<T = any> {
  key: string; label: string; width?: number | string; align?: 'left' | 'right' | 'center';
  /** Números: alinhados à direita com algarismos tabulares. */
  /** Algarismos tabulares; a coluna continua alinhada à esquerda, como todas (2026-12-15). */
  numeric?: boolean; sortable?: boolean; render?: (row: T) => React.ReactNode;
}
export interface TableProps<T = any> {
  columns: TableColumn<T>[]; rows: T[]; rowKey?: string; labelKey?: string; label?: string; caption?: string;
  sort?: { key: string; dir: 'asc' | 'desc' }; onSortChange?: (s: { key: string; dir: 'asc' | 'desc' }) => void;
  selectable?: boolean; selected?: (string | number)[]; onSelectedChange?: (keys: (string | number)[]) => void;
  actions?: (row: T) => React.ReactNode; isMuted?: (row: T) => boolean;
  loading?: boolean; emptyText?: string; dense?: boolean; framed?: boolean;
}
/** Tabela semântica (<table>) com ordenação, seleção, ações por linha, carregamento e estado vazio. */
export declare function Table<T = any>(props: TableProps<T>): React.ReactElement;
/** Abas não levam ícone. */
export interface TabItem { id: string; label: string; count?: number; disabled?: boolean }
export interface TabsProps {
  items: TabItem[]; value?: string; defaultValue?: string; onChange?: (id: string) => void; label?: string;
  /** Conteúdo do painel; função recebe a aba ativa. */
  children?: React.ReactNode | ((active: string) => React.ReactNode); className?: string;
}
export declare function Tabs(props: TabsProps): React.ReactElement;
export interface SpinnerProps {
  /** Diâmetro em px: 16 (dentro de botão), 20 (padrão), 32 (área inteira). */
  size?: number;
  /** Texto anunciado (role=status). false quando o contexto já anuncia (ex.: Button loading). */
  label?: string | false; className?: string;
}
/** Indicador de atividade no padrão Apple: 8 raios que acendem em sequência; herda a cor do texto. */
export declare function Spinner(props: SpinnerProps): React.ReactElement;
export interface SkeletonProps {
  shape?: 'line' | 'block' | 'circle' | 'pill' | 'bar' | 'text';
  width?: number | string; height?: number | string; lines?: number; lastWidth?: string; className?: string;
}
/** Bloco de espera com brilho (shimmer). Variantes prontas: Skeleton.KpiTile, .InitiativeCard, .BoardColumn, .List, .Surface, .Chart. */
export declare const Skeleton: ((props: SkeletonProps) => React.ReactElement) & {
  KpiTile: () => React.ReactElement;
  InitiativeCard: () => React.ReactElement;
  BoardColumn: (props: { cards?: number }) => React.ReactElement;
  List: (props: { rows?: number; avatar?: boolean; control?: boolean; twoLines?: boolean; label?: string }) => React.ReactElement;
  Surface: (props: { blocks?: number; label?: string }) => React.ReactElement;
  Chart: (props: { bars?: number; height?: number }) => React.ReactElement;
};
/** Contêiner com aria-busy e texto oculto anunciado; envolve skeletons próprios. */
export declare function Loading(props: { label?: string; className?: string; style?: React.CSSProperties; children?: React.ReactNode }): React.ReactElement;
export interface PageBackgroundProps {
  /** Dentro de um contêiner com position: relative (prévias, cartões), em vez de fixo na janela. */
  contained?: boolean; className?: string;
}
/** Fundo da página do portfólio: degradê vertical leve, manchas de luz e grade de pontos. Primeiro filho do app; o conteúdo vem depois com position: relative. */
export declare function PageBackground(props: PageBackgroundProps): React.ReactElement;
export interface MaskedFieldProps extends Omit<TextFieldProps, 'type' | 'inputMode'> {
  /** Mensagem de erro de formato, mostrada ao sair do campo (substitui a padrão). */
  invalidMessage?: string;
}
/** Horário hh:mm com máscara e validação ao sair do campo. Fecha a lacuna L5. */
export declare function TimeField(props: MaskedFieldProps): React.ReactElement;
/** Dia e mês (dd/mm), sem ano, com máscara e validação ao sair do campo (ex.: aniversário). */
export declare function DayMonthField(props: MaskedFieldProps): React.ReactElement;
/** Valor em reais com máscara pt-BR (1.234,56) e prefixo R$. Fecha a lacuna L2. */
export declare function CurrencyField(props: MaskedFieldProps): React.ReactElement;
export declare function formatBRL(n: number): string;
export declare function parseBRL(v: string): number | null;
export interface SectionHeaderProps { title: React.ReactNode; action?: React.ReactNode; level?: 2 | 3 | 4; className?: string }
/** Título de seção com uma ação à direita (ex.: link “Ver todos”). */
export declare function SectionHeader(props: SectionHeaderProps): React.ReactElement;
export interface ComparisonProps {
  label: React.ReactNode; value: number; reference: number; format?: (n: number) => string;
  /** Despesas e consumo: cair é bom. */
  lowerIsBetter?: boolean; icon?: string; unit?: string;
  /** Padrão: “Média dos 90 dias anteriores”. */
  referenceLabel?: string; className?: string;
}
/** Valor atual contra uma referência, com variação em %, direção, tom e duas barras. */
export declare function Comparison(props: ComparisonProps): React.ReactElement;
export interface ComparisonLegendProps { currentLabel?: string; referenceLabel?: string; className?: string }
export declare function ComparisonLegend(props: ComparisonLegendProps): React.ReactElement;
export interface MonthBarsDatum { key?: string; label: string; short?: string; value: number }
export interface MonthBarsProps {
  data: MonthBarsDatum[]; format?: (n: number) => string; label: string;
  /** Linha tracejada da média; padrão true. */
  average?: boolean; selected?: number; onSelect?: (index: number) => void; className?: string;
  /** Barras acima da média em alerta: amarelo até `tolerance`% e vermelho acima (padrão 5). */
  flagAboveAverage?: boolean; tolerance?: number;
}
/** Barras verticais por mês; a barra tocada mostra o valor. Fecha a lacuna L4 (barras verticais). */
export declare function MonthBars(props: MonthBarsProps): React.ReactElement;
export interface CategoryBarsProps { items: { label: string; value: number }[]; format?: (n: number) => string; showPercent?: boolean; label?: string; className?: string }
/** Barras horizontais por categoria, com valor e % do total. Fecha a lacuna L4 (barras horizontais). */
export declare function CategoryBars(props: CategoryBarsProps): React.ReactElement;
export interface PlanActualBarsProps {
  items: { label: string; planned: number; actual: number }[]; format?: (n: number) => string;
  /** Acima do previsto a linha fica em alerta: amarelo até esta %, vermelho acima (padrão 5). */
  tolerance?: number; plannedLabel?: string; actualLabel?: string;
  /** Nota abaixo do gráfico; null para omitir. */
  note?: React.ReactNode | null; className?: string;
}
/** Previsto contra realizado por categoria, barras agrupadas na mesma escala. */
export declare function PlanActualBars(props: PlanActualBarsProps): React.ReactElement;
export interface AvatarUploadProps {
  /** Foto atual (URL ou data URL); null ou vazio mostra as iniciais. */
  value?: string | null; onChange?: (dataUrl: string | null) => void;
  initials: string; name: string; title?: React.ReactNode; subtitle?: React.ReactNode;
  /** Lado do quadrado devolvido, em px (padrão 320). */ outputSize?: number;
  /** Tamanho máximo do arquivo escolhido, em MB (padrão 10). */ maxSizeMb?: number; className?: string;
}
/** Quadro de foto de perfil: avatar grande com câmera, Adicionar foto / Trocar / Remover; recorta ao centro e reduz a imagem. */
export declare function AvatarUpload(props: AvatarUploadProps): React.ReactElement;
export interface SideNavItem { id: string; label: string; icon: string; href?: string; badge?: number | boolean }
export interface SideNavProps {
  items: SideNavItem[]; value?: string; defaultValue?: string; onChange?: (id: string, e: React.MouseEvent) => void;
  /** Marca no topo (ex.: nome do produto). */ brand?: React.ReactNode;
  /** Rodapé fixo na base: conta, tema, sair. */ footer?: React.ReactNode; label?: string; className?: string;
}
/** Navegação principal do desktop: coluna fixa à esquerda (248px, --pm-sidenav-width). Abaixo de 900px, use a BottomNav. */
export declare function SideNav(props: SideNavProps): React.ReactElement;
declare global { interface Window { ConviverOS: { Icon: typeof Icon; icons: string[]; Button: typeof Button; StatusChip: typeof StatusChip; Tag: typeof Tag; ProgressBar: typeof ProgressBar; Slider: typeof Slider; Avatar: typeof Avatar; KpiTile: typeof KpiTile; InitiativeCard: typeof InitiativeCard; Surface: typeof Surface; Panel: typeof Panel; Modal: typeof Modal; Drawer: typeof Drawer; ViewSwitcher: typeof ViewSwitcher; Grid: typeof Grid; Sections: typeof Sections; IconButton: typeof IconButton; Checkbox: typeof Checkbox; Radio: typeof Radio; Toggle: typeof Toggle; Dropdown: typeof Dropdown; Callout: typeof Callout; Tooltip: typeof Tooltip; Toast: typeof Toast; ToastRegion: typeof ToastRegion; useToasts: typeof useToasts; Scrollbar: typeof Scrollbar; TextField: typeof TextField; Chip: typeof Chip; Card: typeof Card; ActionBar: typeof ActionBar; AlertDialog: typeof AlertDialog; Pagination: typeof Pagination; Table: typeof Table; Tabs: typeof Tabs; SearchField: typeof SearchField; TextArea: typeof TextArea; NumberField: typeof NumberField; Spinner: typeof Spinner; Skeleton: typeof Skeleton; Loading: typeof Loading; PageBackground: typeof PageBackground; ImageCard: typeof ImageCard; Calendar: typeof Calendar; DatePicker: typeof DatePicker; FileUpload: typeof FileUpload; List: typeof List; ListItem: typeof ListItem; EmptyState: typeof EmptyState; Badge: typeof Badge; BottomNav: typeof BottomNav; AppHeader: typeof AppHeader; Stepper: typeof Stepper; Banner: typeof Banner; Fab: typeof Fab; FloatingActions: typeof FloatingActions; Reactions: typeof Reactions; ChoiceCards: typeof ChoiceCards; MonthGrid: typeof MonthGrid; DateBadge: typeof DateBadge; TimeField: typeof TimeField; DayMonthField: typeof DayMonthField; CurrencyField: typeof CurrencyField; formatBRL: typeof formatBRL; parseBRL: typeof parseBRL; SectionHeader: typeof SectionHeader; Comparison: typeof Comparison; ComparisonLegend: typeof ComparisonLegend; MonthBars: typeof MonthBars; CategoryBars: typeof CategoryBars; PlanActualBars: typeof PlanActualBars; AvatarUpload: typeof AvatarUpload; SideNav: typeof SideNav; formatDateBr: typeof formatDateBr; parseDateBr: typeof parseDateBr } } }

export interface ImageCardProps {
  /** top: ilustração sangrada no topo, em 4:3, e corpo abaixo. side: ilustração sangrada à esquerda em toda a altura (40%). banner: metade em papel com o texto e metade com a ilustração sangrada à direita, igual nos dois temas. Os nomes antigos stacked e inline valem como top e side. */
  variant?: 'top' | 'side' | 'banner';
  /** URL da ilustração do grupo Ilustracoes. */
  image?: string;
  /** Texto alternativo; vazio por padrão, porque a ilustração é decorativa. */
  imageAlt?: string;
  /** Ponto de enquadramento do recorte (object-position), por exemplo 'center 35%' para não cortar cabeças. */
  focus?: string;
  /** Sobrelinha em caixa alta com o traço terracota à esquerda. */
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  /** Uma ou duas frases de apoio. */
  children?: React.ReactNode;
  /** Rodapé separado por linha: botões, link “Ver mais” ou metadados. */
  footer?: React.ReactNode;
  /** Com href ou onClick o card inteiro é clicável; não use botões no footer nesse caso. */
  href?: string; onClick?: (e: React.MouseEvent) => void;
  as?: string; className?: string; style?: React.CSSProperties;
}
export declare function ImageCard(props: ImageCardProps): React.ReactElement;

export interface CalendarEvent { tone?: 'ok' | 'watch' | 'alert' | 'info' | 'accent' | 'neutral'; /** Lido pelo leitor de tela junto com a data. */ label: string }
export interface CalendarProps {
  /** Dia selecionado, em ISO (AAAA-MM-DD). */
  value?: string; defaultValue?: string; onChange?: (iso: string) => void;
  /** Mês exibido no início (qualquer dia do mês, em ISO); ou mês controlado em month. */
  defaultMonth?: string; month?: string; onMonthChange?: (firstDayIso: string) => void;
  min?: string; max?: string; isDateDisabled?: (iso: string) => boolean;
  /** Eventos por dia: até 3 pontos sob o número. */
  events?: Record<string, CalendarEvent[]>;
  legend?: { tone?: CalendarEvent['tone']; label: string }[];
  /** Data de hoje (padrão: data do aparelho). */
  today?: string; showToday?: boolean; className?: string;
}
/** Mês em grade (semana a partir do domingo), com seleção de dia, hoje, eventos e dias indisponíveis. */
export declare function Calendar(props: CalendarProps): React.ReactElement;
export interface DatePickerProps extends Omit<CalendarProps, 'month' | 'onMonthChange' | 'showToday' | 'className'> {
  label?: React.ReactNode; required?: boolean; helper?: React.ReactNode; status?: 'error' | 'warning' | 'success'; message?: React.ReactNode;
  disabled?: boolean; readOnly?: boolean; placeholder?: string; id?: string; className?: string;
  /** Usa o seletor de data do sistema (input type="date"). */
  native?: boolean;
  /** Alinha o popover à direita do campo. */
  align?: 'start' | 'end';
}
/** Campo dd/mm/aaaa com máscara e calendário em popover (folha inferior abaixo de 600px). Valor em ISO. */
export declare function DatePicker(props: DatePickerProps): React.ReactElement;
/** dd/mm/aaaa a partir de ISO; '' se inválido. */
export declare function formatDateBr(iso: string): string;
/** ISO a partir de dd/mm/aaaa; null se inválido. */
export declare function parseDateBr(text: string): string | null;
export interface UploadFile { id: string; name: string; size?: number; status?: 'uploading' | 'done' | 'error'; progress?: number; error?: string; icon?: string }
export interface FileUploadProps {
  label?: React.ReactNode; required?: boolean; helper?: React.ReactNode; status?: 'error' | 'warning' | 'success'; message?: React.ReactNode;
  /** Extensões e tipos aceitos, como '.pdf,image/*'. */
  accept?: string; multiple?: boolean;
  /** Tamanho máximo por arquivo, em bytes. */
  maxSize?: number;
  /** Formato e tamanho aceitos, em texto (“PDF até 10 MB”). */
  hint?: React.ReactNode; title?: string; titleTouch?: string;
  /** Lista controlada; sem ela o componente guarda os arquivos e os marca como enviados. */
  files?: UploadFile[];
  onSelect?: (files: File[]) => void; onRemove?: (id: string) => void; onRetry?: (id: string) => void;
  /** Texto após o tamanho quando enviado (padrão “Enviado”); false omite. */
  doneLabel?: string | false;
  disabled?: boolean; name?: string; id?: string; className?: string;
}
/** Área de envio (clicar, tocar ou arrastar) com lista de arquivos, progresso e erro. */
export declare function FileUpload(props: FileUploadProps): React.ReactElement;
export interface ListProps { title?: React.ReactNode; action?: React.ReactNode; footer?: React.ReactNode; /** Itens dentro de um cartão. */ inset?: boolean; label?: string; children?: React.ReactNode; className?: string }
/** Lista vertical; filhos são ListItem. */
export declare function List(props: ListProps): React.ReactElement;
export interface ListItemProps {
  icon?: string | React.ReactNode; tone?: 'ok' | 'watch' | 'alert' | 'info' | 'accent'; avatar?: React.ReactNode; image?: string;
  overline?: React.ReactNode; title: React.ReactNode; description?: React.ReactNode;
  meta?: React.ReactNode; trailing?: React.ReactNode;
  /** Controle fora da área clicável (Toggle, IconButton). */
  action?: React.ReactNode;
  href?: string; onClick?: (e: React.MouseEvent) => void; chevron?: boolean; selected?: boolean; disabled?: boolean;
}
export declare function ListItem(props: ListItemProps): React.ReactElement;
export interface EmptyStateProps {
  tone?: 'neutral' | 'error' | 'success'; icon?: string; image?: string; imageAlt?: string; focus?: string;
  title: React.ReactNode; children?: React.ReactNode; actions?: React.ReactNode; compact?: boolean; className?: string;
}
/** Vazio, erro e sucesso de uma tela ou seção. */
export declare function EmptyState(props: EmptyStateProps): React.ReactElement;
export interface BadgeProps {
  count?: number; max?: number; dot?: boolean; showZero?: boolean; tone?: 'accent' | 'neutral' | 'alert';
  /** Texto para leitor de tela quando sozinho. */
  label?: string;
  /** Oculto para leitor de tela (quando a contagem já está no rótulo do controle). */
  decorative?: boolean;
  /** Controle sobre o qual o Badge fica ancorado. */
  children?: React.ReactNode;
}
export declare function Badge(props: BadgeProps): React.ReactElement | null;
export interface BottomNavItem { id: string; label: string; icon: string; href?: string; badge?: number | boolean }
export interface BottomNavProps {
  items: BottomNavItem[]; value?: string; defaultValue?: string; onChange?: (id: string, e: React.MouseEvent) => void;
  /** Automático: barra abaixo de 600px e pílula acima. */
  variant?: 'bar' | 'pill'; label?: string; contained?: boolean; className?: string;
}
/** Navegação principal do app (3 a 5 destinos). */
export declare function BottomNav(props: BottomNavProps): React.ReactElement;
export interface AppHeaderProps {
  title: React.ReactNode; subtitle?: React.ReactNode; large?: boolean;
  onBack?: () => void; backHref?: string; backLabel?: string; leading?: React.ReactNode; actions?: React.ReactNode;
  as?: string; sticky?: boolean; contained?: boolean; className?: string;
}
/** Barra superior do app: voltar, título e ações; large para telas de primeiro nível. */
export declare function AppHeader(props: AppHeaderProps): React.ReactElement;
export interface StepperProps { steps: { label: React.ReactNode; description?: React.ReactNode }[]; current?: number; variant?: 'full' | 'compact'; vertical?: boolean; label?: string; className?: string }
/** Etapas de um fluxo: horizontal, vertical ou compacta. */
export declare function Stepper(props: StepperProps): React.ReactElement;
export interface BannerProps {
  /** Ilustração do grupo Ilustracoes; recortada (cover) pelo ponto `focus` e ampliada no celular. */
  image?: string; imageAlt?: string;
  /** Cor do papel da própria ilustração (amostrada da borda), para não haver emenda nem degradê. Padrão: illustration-bg. */
  background?: string; focus?: string;
  eyebrow?: React.ReactNode; title: React.ReactNode; children?: React.ReactNode; as?: string; className?: string;
}
/** Banner de tela de primeiro nível: texto sobre o papel à esquerda, ilustração recortada à direita. 200/260/320px. */
export declare function Banner(props: BannerProps): React.ReactElement;
export interface FabProps {
  label: string; icon?: string; onClick?: () => void;
  /** false: sempre redondo; true: sempre com rótulo. Padrão: redondo no celular, com rótulo a partir de 600px. */
  extended?: boolean; contained?: boolean; className?: string;
}
/** Botão flutuante de criar, no canto inferior direito, acima da BottomNav (usa --pm-bottom-space). Um por tela. */
export declare function Fab(props: FabProps): React.ReactElement;
export interface FloatingActionsProps { label?: string; contained?: boolean; className?: string; children?: React.ReactNode }
/** Barra de vidro com as ações de um formulário, acima da BottomNav; reserva espaço no fim do conteúdo. */
export declare function FloatingActions(props: FloatingActionsProps): React.ReactElement;
export interface ReactionItem { id: string; label: string; icon: string; count?: number; tone?: 'like' | 'love' | 'party' | 'meh' }
export interface ReactionsProps {
  /** Padrão: Joinha (thumbs-up). Coração: { id: 'amei', icon: 'heart', tone: 'love' }. `count` são as reações dos outros. */
  items?: ReactionItem[]; value?: string | null; onChange?: (id: string | null) => void; label?: string; layout?: 'row' | 'column'; className?: string;
}
/** Reações de escolha única (tocar de novo desfaz), com contagem e animação só para quem reage. */
export declare function Reactions(props: ReactionsProps): React.ReactElement;
export interface ChoiceCardOption { id: string; label: string; icon?: string; tone?: 'ok' | 'watch' | 'alert' | 'info' | 'neutral' }
export interface ChoiceCardsProps { options: ChoiceCardOption[]; value?: string; onChange?: (id: string) => void; label?: string; ariaLabel?: string; error?: string; className?: string }
/** Escolha única em cartões grandes com ícone e cor de tom (ex.: Aprovar, Abster, Reprovar). */
export declare function ChoiceCards(props: ChoiceCardsProps): React.ReactElement;
export interface MonthGridProps { year?: number; available?: number[]; value?: number; onChange?: (month: number) => void; label?: string; unavailableLabel?: string; className?: string }
/** Os 12 meses de um ano (0 a 11); só os de `available` podem ser escolhidos. 6 colunas no celular, 12 a partir de 820px. */
export declare function MonthGrid(props: MonthGridProps): React.ReactElement;
export interface DateBadgeProps { date: string; tone?: 'neutral' | 'info' | 'watch' | 'alert' | 'ok' | 'accent'; size?: 'm' | 's'; decorative?: boolean; className?: string }
/** Data em destaque: dia em serifa e mês abreviado, na cor do tom do evento. `date` em AAAA-MM-DD. */
export declare function DateBadge(props: DateBadgeProps): React.ReactElement;
