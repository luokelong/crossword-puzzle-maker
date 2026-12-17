import React from 'react';
import type {
  CrosswordLayout,
  HostTier,
  PaperConfig,
  PlacedWord,
  ThemeId,
  ThemeOption,
} from '../types/print';
import { cellKey } from '../utils/crosswordEngine';
import {
  BotanicalCornerSprig,
  BotanicalDivider,
  CandyCaneCharacter,
  ElfCharacter,
  GiftBoxAccent,
  GingerbreadCharacter,
  HollyDivider,
  MittenCharacter,
  OrnamentBauble,
  PenguinCharacter,
  PineCornerSpray,
  ReindeerPupCharacter,
  SnowflakeVector,
  SnowmanCharacter,
} from './HolidayVectorArt';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Clean monochrome grid built for everyday low-ink printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#111111]', 'bg-[#64748B]'],
  },
  {
    id: 'holiday-festive',
    name: 'Holiday Festive',
    description: 'Pine corners, candy-cane grid trim, and festive vector characters',
    isPro: true,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#B82025]', 'bg-[#1B5E3A]'],
  },
  {
    id: 'classic-editorial',
    name: 'Classic Editorial',
    description: 'Broadsheet navy & gold serif puzzle styling',
    isPro: true,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1B365D]', 'bg-[#9A7B4F]'],
  },
  {
    id: 'cozy-botanical',
    name: 'Cozy Botanical',
    description: 'Warm ivory paper with sage sprigs and terracotta clue accents',
    isPro: true,
    swatchClasses: ['bg-[#FBF8F2]', 'bg-[#294D35]', 'bg-[#B85D43]'],
  },
];

interface ThemeVectorPalette {
  pageFill: string;
  frameStroke: string | null;
  frameWidth: number;
  frameRadius: number;
  innerFrameStroke: string | null;
  kickerFill: string;
  titleFill: string;
  subtitleFill: string;
  accentColor: string;
  mutedTextFill: string;
  cellFill: string;
  cellStroke: string;
  cellStrokeWidth: number;
  numberStyle: 'plain' | 'circle';
  numberBadgeFill: string;
  numberTextFill: string;
  answerLetterFill: string;
  sectionTitleFill: string;
  sectionRuleStroke: string;
  clueNumFill: string;
  clueTextFill: string;
  wordBankBg: string;
  wordBankStroke: string;
  titleFont: string;
  bodyFont: string;
  metaFont: string;
}

const THEME_PALETTES: Record<ThemeId, ThemeVectorPalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    frameStroke: null,
    frameWidth: 0,
    frameRadius: 0,
    innerFrameStroke: null,
    kickerFill: '#475569',
    titleFill: '#111111',
    subtitleFill: '#4B5563',
    accentColor: '#111111',
    mutedTextFill: '#6B7280',
    cellFill: '#FFFFFF',
    cellStroke: '#111111',
    cellStrokeWidth: 1,
    numberStyle: 'plain',
    numberBadgeFill: 'none',
    numberTextFill: '#111111',
    answerLetterFill: '#111111',
    sectionTitleFill: '#111111',
    sectionRuleStroke: '#111111',
    clueNumFill: '#111111',
    clueTextFill: '#1F2937',
    wordBankBg: '#FFFFFF',
    wordBankStroke: '#CBD5E1',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Courier", monospace',
  },
  'holiday-festive': {
    pageFill: '#FFFFFF',
    frameStroke: '#1B5E3A',
    frameWidth: 0.9,
    frameRadius: 10,
    innerFrameStroke: null,
    kickerFill: '#A61C24',
    titleFill: '#184D2B',
    subtitleFill: '#1E293B',
    accentColor: '#B82025',
    mutedTextFill: '#475569',
    cellFill: '#FFFFFF',
    cellStroke: '#184D2B',
    cellStrokeWidth: 1.05,
    numberStyle: 'circle',
    numberBadgeFill: '#B82025',
    numberTextFill: '#FFFFFF',
    answerLetterFill: '#184D2B',
    sectionTitleFill: '#184D2B',
    sectionRuleStroke: '#184D2B',
    clueNumFill: '#184D2B',
    clueTextFill: '#1E293B',
    wordBankBg: '#FAFDFB',
    wordBankStroke: '#C5DEC9',
    titleFont: '"Times", Georgia, serif',
    bodyFont: '"Times", Georgia, serif',
    metaFont: '"Times", Georgia, serif',
  },
  'classic-editorial': {
    pageFill: '#FFFFFF',
    frameStroke: '#1B365D',
    frameWidth: 1.4,
    frameRadius: 0,
    innerFrameStroke: '#1B365D',
    kickerFill: '#9A7B4F',
    titleFill: '#1B365D',
    subtitleFill: '#475569',
    accentColor: '#9A7B4F',
    mutedTextFill: '#64748B',
    cellFill: '#FFFFFF',
    cellStroke: '#1B365D',
    cellStrokeWidth: 1.05,
    numberStyle: 'plain',
    numberBadgeFill: 'none',
    numberTextFill: '#1B365D',
    answerLetterFill: '#1B365D',
    sectionTitleFill: '#1B365D',
    sectionRuleStroke: '#9A7B4F',
    clueNumFill: '#1B365D',
    clueTextFill: '#1E293B',
    wordBankBg: '#F8FAFC',
    wordBankStroke: '#CBD5E1',
    titleFont: '"Times", Georgia, serif',
    bodyFont: '"Times", Georgia, serif',
    metaFont: '"Times", Georgia, serif',
  },
  'cozy-botanical': {
    pageFill: '#FBF8F2',
    frameStroke: '#5E7E63',
    frameWidth: 0.9,
    frameRadius: 8,
    innerFrameStroke: null,
    kickerFill: '#B85D43',
    titleFill: '#294D35',
    subtitleFill: '#556B5B',
    accentColor: '#B85D43',
    mutedTextFill: '#6B7E6F',
    cellFill: '#FFFFFF',
    cellStroke: '#294D35',
    cellStrokeWidth: 1.0,
    numberStyle: 'circle',
    numberBadgeFill: '#B85D43',
    numberTextFill: '#FFFFFF',
    answerLetterFill: '#294D35',
    sectionTitleFill: '#294D35',
    sectionRuleStroke: '#8EA892',
    clueNumFill: '#B85D43',
    clueTextFill: '#28362C',
    wordBankBg: '#FFFFFF',
    wordBankStroke: '#D2DFD4',
    titleFont: '"Times", Georgia, serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Helvetica", Arial, sans-serif',
  },
};

function wrapLines(text: string, maxWidthPt: number, fontSize: number, isSerif: boolean): string[] {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  if (!cleaned) return [''];
  const avgCharWidth = fontSize * (isSerif ? 0.47 : 0.51);
  const maxChars = Math.max(14, Math.floor(maxWidthPt / avgCharWidth));

  const words = cleaned.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) {
    lines.push(current);
  }
  return lines;
}

function estimateUppercaseWidth(word: string, fontSize: number, letterSpacing: number): number {
  let width = 0;
  for (let i = 0; i < word.length; i += 1) {
    const ch = word[i];
    if (ch === 'W' || ch === 'M') {
      width += fontSize * 0.96;
    } else if (ch === 'I' || ch === 'J' || ch === 'L' || ch === '1') {
      width += fontSize * 0.52;
    } else if (ch === ' ') {
      width += fontSize * 0.34;
    } else {
      width += fontSize * 0.78;
    }
    if (i < word.length - 1) {
      width += letterSpacing;
    }
  }
  return width;
}

function packWordBankLines(
  words: string[],
  maxWidthPt: number,
  fontSize: number,
  letterSpacing: number
): string[] {
  if (words.length === 0) return [];
  const separator = '  ·  ';
  const separatorW = estimateUppercaseWidth(separator, fontSize, letterSpacing) + letterSpacing * 2;

  const lines: string[] = [];
  let currentWords: string[] = [];
  let currentWidth = 0;

  for (const word of words) {
    const wordW = estimateUppercaseWidth(word, fontSize, letterSpacing);
    if (currentWords.length === 0) {
      currentWords = [word];
      currentWidth = wordW;
    } else if (currentWidth + separatorW + wordW <= maxWidthPt) {
      currentWords.push(word);
      currentWidth += separatorW + wordW;
    } else {
      lines.push(currentWords.join(separator));
      currentWords = [word];
      currentWidth = wordW;
    }
  }

  if (currentWords.length > 0) {
    lines.push(currentWords.join(separator));
  }

  return lines;
}

interface WrappedClueItem {
  number: number;
  lines: string[];
}

interface BoxRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function rectsOverlap(a: BoxRect, b: BoxRect, pad = 4): boolean {
  return !(
    a.x + a.w + pad <= b.x ||
    b.x + b.w + pad <= a.x ||
    a.y + a.h + pad <= b.y ||
    b.y + b.h + pad <= a.y
  );
}

interface PlacedArtItem {
  id: string;
  kind:
    | 'snowman'
    | 'reindeer'
    | 'penguin'
    | 'elf-green'
    | 'elf-red'
    | 'candycane'
    | 'gingerbread'
    | 'mitten'
    | 'bauble-red'
    | 'bauble-green'
    | 'snowflake';
  cx: number;
  cy: number;
  scale: number;
}

function computeHolidayArtPlacements(
  layout: CrosswordLayout,
  gridX: number,
  gridY: number,
  cellSize: number,
  stageBounds: BoxRect
): PlacedArtItem[] {
  const occupiedRects: BoxRect[] = [];
  for (const cell of layout.cells.values()) {
    occupiedRects.push({
      x: gridX + cell.col * cellSize,
      y: gridY + cell.row * cellSize,
      w: cellSize,
      h: cellSize,
    });
  }

  const placed: PlacedArtItem[] = [];
  const placedBoxes: BoxRect[] = [];

  const tryPlace = (
    id: string,
    kind: PlacedArtItem['kind'],
    cx: number,
    cy: number,
    w: number,
    h: number,
    scale: number,
    pad = 4
  ): boolean => {
    const box: BoxRect = { x: cx - w / 2, y: cy - h / 2, w, h };
    if (
      box.x < stageBounds.x ||
      box.y < stageBounds.y ||
      box.x + box.w > stageBounds.x + stageBounds.w ||
      box.y + box.h > stageBounds.y + stageBounds.h
    ) {
      return false;
    }
    for (const cellBox of occupiedRects) {
      if (rectsOverlap(box, cellBox, pad)) {
        return false;
      }
    }
    for (const artBox of placedBoxes) {
      if (rectsOverlap(box, artBox, 5)) {
        return false;
      }
    }
    placedBoxes.push(box);
    placed.push({ id, kind, cx, cy, scale });
    return true;
  };

  // Search open pockets around and inside the puzzle bounding stage for hero holiday characters
  const gridW = layout.cols * cellSize;
  const gridH = layout.rows * cellSize;
  const stageLeft = stageBounds.x;
  const stageRight = stageBounds.x + stageBounds.w;
  const stageTop = stageBounds.y;
  const stageBottom = stageBounds.y + stageBounds.h;

  // 1. Snowman — prefer lower-left open pocket (as in reference image)
  const snowmanCandidates: [number, number][] = [
    [stageLeft + 34, stageBottom - 36],
    [gridX + 26, stageBottom - 36],
    [stageLeft + 32, gridY + gridH - 32],
    [stageRight - 34, stageBottom - 36],
  ];
  for (const [cx, cy] of snowmanCandidates) {
    if (tryPlace('snowman', 'snowman', cx, cy, 46, 62, 0.78)) break;
  }

  // 2. Reindeer Pup — next to snowman in lower-left or lower-right pocket
  const reindeerCandidates: [number, number][] = [
    [stageLeft + 92, stageBottom - 36],
    [stageRight - 36, stageBottom - 36],
    [gridX + gridW - 28, stageBottom - 36],
    [stageLeft + 36, stageTop + 42],
  ];
  for (const [cx, cy] of reindeerCandidates) {
    if (tryPlace('reindeer', 'reindeer', cx, cy, 44, 60, 0.78)) break;
  }

  // 3. Winter Penguin — upper-left or top open pocket above grid
  const penguinCandidates: [number, number][] = [
    [gridX + gridW * 0.25, stageTop + 26],
    [stageLeft + 36, stageTop + 34],
    [gridX + gridW * 0.18, gridY + 24],
    [stageRight - 34, stageTop + 34],
  ];
  for (const [cx, cy] of penguinCandidates) {
    if (tryPlace('penguin', 'penguin', cx, cy, 36, 44, 0.72)) break;
  }

  // 4. Cheerful Elf (red hat) — upper-right open pocket
  const elfRedCandidates: [number, number][] = [
    [stageRight - 34, stageTop + 30],
    [gridX + gridW - 22, stageTop + 26],
    [stageRight - 32, gridY + 34],
    [stageLeft + 96, stageTop + 28],
  ];
  for (const [cx, cy] of elfRedCandidates) {
    if (tryPlace('elf-red', 'elf-red', cx, cy, 36, 42, 0.72)) break;
  }

  // 5. Cheerful Elf (green hat) — upper-center-right pocket or left-middle pocket
  const elfGreenCandidates: [number, number][] = [
    [gridX + gridW * 0.62, stageTop + 25],
    [stageRight - 88, stageTop + 26],
    [stageLeft + 30, gridY + gridH * 0.42],
    [stageRight - 30, gridY + gridH * 0.52],
  ];
  for (const [cx, cy] of elfGreenCandidates) {
    if (tryPlace('elf-green', 'elf-green', cx, cy, 34, 40, 0.68)) break;
  }

  // 6. Smaller pocket fillers: Candy Cane, Gingerbread, Mitten — scan open grid cells + side margins
  const smallArtQueue: {
    id: string;
    kind: PlacedArtItem['kind'];
    w: number;
    h: number;
    scale: number;
  }[] = [
    { id: 'candycane', kind: 'candycane', w: 24, h: 34, scale: 0.72 },
    { id: 'gingerbread', kind: 'gingerbread', w: 26, h: 30, scale: 0.72 },
    { id: 'mitten', kind: 'mitten', w: 22, h: 26, scale: 0.74 },
  ];

  // Collect candidate points: interior empty 2x2 pockets first, then side margins
  const pocketPoints: [number, number][] = [];
  for (let r = 0; r < layout.rows - 1; r += 1) {
    for (let c = 0; c < layout.cols - 1; c += 1) {
      if (
        !layout.cells.has(cellKey(r, c)) &&
        !layout.cells.has(cellKey(r, c + 1)) &&
        !layout.cells.has(cellKey(r + 1, c)) &&
        !layout.cells.has(cellKey(r + 1, c + 1))
      ) {
        pocketPoints.push([gridX + (c + 1) * cellSize, gridY + (r + 1) * cellSize]);
      }
    }
  }
  pocketPoints.push(
    [stageLeft + 26, stageTop + 28],
    [stageLeft + 26, stageTop + stageBounds.h * 0.44],
    [stageRight - 26, stageTop + stageBounds.h * 0.44],
    [stageRight - 28, stageTop + stageBounds.h * 0.72],
    [stageLeft + 76, stageTop + 26],
    [stageRight - 76, stageBottom - 26]
  );

  for (const item of smallArtQueue) {
    for (const [cx, cy] of pocketPoints) {
      if (tryPlace(item.id, item.kind, cx, cy, item.w, item.h, item.scale, 3)) {
        break;
      }
    }
  }

  // 7. Sprinkle subtle floating baubles and geometric snowflakes in remaining outer margins
  const accentSpots: {
    id: string;
    kind: 'bauble-red' | 'bauble-green' | 'snowflake';
    cx: number;
    cy: number;
    scale: number;
  }[] = [
    { id: 'b1', kind: 'bauble-red', cx: stageLeft + 18, cy: stageTop + 14, scale: 0.9 },
    { id: 'b2', kind: 'bauble-green', cx: stageLeft + 74, cy: stageTop + 14, scale: 0.85 },
    { id: 'sf1', kind: 'snowflake', cx: stageLeft + stageBounds.w * 0.44, cy: stageTop + 14, scale: 8.5 },
    { id: 'sf2', kind: 'snowflake', cx: stageRight - 18, cy: stageTop + 16, scale: 8 },
    { id: 'sf3', kind: 'snowflake', cx: stageLeft + 16, cy: stageTop + stageBounds.h * 0.34, scale: 7.5 },
    { id: 'b3', kind: 'bauble-green', cx: stageLeft + 16, cy: stageTop + stageBounds.h * 0.62, scale: 0.85 },
    { id: 'sf4', kind: 'snowflake', cx: stageRight - 16, cy: stageTop + stageBounds.h * 0.32, scale: 8.5 },
    { id: 'b4', kind: 'bauble-green', cx: stageRight - 16, cy: stageTop + stageBounds.h * 0.62, scale: 0.85 },
    { id: 'sf5', kind: 'snowflake', cx: stageRight - 22, cy: stageBottom - 22, scale: 8 },
    { id: 'b5', kind: 'bauble-red', cx: stageLeft + stageBounds.w * 0.62, cy: stageBottom - 14, scale: 0.85 },
    { id: 'b6', kind: 'bauble-red', cx: stageRight - 58, cy: stageBottom - 14, scale: 0.85 },
    { id: 'sf6', kind: 'snowflake', cx: stageLeft + stageBounds.w * 0.46, cy: stageBottom - 15, scale: 7.5 },
  ];

  for (const spot of accentSpots) {
    const dim = spot.kind === 'snowflake' ? spot.scale * 2.2 : 16;
    tryPlace(spot.id, spot.kind, spot.cx, spot.cy, dim, dim, spot.scale, 4);
  }

  return placed;
}

function renderHolidayArtItem(item: PlacedArtItem) {
  switch (item.kind) {
    case 'snowman':
      return <SnowmanCharacter key={item.id} cx={item.cx} cy={item.cy} scale={item.scale} />;
    case 'reindeer':
      return <ReindeerPupCharacter key={item.id} cx={item.cx} cy={item.cy} scale={item.scale} />;
    case 'penguin':
      return <PenguinCharacter key={item.id} cx={item.cx} cy={item.cy} scale={item.scale} />;
    case 'elf-green':
      return (
        <ElfCharacter
          key={item.id}
          cx={item.cx}
          cy={item.cy}
          scale={item.scale}
          hatColor="green"
        />
      );
    case 'elf-red':
      return (
        <ElfCharacter
          key={item.id}
          cx={item.cx}
          cy={item.cy}
          scale={item.scale}
          hatColor="red"
        />
      );
    case 'candycane':
      return <CandyCaneCharacter key={item.id} cx={item.cx} cy={item.cy} scale={item.scale} />;
    case 'gingerbread':
      return <GingerbreadCharacter key={item.id} cx={item.cx} cy={item.cy} scale={item.scale} />;
    case 'mitten':
      return <MittenCharacter key={item.id} cx={item.cx} cy={item.cy} scale={item.scale} />;
    case 'bauble-red':
      return <OrnamentBauble key={item.id} cx={item.cx} cy={item.cy} r={6 * item.scale} variant="red" />;
    case 'bauble-green':
      return <OrnamentBauble key={item.id} cx={item.cx} cy={item.cy} r={6 * item.scale} variant="green" />;
    case 'snowflake':
      return <SnowflakeVector key={item.id} cx={item.cx} cy={item.cy} r={item.scale} />;
  }
}

export interface CrosswordCanvasProps {
  kicker: string;
  title: string;
  subtitle: string;
  layout: CrosswordLayout;
  includeAnswerKey: boolean;
  showLetterCounts: boolean;
  showWordBank: boolean;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function CrosswordCanvas({
  kicker,
  title,
  subtitle,
  layout,
  includeAnswerKey,
  showLetterCounts,
  showWordBank,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: CrosswordCanvasProps) {
  const palette = THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  // Strictly obey Conditional Footer Watermark Rule: ONLY free tier + free theme
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const centerX = widthPt / 2;

  const contentPadX =
    themeId === 'holiday-festive' || themeId === 'cozy-botanical' ? 26 : 14;
  const contentX = innerX + contentPadX;
  const contentW = innerW - contentPadX * 2;

  const displayKicker = kicker.trim().toUpperCase().slice(0, 42);
  const displayTitle = title.trim().slice(0, 70) || 'Custom Crossword Puzzle';
  const displaySubtitle = subtitle.trim().slice(0, 100);

  const pageCount = includeAnswerKey ? 2 : 1;
  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  // Responsive title font size so long titles never clip margins
  const titleFontSize =
    displayTitle.length > 40 ? 18 : displayTitle.length > 28 ? 21 : 25;

  // Prepare clue text wrapping for Page 1
  const colGap = 24;
  const colW = (contentW - colGap) / 2;
  const clueNumColW = 16;
  const clueTextW = colW - clueNumColW;
  const isSerifBody = palette.bodyFont.includes('Times');
  const totalClues = layout.acrossClues.length + layout.downClues.length;
  const maxColClues = Math.max(layout.acrossClues.length, layout.downClues.length);

  // Pick readable clue font size that guarantees ample room for both grid and clues
  const clueFontSize = maxColClues > 10 || totalClues > 18 ? 8.3 : maxColClues > 8 ? 8.8 : 9.4;
  const clueLineH = clueFontSize * 1.28;
  const clueItemGap = maxColClues > 9 ? 3.2 : 4.4;

  const formatClueItems = (clues: PlacedWord[]): WrappedClueItem[] =>
    clues.map((item) => {
      const text = showLetterCounts ? `${item.clue} (${item.length})` : item.clue;
      return {
        number: item.number,
        lines: wrapLines(text, clueTextW, clueFontSize, isSerifBody),
      };
    });

  const acrossWrapped = formatClueItems(layout.acrossClues);
  const downWrapped = formatClueItems(layout.downClues);

  const measureColumnHeight = (items: WrappedClueItem[]): number =>
    items.reduce(
      (sum, item, idx) =>
        sum + item.lines.length * clueLineH + (idx < items.length - 1 ? clueItemGap : 0),
      0
    );

  const cluesColumnsH = Math.max(
    measureColumnHeight(acrossWrapped),
    measureColumnHeight(downWrapped),
    24
  );
  const cluesHeaderH = 22;

  // Optional Word Bank layout calculation (exact uppercase bold width packing so text never overflows border)
  const sortedWordBank = showWordBank
    ? [...layout.placedWords].map((w) => w.word).sort((a, b) => a.localeCompare(b))
    : [];
  const wordBankFontSize = sortedWordBank.length > 16 ? 7.4 : 8.0;
  const wordBankLetterSpacing = 0.35;
  const wordBankLineH = wordBankFontSize * 1.48;
  const wordBankLines =
    showWordBank && sortedWordBank.length > 0
      ? packWordBankLines(
          sortedWordBank,
          contentW - 36,
          wordBankFontSize,
          wordBankLetterSpacing
        )
      : [];
  const wordBankBlockH =
    wordBankLines.length > 0 ? 22 + wordBankLines.length * wordBankLineH + 6 : 0;

  // Vertical layout coordinates for Page 1
  const headerTopY = innerY + (themeId === 'holiday-festive' ? 30 : 22);
  const kickerY = displayKicker ? headerTopY : 0;
  const titleY = displayKicker ? headerTopY + 25 : headerTopY + 14;
  const subtitleY = displaySubtitle ? titleY + 18 : titleY;
  const dividerY = subtitleY + 14;
  const headerBottomY = dividerY + 8;

  const footerLineY = innerY + innerH - (themeId === 'holiday-festive' ? 12 : 11);
  const bottomNoteY =
    themeId === 'holiday-festive'
      ? innerY + innerH - 34
      : footerLineY - (themeId === 'cozy-botanical' ? 18 : 16);

  const cluesSectionBottomY = bottomNoteY - 15;
  const cluesSectionTopY = Math.max(
    headerBottomY + 140,
    cluesSectionBottomY - cluesHeaderH - cluesColumnsH
  );
  const wordBankTopY = wordBankBlockH > 0 ? cluesSectionTopY - wordBankBlockH - 10 : cluesSectionTopY;

  // Crossword Grid Stage (Page 1)
  const gridStageTop = headerBottomY + 8;
  const gridStageBottom = wordBankTopY - 10;
  const gridStageH = Math.max(120, gridStageBottom - gridStageTop);
  const gridSideReserve = themeId === 'holiday-festive' ? 84 : 18;
  const gridAvailW = Math.max(160, contentW - gridSideReserve);

  const hasGrid = layout.rows > 0 && layout.cols > 0;
  const cellSizeP1 = hasGrid
    ? Math.min(22, Math.max(11, Math.min(gridAvailW / layout.cols, (gridStageH - 16) / layout.rows)))
    : 18;
  const gridW1 = layout.cols * cellSizeP1;
  const gridH1 = layout.rows * cellSizeP1;
  const gridX1 = centerX - gridW1 / 2 + (themeId === 'holiday-festive' ? 10 : 0);
  const gridY1 = gridStageTop + (gridStageH - gridH1) / 2;

  // Compute collision-free Holiday vector illustrations for Page 1
  const holidayArtP1 =
    themeId === 'holiday-festive' && hasGrid
      ? computeHolidayArtPlacements(layout, gridX1, gridY1, cellSizeP1, {
          x: innerX + 14,
          y: gridStageTop,
          w: innerW - 28,
          h: gridStageH,
        })
      : [];

  // Helper to render the Page Frame & Decorative Borders (shared across Page 1 & Page 2)
  const renderThemeFrame = (isAnswerPage: boolean) => (
    <g>
      {/* Flat full-bleed background */}
      <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

      {/* Outer safe-margin border */}
      {palette.frameStroke ? (
        <rect
          x={innerX}
          y={innerY}
          width={innerW}
          height={innerH}
          rx={palette.frameRadius}
          ry={palette.frameRadius}
          fill="none"
          stroke={palette.frameStroke}
          strokeWidth={palette.frameWidth}
        />
      ) : null}

      {/* Classic Editorial double inset hairline */}
      {palette.innerFrameStroke ? (
        <rect
          x={innerX + 4}
          y={innerY + 4}
          width={innerW - 8}
          height={innerH - 8}
          fill="none"
          stroke={palette.innerFrameStroke}
          strokeWidth={0.55}
        />
      ) : null}

      {/* Holiday Festive pine-and-berry corners + top/bottom border snowflakes */}
      {themeId === 'holiday-festive' ? (
        <g>
          <PineCornerSpray x={innerX + 2} y={innerY + 2} scaleX={1} scaleY={1} />
          <PineCornerSpray x={innerX + innerW - 2} y={innerY + 2} scaleX={-1} scaleY={1} />
          <PineCornerSpray
            x={innerX + 2}
            y={innerY + innerH - 2}
            scaleX={1}
            scaleY={-1}
            armX={82}
            armY={64}
          />
          <PineCornerSpray
            x={innerX + innerW - 2}
            y={innerY + innerH - 2}
            scaleX={-1}
            scaleY={-1}
            armX={82}
            armY={64}
          />

          {/* Top center snowflake trio */}
          <SnowflakeVector cx={centerX - 54} cy={innerY + 11} r={6.5} />
          <SnowflakeVector cx={centerX - 27} cy={innerY + 8} r={4.2} />
          <SnowflakeVector cx={centerX} cy={innerY + 13} r={10} />
          <SnowflakeVector cx={centerX + 27} cy={innerY + 8} r={4.2} />
          <SnowflakeVector cx={centerX + 54} cy={innerY + 11} r={6.5} />

          {/* Bottom center gift + snowflakes */}
          {!isAnswerPage ? (
            <g>
              <SnowflakeVector cx={centerX - 54} cy={innerY + innerH - 13} r={4.6} />
              <SnowflakeVector cx={centerX - 26} cy={innerY + innerH - 13} r={7} />
              <GiftBoxAccent cx={centerX} cy={innerY + innerH - 13} />
              <SnowflakeVector cx={centerX + 26} cy={innerY + innerH - 13} r={7} />
              <SnowflakeVector cx={centerX + 54} cy={innerY + innerH - 13} r={4.6} />
            </g>
          ) : null}
        </g>
      ) : null}

      {/* Cozy Botanical corner sprigs */}
      {themeId === 'cozy-botanical' ? (
        <g>
          <BotanicalCornerSprig x={innerX + 2} y={innerY + 2} scaleX={1} scaleY={1} />
          <BotanicalCornerSprig x={innerX + innerW - 2} y={innerY + 2} scaleX={-1} scaleY={1} />
          <BotanicalCornerSprig x={innerX + 2} y={innerY + innerH - 2} scaleX={1} scaleY={-1} />
          <BotanicalCornerSprig
            x={innerX + innerW - 2}
            y={innerY + innerH - 2}
            scaleX={-1}
            scaleY={-1}
          />
        </g>
      ) : null}
    </g>
  );

  // Helper to render Title (with alternating festive red/green words in Holiday Festive)
  const renderStyledTitle = (text: string, y: number, size: number) => {
    if (themeId === 'holiday-festive') {
      const words = text.split(/\s+/).filter(Boolean);
      return (
        <text
          x={centerX}
          y={y}
          fontFamily={palette.titleFont}
          fontSize={size}
          fontWeight={700}
          fontStyle="italic"
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {words.map((word, idx) => (
            <tspan
              key={`${word}-${idx}`}
              fill={idx % 2 === 0 ? '#A61C24' : '#184D2B'}
            >
              {idx > 0 ? ` ${word}` : word}
            </tspan>
          ))}
        </text>
      );
    }

    return (
      <text
        x={themeId === 'ink-saver' ? contentX : centerX}
        y={y}
        fill={palette.titleFill}
        fontFamily={palette.titleFont}
        fontSize={size}
        fontWeight={700}
        textAnchor={themeId === 'ink-saver' ? 'start' : 'middle'}
        dominantBaseline="alphabetic"
      >
        {text}
      </text>
    );
  };

  // Helper to render the Crossword Grid (blank on Page 1, filled with answers on Page 2)
  const renderCrosswordGrid = (
    originX: number,
    originY: number,
    cellSize: number,
    showAnswers: boolean
  ) => {
    if (!hasGrid) {
      return (
        <text
          x={centerX}
          y={originY + 40}
          fill={palette.mutedTextFill}
          fontFamily={palette.bodyFont}
          fontSize={11}
          textAnchor="middle"
        >
          Add at least two intersecting words to generate your crossword grid.
        </text>
      );
    }

    const cellsArray = Array.from(layout.cells.values());
    const numFontSize =
      palette.numberStyle === 'circle'
        ? Math.max(5.5, cellSize * 0.28)
        : Math.max(6, cellSize * 0.31);
    const letterFontSize = Math.max(8, cellSize * 0.56);

    // For Holiday Festive, compute outer perimeter edges to draw the signature red/white candy-cane stitched border
    const perimeterSegments: { x1: number; y1: number; x2: number; y2: number; key: string }[] = [];
    if (themeId === 'holiday-festive') {
      const offset = 1.65;
      for (const cell of cellsArray) {
        const x = originX + cell.col * cellSize;
        const y = originY + cell.row * cellSize;
        if (!layout.cells.has(cellKey(cell.row - 1, cell.col))) {
          perimeterSegments.push({
            key: `t-${cell.row}-${cell.col}`,
            x1: x - offset,
            y1: y - offset,
            x2: x + cellSize + offset,
            y2: y - offset,
          });
        }
        if (!layout.cells.has(cellKey(cell.row + 1, cell.col))) {
          perimeterSegments.push({
            key: `b-${cell.row}-${cell.col}`,
            x1: x - offset,
            y1: y + cellSize + offset,
            x2: x + cellSize + offset,
            y2: y + cellSize + offset,
          });
        }
        if (!layout.cells.has(cellKey(cell.row, cell.col - 1))) {
          perimeterSegments.push({
            key: `l-${cell.row}-${cell.col}`,
            x1: x - offset,
            y1: y - offset,
            x2: x - offset,
            y2: y + cellSize + offset,
          });
        }
        if (!layout.cells.has(cellKey(cell.row, cell.col + 1))) {
          perimeterSegments.push({
            key: `r-${cell.row}-${cell.col}`,
            x1: x + cellSize + offset,
            y1: y - offset,
            x2: x + cellSize + offset,
            y2: y + cellSize + offset,
          });
        }
      }
    }

    return (
      <g>
        {/* Festive outer candy-cane dashed border behind cell boxes */}
        {themeId === 'holiday-festive' ? (
          <g>
            {perimeterSegments.map((seg) => (
              <line
                key={`${seg.key}-bg`}
                x1={seg.x1}
                y1={seg.y1}
                x2={seg.x2}
                y2={seg.y2}
                stroke="#FFFFFF"
                strokeWidth={2.4}
                strokeLinecap="square"
              />
            ))}
            {perimeterSegments.map((seg) => (
              <line
                key={seg.key}
                x1={seg.x1}
                y1={seg.y1}
                x2={seg.x2}
                y2={seg.y2}
                stroke="#B82025"
                strokeWidth={2.1}
                strokeDasharray="4,3"
                strokeLinecap="butt"
              />
            ))}
          </g>
        ) : null}

        {/* Crossword Cells */}
        {cellsArray.map((cell) => {
          const x = originX + cell.col * cellSize;
          const y = originY + cell.row * cellSize;
          const badgeR = Math.max(3.6, cellSize * 0.21);
          const badgeCx = x + badgeR + 1.5;
          const badgeCy = y + badgeR + 1.5;

          return (
            <g key={`${cell.row}-${cell.col}`}>
              <rect
                x={x}
                y={y}
                width={cellSize}
                height={cellSize}
                fill={showAnswers && themeId === 'ink-saver' ? '#F8FAFC' : palette.cellFill}
                stroke={palette.cellStroke}
                strokeWidth={palette.cellStrokeWidth}
              />

              {/* Clue Number */}
              {cell.number !== undefined ? (
                palette.numberStyle === 'circle' ? (
                  <g>
                    <circle
                      cx={badgeCx}
                      cy={badgeCy}
                      r={badgeR}
                      fill={palette.numberBadgeFill}
                    />
                    <text
                      x={badgeCx}
                      y={badgeCy + 0.4}
                      fill={palette.numberTextFill}
                      fontFamily='"Helvetica", Arial, sans-serif'
                      fontSize={numFontSize}
                      fontWeight={700}
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      {cell.number}
                    </text>
                  </g>
                ) : (
                  <text
                    x={x + 2.2}
                    y={y + numFontSize + 1.2}
                    fill={palette.numberTextFill}
                    fontFamily='"Helvetica", Arial, sans-serif'
                    fontSize={numFontSize}
                    fontWeight={700}
                    textAnchor="start"
                    dominantBaseline="alphabetic"
                  >
                    {cell.number}
                  </text>
                )
              ) : null}

              {/* Solution Letter (Answer Key Page) */}
              {showAnswers ? (
                <text
                  x={x + cellSize / 2 + (cell.number !== undefined ? cellSize * 0.06 : 0)}
                  y={y + cellSize * 0.57 + (cell.number !== undefined ? cellSize * 0.06 : 0)}
                  fill={palette.answerLetterFill}
                  fontFamily='"Helvetica", Arial, sans-serif'
                  fontSize={letterFontSize}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {cell.letter}
                </text>
              ) : null}
            </g>
          );
        })}
      </g>
    );
  };

  // Helper to render Footer (Left metadata + Conditional Centered Watermark + Right page label)
  // Inset horizontally on Cozy Botanical so text sits cleanly between corner leaves,
  // and keep Holiday Festive bottom corners completely free of text so pine sprays never collide.
  const footerLeftX = themeId === 'cozy-botanical' ? innerX + 74 : contentX;
  const footerRightX =
    themeId === 'cozy-botanical' ? innerX + innerW - 74 : contentX + contentW;

  const renderFooter = (pageNumber: number) => {
    if (themeId === 'holiday-festive') {
      if (pageNumber === 2) {
        return (
          <text
            x={centerX}
            y={footerLineY}
            fill={palette.mutedTextFill}
            fontFamily={palette.metaFont}
            fontSize={8}
            fontWeight={400}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {`Answer Key  ·  Page ${pageNumber} of ${pageCount}`}
          </text>
        );
      }
      return null;
    }

    return (
      <g>
        <text
          x={footerLeftX}
          y={footerLineY}
          fill={palette.mutedTextFill}
          fontFamily={palette.metaFont}
          fontSize={7.8}
          textAnchor="start"
          dominantBaseline="alphabetic"
        >
          {`${paper.shortLabel} (${layout.placedWords.length} clues)`}
        </text>

        {showFreeWatermark ? (
          <text
            x={centerX}
            y={footerLineY}
            fill="#94A3B8"
            fontFamily={palette.bodyFont}
            fontSize={8}
            fontWeight={400}
            letterSpacing={0.4}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            PrintReadyTool.com
          </text>
        ) : null}

        <text
          x={footerRightX}
          y={footerLineY}
          fill={palette.mutedTextFill}
          fontFamily={palette.metaFont}
          fontSize={7.8}
          fontWeight={700}
          textAnchor="end"
          dominantBaseline="alphabetic"
        >
          {`Page ${pageNumber} of ${pageCount}`}
        </text>
      </g>
    );
  };

  // Page 2 (Answer Key) layout math
  const p2HeaderBottom = innerY + (themeId === 'holiday-festive' ? 96 : 86);
  const p2RefRowCount = Math.max(layout.acrossClues.length, layout.downClues.length);
  const p2RefLineH = p2RefRowCount > 11 ? 10.5 : 12;
  const p2RefSectionH = 24 + Math.max(1, p2RefRowCount) * p2RefLineH;
  const p2RefTopY = Math.max(p2HeaderBottom + 200, bottomNoteY - p2RefSectionH - 6);
  const p2GridStageTop = p2HeaderBottom + 10;
  const p2GridStageH = Math.max(150, p2RefTopY - p2GridStageTop - 16);
  const p2CellSize = hasGrid
    ? Math.min(24, Math.max(12, Math.min((contentW - 24) / layout.cols, p2GridStageH / layout.rows)))
    : 18;
  const p2GridW = layout.cols * p2CellSize;
  const p2GridH = layout.rows * p2CellSize;
  const p2GridX = centerX - p2GridW / 2;
  const p2GridY = p2GridStageTop + (p2GridStageH - p2GridH) / 2;

  const bottomHintText =
    showLetterCounts && includeAnswerKey
      ? 'Numbers in parentheses are letter counts. The answer key is on page 2.'
      : showLetterCounts
        ? 'Numbers in parentheses indicate the letter count for each answer.'
        : includeAnswerKey
          ? 'The complete answer key is on page 2.'
          : '';

  return (
    <>
      {/* PAGE 1 — PRINTABLE CROSSWORD PUZZLE SHEET */}
      <div
        key={`${paper.id}-page-1`}
        className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
      >
        <svg
          ref={(el) => onRegisterSvg(0, el)}
          xmlns="http://www.w3.org/2000/svg"
          width={widthPt}
          height={heightPt}
          viewBox={`0 0 ${widthPt} ${heightPt}`}
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-auto block"
          role="img"
          aria-label={`${displayTitle} - Crossword Puzzle Page 1 of ${pageCount}`}
        >
          {renderThemeFrame(false)}

          {/* Header Block */}
          <g>
            {displayKicker ? (
              <text
                x={themeId === 'ink-saver' ? contentX : centerX}
                y={kickerY}
                fill={palette.kickerFill}
                fontFamily={palette.titleFont}
                fontSize={8.5}
                fontWeight={700}
                letterSpacing={2.2}
                textAnchor={themeId === 'ink-saver' ? 'start' : 'middle'}
                dominantBaseline="alphabetic"
              >
                {displayKicker}
              </text>
            ) : null}

            {renderStyledTitle(displayTitle, titleY, titleFontSize)}

            {displaySubtitle ? (
              <text
                x={themeId === 'ink-saver' ? contentX : centerX}
                y={subtitleY}
                fill={palette.subtitleFill}
                fontFamily={palette.bodyFont}
                fontSize={10.5}
                fontStyle={themeId === 'ink-saver' ? 'normal' : 'italic'}
                textAnchor={themeId === 'ink-saver' ? 'start' : 'middle'}
                dominantBaseline="alphabetic"
              >
                {displaySubtitle}
              </text>
            ) : null}

            {/* Theme-specific subtle header divider */}
            {themeId === 'holiday-festive' ? (
              <HollyDivider cx={centerX} cy={dividerY} halfWidth={86} />
            ) : themeId === 'cozy-botanical' ? (
              <BotanicalDivider cx={centerX} cy={dividerY} halfWidth={80} />
            ) : themeId === 'classic-editorial' ? (
              <g>
                <line
                  x1={contentX}
                  y1={dividerY - 1.5}
                  x2={contentX + contentW}
                  y2={dividerY - 1.5}
                  stroke="#1B365D"
                  strokeWidth={1.1}
                />
                <line
                  x1={contentX}
                  y1={dividerY + 1.5}
                  x2={contentX + contentW}
                  y2={dividerY + 1.5}
                  stroke="#9A7B4F"
                  strokeWidth={0.6}
                />
              </g>
            ) : (
              <line
                x1={contentX}
                y1={dividerY}
                x2={contentX + contentW}
                y2={dividerY}
                stroke="#111111"
                strokeWidth={0.9}
              />
            )}
          </g>

          {/* Holiday Festive Pure-Vector Illustrations (Collision-Free) */}
          {holidayArtP1.length > 0 ? (
            <g>{holidayArtP1.map((item) => renderHolidayArtItem(item))}</g>
          ) : null}

          {/* Crossword Puzzle Grid */}
          {renderCrosswordGrid(gridX1, gridY1, cellSizeP1, false)}

          {/* Optional Word Bank */}
          {wordBankLines.length > 0 ? (
            <g>
              <rect
                x={contentX}
                y={wordBankTopY}
                width={contentW}
                height={wordBankBlockH}
                rx={themeId === 'ink-saver' ? 0 : 4}
                fill={palette.wordBankBg}
                stroke={palette.wordBankStroke}
                strokeWidth={0.75}
              />
              <text
                x={centerX}
                y={wordBankTopY + 13}
                fill={palette.sectionTitleFill}
                fontFamily={palette.titleFont}
                fontSize={7.6}
                fontWeight={700}
                letterSpacing={1.4}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                WORD BANK
              </text>
              {wordBankLines.map((line, lineIdx) => (
                <text
                  key={`wb-${lineIdx}`}
                  x={centerX}
                  y={wordBankTopY + 25.5 + lineIdx * wordBankLineH}
                  fill={palette.clueTextFill}
                  fontFamily='"Helvetica", Arial, sans-serif'
                  fontSize={wordBankFontSize}
                  fontWeight={600}
                  letterSpacing={wordBankLetterSpacing}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {line}
                </text>
              ))}
            </g>
          ) : null}

          {/* Two-Column Across & Down Clues */}
          <g>
            {/* Across Column */}
            <g>
              <text
                x={contentX}
                y={cluesSectionTopY + 12}
                fill={palette.sectionTitleFill}
                fontFamily={palette.titleFont}
                fontSize={12.5}
                fontWeight={700}
                fontStyle={themeId === 'holiday-festive' ? 'italic' : 'normal'}
                dominantBaseline="alphabetic"
              >
                Across
              </text>
              <line
                x1={contentX + (palette.titleFont.includes('Helvetica') ? 52 : 48)}
                y1={cluesSectionTopY + 8.5}
                x2={contentX + colW}
                y2={cluesSectionTopY + 8.5}
                stroke={palette.sectionRuleStroke}
                strokeWidth={0.75}
              />

              {(() => {
                let cursorY = cluesSectionTopY + cluesHeaderH + clueFontSize;
                return acrossWrapped.map((item) => {
                  const startY = cursorY;
                  cursorY += item.lines.length * clueLineH + clueItemGap;
                  return (
                    <g key={`ac-${item.number}`}>
                      <text
                        x={contentX + clueNumColW - 4}
                        y={startY}
                        fill={palette.clueNumFill}
                        fontFamily={palette.bodyFont}
                        fontSize={clueFontSize}
                        fontWeight={700}
                        textAnchor="end"
                        dominantBaseline="alphabetic"
                      >
                        {item.number}
                      </text>
                      {item.lines.map((line, lIdx) => (
                        <text
                          key={`ac-${item.number}-${lIdx}`}
                          x={contentX + clueNumColW}
                          y={startY + lIdx * clueLineH}
                          fill={palette.clueTextFill}
                          fontFamily={palette.bodyFont}
                          fontSize={clueFontSize}
                          fontWeight={400}
                          dominantBaseline="alphabetic"
                        >
                          {line}
                        </text>
                      ))}
                    </g>
                  );
                });
              })()}
            </g>

            {/* Down Column */}
            <g>
              <text
                x={contentX + colW + colGap}
                y={cluesSectionTopY + 12}
                fill={palette.sectionTitleFill}
                fontFamily={palette.titleFont}
                fontSize={12.5}
                fontWeight={700}
                fontStyle={themeId === 'holiday-festive' ? 'italic' : 'normal'}
                dominantBaseline="alphabetic"
              >
                Down
              </text>
              <line
                x1={contentX + colW + colGap + (palette.titleFont.includes('Helvetica') ? 44 : 40)}
                y1={cluesSectionTopY + 8.5}
                x2={contentX + contentW}
                y2={cluesSectionTopY + 8.5}
                stroke={palette.sectionRuleStroke}
                strokeWidth={0.75}
              />

              {(() => {
                let cursorY = cluesSectionTopY + cluesHeaderH + clueFontSize;
                const col2X = contentX + colW + colGap;
                return downWrapped.map((item) => {
                  const startY = cursorY;
                  cursorY += item.lines.length * clueLineH + clueItemGap;
                  return (
                    <g key={`dn-${item.number}`}>
                      <text
                        x={col2X + clueNumColW - 4}
                        y={startY}
                        fill={palette.clueNumFill}
                        fontFamily={palette.bodyFont}
                        fontSize={clueFontSize}
                        fontWeight={700}
                        textAnchor="end"
                        dominantBaseline="alphabetic"
                      >
                        {item.number}
                      </text>
                      {item.lines.map((line, lIdx) => (
                        <text
                          key={`dn-${item.number}-${lIdx}`}
                          x={col2X + clueNumColW}
                          y={startY + lIdx * clueLineH}
                          fill={palette.clueTextFill}
                          fontFamily={palette.bodyFont}
                          fontSize={clueFontSize}
                          fontWeight={400}
                          dominantBaseline="alphabetic"
                        >
                          {line}
                        </text>
                      ))}
                    </g>
                  );
                });
              })()}
            </g>
          </g>

          {/* Bottom Helper Note */}
          {bottomHintText ? (
            <text
              x={centerX}
              y={bottomNoteY}
              fill={palette.mutedTextFill}
              fontFamily={palette.bodyFont}
              fontSize={8.2}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {bottomHintText}
            </text>
          ) : null}

          {renderFooter(1)}
        </svg>
      </div>

      {/* PAGE 2 — MATCHING ANSWER KEY (Optional, Enabled by Default) */}
      {includeAnswerKey ? (
        <div
          key={`${paper.id}-page-2`}
          className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
        >
          <svg
            ref={(el) => onRegisterSvg(1, el)}
            xmlns="http://www.w3.org/2000/svg"
            width={widthPt}
            height={heightPt}
            viewBox={`0 0 ${widthPt} ${heightPt}`}
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto block"
            role="img"
            aria-label={`${displayTitle} - Answer Key Page 2 of ${pageCount}`}
          >
            {renderThemeFrame(true)}

            {/* Answer Key Header */}
            <g>
              <text
                x={themeId === 'ink-saver' ? contentX : centerX}
                y={innerY + (themeId === 'holiday-festive' ? 34 : 26)}
                fill={palette.kickerFill}
                fontFamily={palette.titleFont}
                fontSize={9}
                fontWeight={700}
                letterSpacing={2.4}
                textAnchor={themeId === 'ink-saver' ? 'start' : 'middle'}
                dominantBaseline="alphabetic"
              >
                ANSWER KEY
              </text>

              {renderStyledTitle(
                displayTitle,
                innerY + (themeId === 'holiday-festive' ? 58 : 50),
                Math.min(titleFontSize, 21)
              )}

              {themeId === 'holiday-festive' ? (
                <HollyDivider cx={centerX} cy={innerY + 74} halfWidth={72} />
              ) : themeId === 'cozy-botanical' ? (
                <BotanicalDivider cx={centerX} cy={innerY + 68} halfWidth={70} />
              ) : (
                <line
                  x1={contentX}
                  y1={innerY + 66}
                  x2={contentX + contentW}
                  y2={innerY + 66}
                  stroke={palette.sectionRuleStroke}
                  strokeWidth={0.9}
                />
              )}
            </g>

            {/* Solved Crossword Grid */}
            {renderCrosswordGrid(p2GridX, p2GridY, p2CellSize, true)}

            {/* Compact Two-Column Answer Reference List */}
            <g>
              {/* Across Answers */}
              <text
                x={contentX}
                y={p2RefTopY + 12}
                fill={palette.sectionTitleFill}
                fontFamily={palette.titleFont}
                fontSize={11.5}
                fontWeight={700}
                fontStyle={themeId === 'holiday-festive' ? 'italic' : 'normal'}
                dominantBaseline="alphabetic"
              >
                Across Answers
              </text>
              <line
                x1={contentX + (palette.titleFont.includes('Helvetica') ? 102 : 90)}
                y1={p2RefTopY + 8.5}
                x2={contentX + colW}
                y2={p2RefTopY + 8.5}
                stroke={palette.sectionRuleStroke}
                strokeWidth={0.7}
              />

              {layout.acrossClues.map((item, idx) => (
                <g key={`ans-ac-${item.number}`}>
                  <text
                    x={contentX + 14}
                    y={p2RefTopY + 26 + idx * p2RefLineH}
                    fill={palette.clueNumFill}
                    fontFamily={palette.bodyFont}
                    fontSize={8.8}
                    fontWeight={700}
                    textAnchor="end"
                    dominantBaseline="alphabetic"
                  >
                    {item.number}
                  </text>
                  <text
                    x={contentX + 20}
                    y={p2RefTopY + 26 + idx * p2RefLineH}
                    fill={palette.clueTextFill}
                    fontFamily='"Helvetica", Arial, sans-serif'
                    fontSize={8.5}
                    fontWeight={700}
                    letterSpacing={0.5}
                    dominantBaseline="alphabetic"
                  >
                    {item.word}
                  </text>
                </g>
              ))}

              {/* Down Answers */}
              <text
                x={contentX + colW + colGap}
                y={p2RefTopY + 12}
                fill={palette.sectionTitleFill}
                fontFamily={palette.titleFont}
                fontSize={11.5}
                fontWeight={700}
                fontStyle={themeId === 'holiday-festive' ? 'italic' : 'normal'}
                dominantBaseline="alphabetic"
              >
                Down Answers
              </text>
              <line
                x1={contentX + colW + colGap + (palette.titleFont.includes('Helvetica') ? 96 : 84)}
                y1={p2RefTopY + 8.5}
                x2={contentX + contentW}
                y2={p2RefTopY + 8.5}
                stroke={palette.sectionRuleStroke}
                strokeWidth={0.7}
              />

              {layout.downClues.map((item, idx) => (
                <g key={`ans-dn-${item.number}`}>
                  <text
                    x={contentX + colW + colGap + 14}
                    y={p2RefTopY + 26 + idx * p2RefLineH}
                    fill={palette.clueNumFill}
                    fontFamily={palette.bodyFont}
                    fontSize={8.8}
                    fontWeight={700}
                    textAnchor="end"
                    dominantBaseline="alphabetic"
                  >
                    {item.number}
                  </text>
                  <text
                    x={contentX + colW + colGap + 20}
                    y={p2RefTopY + 26 + idx * p2RefLineH}
                    fill={palette.clueTextFill}
                    fontFamily='"Helvetica", Arial, sans-serif'
                    fontSize={8.5}
                    fontWeight={700}
                    letterSpacing={0.5}
                    dominantBaseline="alphabetic"
                  >
                    {item.word}
                  </text>
                </g>
              ))}
            </g>

            {renderFooter(2)}
          </svg>
        </div>
      ) : null}
    </>
  );
}
