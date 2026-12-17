export type PaperSize = 'letter' | 'a4';

export interface PaperConfig {
  id: PaperSize;
  shortLabel: string;
  label: string;
  widthPt: number;
  heightPt: number;
  marginPt: number;
}

export type ThemeId =
  | 'ink-saver'
  | 'holiday-festive'
  | 'classic-editorial'
  | 'cozy-botanical';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  isPro: boolean;
  swatchClasses: [string, string, string];
}

export type HostTier = 'free' | 'pro';

export interface HostContext {
  tier: HostTier;
  remainingQuota: number;
}

export interface ExportMeta {
  pageSize: PaperSize;
  widthPt: number;
  heightPt: number;
  filename: string;
  isProTheme: boolean;
  requestId?: string;
}

export interface ExportPayload extends ExportMeta {
  requestId: string;
  svgs: string[];
}

export type ExportMode = 'ios' | 'android' | 'iframe' | 'standalone';

export interface ExportResult {
  mode: ExportMode;
  requestId: string;
  pageCount: number;
  totalBytes: number;
  payload: ExportPayload;
}

export type ExportCompleteStatus = 'success' | 'error' | 'cancelled';

export interface ExportCompleteEvent {
  requestId?: string;
  status: ExportCompleteStatus;
  message?: string;
}

export interface ToastNotice {
  id: number;
  title: string;
  detail: string;
  tone: 'success' | 'info' | 'error';
}

export interface CrosswordEntry {
  id: string;
  word: string;
  clue: string;
}

export type CrosswordDirection = 'across' | 'down';

export interface PlacedWord {
  entryId: string;
  number: number;
  direction: CrosswordDirection;
  row: number;
  col: number;
  word: string;
  clue: string;
  length: number;
}

export interface CrosswordCell {
  row: number;
  col: number;
  letter: string;
  number?: number;
  acrossWordNumber?: number;
  downWordNumber?: number;
}

export interface CrosswordLayout {
  rows: number;
  cols: number;
  cells: Map<string, CrosswordCell>;
  placedWords: PlacedWord[];
  acrossClues: PlacedWord[];
  downClues: PlacedWord[];
  unplacedEntries: CrosswordEntry[];
}

export interface CrosswordFormState extends Record<string, unknown> {
  kicker: string;
  title: string;
  subtitle: string;
  entries: CrosswordEntry[];
  layoutSeed: number;
  includeAnswerKey: boolean;
  showLetterCounts: boolean;
  showWordBank: boolean;
  paperSize: PaperSize;
  themeId: ThemeId;
}

export interface CrosswordPreset {
  id: string;
  label: string;
  kicker: string;
  title: string;
  subtitle: string;
  recommendedTheme?: ThemeId;
  entries: CrosswordEntry[];
}
