import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Download,
  Loader2,
  Lock,
  Plus,
  Shuffle,
  Trash2,
} from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { CrosswordCanvas, THEME_OPTIONS } from './components/CrosswordCanvas';
import { CROSSWORD_PRESETS, DEFAULT_PRESET } from './data/presets';
import type {
  CrosswordEntry,
  CrosswordFormState,
  CrosswordPreset,
  HostContext,
  HostTier,
  PaperSize,
  ThemeId,
  ToastNotice,
} from './types/print';
import {
  MAX_CLUE_LENGTH,
  MAX_CROSSWORD_ENTRIES,
  MAX_WORD_LENGTH,
  entriesToBulkText,
  generateCrosswordLayout,
  parseBulkText,
  sanitizeWord,
} from './utils/crosswordEngine';
import {
  DEFAULT_HOST_CONTEXT,
  DEV_PREVIEW_FALLBACK_TIMEOUT_MS,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

const TOOL_SLUG = 'crossword-puzzle-maker';
const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);

const DEFAULT_FORM_STATE: CrosswordFormState = {
  kicker: DEFAULT_PRESET.kicker,
  title: DEFAULT_PRESET.title,
  subtitle: DEFAULT_PRESET.subtitle,
  entries: DEFAULT_PRESET.entries.map((entry) => ({ ...entry })),
  layoutSeed: 0,
  includeAnswerKey: true,
  showLetterCounts: true,
  showWordBank: false,
  paperSize: 'letter',
  themeId: 'holiday-festive',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));

function sanitizeEntries(rawEntries: unknown, fallback: CrosswordEntry[]): CrosswordEntry[] {
  if (!Array.isArray(rawEntries)) {
    return fallback.map((e) => ({ ...e }));
  }

  const cleaned: CrosswordEntry[] = [];
  for (let i = 0; i < rawEntries.length && cleaned.length < MAX_CROSSWORD_ENTRIES; i += 1) {
    const item = rawEntries[i];
    if (!item || typeof item !== 'object') {
      continue;
    }
    const obj = item as Record<string, unknown>;
    const id =
      typeof obj.id === 'string' && obj.id.trim().length > 0
        ? obj.id.slice(0, 40)
        : `entry-${i + 1}`;
    const word =
      typeof obj.word === 'string' ? sanitizeWord(obj.word) : '';
    const clue =
      typeof obj.clue === 'string' ? obj.clue.slice(0, MAX_CLUE_LENGTH) : '';
    cleaned.push({ id, word, clue });
  }

  return cleaned.length >= 2 ? cleaned : fallback.map((e) => ({ ...e }));
}

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: CrosswordFormState
): CrosswordFormState {
  const kicker =
    typeof raw.kicker === 'string' ? raw.kicker.slice(0, 40) : defaults.kicker;
  const title =
    typeof raw.title === 'string' ? raw.title.slice(0, 70) : defaults.title;
  const subtitle =
    typeof raw.subtitle === 'string' ? raw.subtitle.slice(0, 100) : defaults.subtitle;
  const entries = sanitizeEntries(raw.entries, defaults.entries);
  const layoutSeed =
    typeof raw.layoutSeed === 'number' && Number.isInteger(raw.layoutSeed) && raw.layoutSeed >= 0
      ? raw.layoutSeed % 10000
      : defaults.layoutSeed;
  const includeAnswerKey =
    typeof raw.includeAnswerKey === 'boolean'
      ? raw.includeAnswerKey
      : defaults.includeAnswerKey;
  const showLetterCounts =
    typeof raw.showLetterCounts === 'boolean'
      ? raw.showLetterCounts
      : defaults.showLetterCounts;
  const showWordBank =
    typeof raw.showWordBank === 'boolean' ? raw.showWordBank : defaults.showWordBank;
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;
  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    kicker,
    title,
    subtitle,
    entries,
    layoutSeed,
    includeAnswerKey,
    showLetterCounts,
    showWordBank,
    paperSize,
    themeId,
  };
}

function toSafeFilename(rawTitle: string): string {
  const slug = rawTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug || TOOL_SLUG}.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const {
    kicker,
    title,
    subtitle,
    entries,
    layoutSeed,
    includeAnswerKey,
    showLetterCounts,
    showWordBank,
    paperSize,
    themeId,
  } = formState;

  const pageCount = includeAnswerKey ? 2 : 1;

  const [editorMode, setEditorMode] = useState<'list' | 'bulk'>('list');
  const [bulkDraft, setBulkDraft] = useState<string>(() => entriesToBulkText(entries));

  const updateFormField = useCallback(
    <K extends keyof CrosswordFormState>(field: K, value: CrosswordFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const layout = useMemo(
    () => generateCrosswordLayout(entries, layoutSeed),
    [entries, layoutSeed]
  );

  const placedEntryIdSet = useMemo(
    () => new Set(layout.placedWords.map((w) => w.entryId)),
    [layout.placedWords]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  // Keep ref array trimmed cleanly when pageCount changes (null-filtering also guards export)
  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleReset = useCallback(() => {
    const freshEntries = DEFAULT_FORM_STATE.entries.map((e) => ({ ...e }));
    setFormState({
      ...DEFAULT_FORM_STATE,
      entries: freshEntries,
    });
    setBulkDraft(entriesToBulkText(freshEntries));
    setEditorMode('list');
    showToast({
      tone: 'info',
      title: 'Workspace reset',
      detail: 'Restored default Family Holiday crossword, options, and US Letter layout.',
    });
  }, [setFormState, showToast]);

  const handleApplyPreset = useCallback(
    (preset: CrosswordPreset) => {
      const clonedEntries = preset.entries.map((entry) => ({ ...entry }));
      setFormState((prev) => ({
        ...prev,
        kicker: preset.kicker,
        title: preset.title,
        subtitle: preset.subtitle,
        entries: clonedEntries,
        layoutSeed: 0,
      }));
      setBulkDraft(entriesToBulkText(clonedEntries));
      showToast({
        tone: 'info',
        title: `${preset.label} preset loaded`,
        detail: `${clonedEntries.length} sample clues ready to customize or print.`,
      });
    },
    [setFormState, showToast]
  );

  const handleUpdateEntry = useCallback(
    (entryId: string, field: 'word' | 'clue', rawValue: string) => {
      setFormState((prev) => ({
        ...prev,
        entries: prev.entries.map((item) => {
          if (item.id !== entryId) return item;
          if (field === 'word') {
            return { ...item, word: sanitizeWord(rawValue) };
          }
          return { ...item, clue: rawValue.slice(0, MAX_CLUE_LENGTH) };
        }),
      }));
    },
    [setFormState]
  );

  const handleAddEntry = useCallback(() => {
    if (entries.length >= MAX_CROSSWORD_ENTRIES) {
      showToast({
        tone: 'info',
        title: 'Maximum word limit reached',
        detail: `Up to ${MAX_CROSSWORD_ENTRIES} clues keep your printed puzzle legible on one sheet.`,
      });
      return;
    }
    const newEntry: CrosswordEntry = {
      id: `custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      word: '',
      clue: '',
    };
    setFormState((prev) => ({
      ...prev,
      entries: [...prev.entries, newEntry],
    }));
  }, [entries.length, setFormState, showToast]);

  const handleRemoveEntry = useCallback(
    (entryId: string) => {
      if (entries.length <= 2) {
        return;
      }
      setFormState((prev) => ({
        ...prev,
        entries: prev.entries.filter((item) => item.id !== entryId),
      }));
    },
    [entries.length, setFormState]
  );

  const handleSwitchEditorMode = useCallback(
    (nextMode: 'list' | 'bulk') => {
      if (nextMode === editorMode) return;
      if (nextMode === 'bulk') {
        setBulkDraft(entriesToBulkText(entries));
      }
      setEditorMode(nextMode);
    },
    [editorMode, entries]
  );

  const handleApplyBulk = useCallback(() => {
    const parsed = parseBulkText(bulkDraft);
    if (parsed.length < 2) {
      showToast({
        tone: 'error',
        title: 'Add at least 2 valid words',
        detail: 'Format each line as WORD: Clue text using at least two letters per word.',
      });
      return;
    }
    setFormState((prev) => ({
      ...prev,
      entries: parsed,
      layoutSeed: 0,
    }));
    setEditorMode('list');
    showToast({
      tone: 'success',
      title: 'Word list updated',
      detail: `Imported ${parsed.length} clues and rebuilt your crossword grid.`,
    });
  }, [bulkDraft, setFormState, showToast]);

  const handleShuffleLayout = useCallback(() => {
    setFormState((prev) => ({
      ...prev,
      layoutSeed: (prev.layoutSeed + 1) % 10000,
    }));
  }, [setFormState]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(title);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    // Wait two frames so the loading spinner and disabled button paint before synchronous
    // SVG serialization or window.print() runs.
    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        // Native bridges may synchronously invoke __PRINTREADY_EXPORT_COMPLETE__ during exportSvgStream.
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const isUnbridgedDevIframe =
          result.mode === 'iframe' && import.meta.env.DEV && !hasReceivedHostInit();
        const fallbackTimeoutMs = isUnbridgedDevIframe
          ? DEV_PREVIEW_FALLBACK_TIMEOUT_MS
          : EXPORT_FALLBACK_TIMEOUT_MS;

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, fallbackTimeoutMs);
      });
    });
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector (top bar across desktop & mobile) */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const nonEmptyEntriesCount = entries.filter((e) => sanitizeWord(e.word).length >= 2).length;
  const bulkLinePreviewCount = useMemo(
    () => parseBulkText(bulkDraft).length,
    [bulkDraft]
  );

  const controls = (
    <>
      {/* 1. Header & Starter Presets */}
      <section aria-labelledby="section-header" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-header" className="text-xs font-semibold text-slate-900">
            1. Puzzle Header &amp; Presets
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        {/* Starter Occasion Presets */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Quick Presets</span>
          <div className="grid grid-cols-2 gap-1.5">
            {CROSSWORD_PRESETS.map((preset) => {
              const isCurrent = title === preset.title && entries.length === preset.entries.length;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className={`min-h-[34px] px-2.5 py-1.5 rounded-lg border text-xs font-medium text-left truncate transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isCurrent
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="puzzle-kicker" className="text-xs font-medium text-slate-700">
              Top Label (Optional)
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {kicker.length}/40
            </span>
          </div>
          <input
            id="puzzle-kicker"
            type="text"
            value={kicker}
            maxLength={40}
            onChange={(e) => updateFormField('kicker', e.target.value)}
            placeholder="HOLIDAY GREETINGS"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="puzzle-title" className="text-xs font-medium text-slate-700">
              Puzzle Title
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {title.length}/70
            </span>
          </div>
          <input
            id="puzzle-title"
            type="text"
            value={title}
            maxLength={70}
            onChange={(e) => updateFormField('title', e.target.value)}
            placeholder="The Miller Family Holiday"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="puzzle-subtitle" className="text-xs font-medium text-slate-700">
              Subtitle
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {subtitle.length}/100
            </span>
          </div>
          <input
            id="puzzle-subtitle"
            type="text"
            value={subtitle}
            maxLength={100}
            onChange={(e) => updateFormField('subtitle', e.target.value)}
            placeholder="Clues from our cozy, chaotic year"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Words & Clues Editor */}
      <section aria-labelledby="section-clues" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 id="section-clues" className="text-xs font-semibold text-slate-900">
              2. Words &amp; Clues
            </h2>
            <p className="text-[11px] text-slate-500 font-tabular mt-0.5">
              {layout.placedWords.length} of {nonEmptyEntriesCount} placed · {layout.cols}×{layout.rows} grid
            </p>
          </div>

          <div
            role="group"
            aria-label="Clue editor mode"
            className="inline-flex items-center gap-0.5 bg-slate-100 p-0.5 rounded-lg border border-slate-200/80 shrink-0"
          >
            <button
              type="button"
              aria-pressed={editorMode === 'list'}
              onClick={() => handleSwitchEditorMode('list')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                editorMode === 'list'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              List
            </button>
            <button
              type="button"
              aria-pressed={editorMode === 'bulk'}
              onClick={() => handleSwitchEditorMode('bulk')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                editorMode === 'bulk'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bulk Paste
            </button>
          </div>
        </div>

        {/* Layout Shuffle & Add Row Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShuffleLayout}
            className="flex-1 min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs font-semibold hover:bg-slate-50 active:bg-slate-100 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
          >
            <Shuffle className="w-3.5 h-3.5 text-slate-600 shrink-0" aria-hidden="true" />
            <span>Shuffle Layout</span>
          </button>

          {editorMode === 'list' ? (
            <button
              type="button"
              onClick={handleAddEntry}
              disabled={entries.length >= MAX_CROSSWORD_ENTRIES}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Add Word</span>
            </button>
          ) : null}
        </div>

        {/* Unplaced word feedback banner (non-hue-only) */}
        {layout.unplacedEntries.length > 0 ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-[11px] text-amber-950 flex items-start gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-snug">
              <span className="font-semibold">
                {layout.unplacedEntries.length} word{layout.unplacedEntries.length === 1 ? '' : 's'} not placed:
              </span>{' '}
              {layout.unplacedEntries
                .map((u) => sanitizeWord(u.word) || '(empty)')
                .join(', ')}
              . Try clicking Shuffle Layout or checking shared letters.
            </p>
          </div>
        ) : null}

        {editorMode === 'list' ? (
          <div className="space-y-2 max-h-[340px] lg:max-h-[360px] overflow-y-auto pr-1">
            {entries.map((entry, idx) => {
              const clean = sanitizeWord(entry.word);
              const isPlaced = placedEntryIdSet.has(entry.id);
              return (
                <div
                  key={entry.id}
                  className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono font-tabular text-slate-400 w-5 shrink-0">
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      value={entry.word}
                      maxLength={MAX_WORD_LENGTH}
                      aria-label={`Answer word ${idx + 1}`}
                      onChange={(e) => handleUpdateEntry(entry.id, 'word', e.target.value)}
                      placeholder="ANSWER"
                      className="flex-1 min-w-0 min-h-[36px] px-2.5 py-1.5 text-base lg:text-sm font-mono font-semibold uppercase tracking-wide text-slate-900 bg-white border border-slate-300 rounded-lg placeholder:text-slate-400 placeholder:font-normal focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
                    />
                    <span className="text-[11px] font-tabular text-slate-500 whitespace-nowrap shrink-0">
                      {clean.length >= 2 ? (isPlaced ? `${clean.length}L` : 'Unplaced') : 'Min 2L'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveEntry(entry.id)}
                      disabled={entries.length <= 2}
                      aria-label={`Remove word ${idx + 1}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <input
                    type="text"
                    value={entry.clue}
                    maxLength={MAX_CLUE_LENGTH}
                    aria-label={`Clue for word ${idx + 1}`}
                    onChange={(e) => handleUpdateEntry(entry.id, 'clue', e.target.value)}
                    placeholder="Write the clue shown on the printable sheet..."
                    className="w-full min-h-[36px] px-2.5 py-1.5 text-base lg:text-sm text-slate-800 bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 hover:border-slate-300 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
              <span>One entry per line: WORD: Clue text</span>
              <span className="font-mono font-tabular">
                {bulkLinePreviewCount}/{MAX_CROSSWORD_ENTRIES}
              </span>
            </div>
            <textarea
              value={bulkDraft}
              onChange={(e) => setBulkDraft(e.target.value)}
              rows={9}
              aria-label="Bulk words and clues input"
              placeholder={'CAROLS: What Uncle Ray sings loudly\nSNOWMAN: Built with three snowballs'}
              className="w-full px-3 py-2.5 text-base lg:text-sm font-mono text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none leading-relaxed"
            />
            <button
              type="button"
              onClick={handleApplyBulk}
              className="w-full min-h-[38px] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
            >
              Apply Bulk List ({bulkLinePreviewCount} Clues)
            </button>
          </div>
        )}
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Print Options */}
      <section aria-labelledby="section-options" className="space-y-2.5">
        <h2 id="section-options" className="text-xs font-semibold text-slate-900">
          3. Print Options
        </h2>

        <label className="flex items-start gap-3 p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer">
          <input
            type="checkbox"
            checked={includeAnswerKey}
            onChange={(e) => updateFormField('includeAnswerKey', e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer shrink-0"
          />
          <span className="min-w-0">
            <span className="block text-xs font-semibold text-slate-900">
              Include Answer Key (Page 2)
            </span>
            <span className="block text-[11px] text-slate-500 leading-snug mt-0.5">
              Generates a second page with solved grid letters and quick answer list.
            </span>
          </span>
        </label>

        <label className="flex items-start gap-3 p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer">
          <input
            type="checkbox"
            checked={showLetterCounts}
            onChange={(e) => updateFormField('showLetterCounts', e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer shrink-0"
          />
          <span className="min-w-0">
            <span className="block text-xs font-semibold text-slate-900">
              Show Letter Counts
            </span>
            <span className="block text-[11px] text-slate-500 leading-snug mt-0.5">
              Displays word lengths such as (7) at the end of every clue.
            </span>
          </span>
        </label>

        <label className="flex items-start gap-3 p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer">
          <input
            type="checkbox"
            checked={showWordBank}
            onChange={(e) => updateFormField('showWordBank', e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer shrink-0"
          />
          <span className="min-w-0">
            <span className="block text-xs font-semibold text-slate-900">
              Show Word Bank
            </span>
            <span className="block text-[11px] text-slate-500 leading-snug mt-0.5">
              Adds an alphabetical answer box above the clues for kids or casual play.
            </span>
          </span>
        </label>
      </section>

      <div className="border-t border-slate-100" />

      {/* 4. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            4. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Paper Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 24–32 lb (90–120 gsm) matte paper
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Select &ldquo;Actual Size&rdquo; in your PDF viewer so crossword boxes stay comfortably
          sized for pencil or pen handwriting within the 36 pt safe margins.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Easy-Write Paper Stock
          </strong>
          Use uncoated 24–32 lb matte paper (or lightweight 65 lb cardstock for party tables) so
          pencil erasers and gel pens never smudge or bleed through.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Print Page 1 for Guests
          </strong>
          When the Answer Key is enabled, print multiple copies of Page 1 for players and keep a
          single copy of Page 2 aside for the host or teacher.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Crossword Puzzle Maker"
      toolSubtitle="Custom intersecting crosswords & answer key"
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <CrosswordCanvas
          kicker={kicker}
          title={title}
          subtitle={subtitle}
          layout={layout}
          includeAnswerKey={includeAnswerKey}
          showLetterCounts={showLetterCounts}
          showWordBank={showWordBank}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
