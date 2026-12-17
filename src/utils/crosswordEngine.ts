import type {
  CrosswordCell,
  CrosswordDirection,
  CrosswordEntry,
  CrosswordLayout,
  PlacedWord,
} from '../types/print';

export const MAX_CROSSWORD_ENTRIES = 24;
export const MAX_WORD_LENGTH = 20;
export const MAX_CLUE_LENGTH = 110;

export function sanitizeWord(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, MAX_WORD_LENGTH);
}

export function cellKey(row: number, col: number): string {
  return `${row},${col}`;
}

interface CandidatePlacement {
  entry: CrosswordEntry;
  word: string;
  direction: CrosswordDirection;
  row: number;
  col: number;
  intersections: number;
  score: number;
}

interface WorkingPlacement {
  entry: CrosswordEntry;
  word: string;
  direction: CrosswordDirection;
  row: number;
  col: number;
}

interface Bounds {
  minRow: number;
  maxRow: number;
  minCol: number;
  maxCol: number;
}

function seededRandom(seed: number): () => number {
  let state = (seed + 1) * 2654435761;
  return () => {
    state = (state ^ (state >>> 15)) * 2246822519;
    state = (state ^ (state >>> 13)) * 3266489917;
    state = state ^ (state >>> 16);
    return ((state >>> 0) % 100000) / 100000;
  };
}

function checkPlacement(
  grid: Map<string, string>,
  word: string,
  row: number,
  col: number,
  direction: CrosswordDirection,
  bounds: Bounds
): { valid: boolean; intersections: number; score: number } {
  const dr = direction === 'down' ? 1 : 0;
  const dc = direction === 'across' ? 1 : 0;

  // Cell immediately before start and immediately after end must be empty
  const beforeKey = cellKey(row - dr, col - dc);
  const afterKey = cellKey(row + dr * word.length, col + dc * word.length);
  if (grid.has(beforeKey) || grid.has(afterKey)) {
    return { valid: false, intersections: 0, score: -Infinity };
  }

  let intersections = 0;

  for (let i = 0; i < word.length; i += 1) {
    const r = row + dr * i;
    const c = col + dc * i;
    const existing = grid.get(cellKey(r, c));

    if (existing !== undefined) {
      if (existing !== word[i]) {
        return { valid: false, intersections: 0, score: -Infinity };
      }
      intersections += 1;
    } else {
      // Side neighbors perpendicular to word direction must be empty to prevent illegal parallel touching
      if (direction === 'across') {
        if (grid.has(cellKey(r - 1, c)) || grid.has(cellKey(r + 1, c))) {
          return { valid: false, intersections: 0, score: -Infinity };
        }
      } else {
        if (grid.has(cellKey(r, c - 1)) || grid.has(cellKey(r, c + 1))) {
          return { valid: false, intersections: 0, score: -Infinity };
        }
      }
    }
  }

  if (intersections === 0) {
    return { valid: false, intersections: 0, score: -Infinity };
  }

  const endRow = row + dr * (word.length - 1);
  const endCol = col + dc * (word.length - 1);
  const newMinRow = Math.min(bounds.minRow, row);
  const newMaxRow = Math.max(bounds.maxRow, endRow);
  const newMinCol = Math.min(bounds.minCol, col);
  const newMaxCol = Math.max(bounds.maxCol, endCol);

  const newH = newMaxRow - newMinRow + 1;
  const newW = newMaxCol - newMinCol + 1;
  const area = newW * newH;
  // Slightly prefer slightly wider-than-tall grids (around 1.15–1.35 aspect ratio) so they sit gracefully on Portrait Letter/A4 sheets
  const targetRatio = 1.2;
  const ratioPenalty = Math.abs(newW / Math.max(1, newH) - targetRatio) * 18;
  const score = intersections * 45 - area * 0.65 - ratioPenalty;

  return { valid: true, intersections, score };
}

function runSingleTrial(
  items: { entry: CrosswordEntry; word: string }[],
  firstDirection: CrosswordDirection,
  rand: () => number
): {
  placements: WorkingPlacement[];
  unplaced: CrosswordEntry[];
  grid: Map<string, string>;
  bounds: Bounds;
  qualityScore: number;
} {
  const grid = new Map<string, string>();
  const placements: WorkingPlacement[] = [];
  const remaining = [...items];

  if (remaining.length === 0) {
    return {
      placements: [],
      unplaced: [],
      grid,
      bounds: { minRow: 0, maxRow: 0, minCol: 0, maxCol: 0 },
      qualityScore: 0,
    };
  }

  const first = remaining.shift()!;
  const dr0 = firstDirection === 'down' ? 1 : 0;
  const dc0 = firstDirection === 'across' ? 1 : 0;
  for (let i = 0; i < first.word.length; i += 1) {
    grid.set(cellKey(dr0 * i, dc0 * i), first.word[i]);
  }
  placements.push({
    entry: first.entry,
    word: first.word,
    direction: firstDirection,
    row: 0,
    col: 0,
  });

  const bounds: Bounds = {
    minRow: 0,
    maxRow: dr0 * (first.word.length - 1),
    minCol: 0,
    maxCol: dc0 * (first.word.length - 1),
  };

  let totalIntersections = 0;
  let progress = true;
  const unplacedPool = [...remaining];

  // Iterative multi-pass placement: keep scanning unplaced words until no more can cross
  while (progress && unplacedPool.length > 0) {
    progress = false;

    for (let idx = 0; idx < unplacedPool.length; idx += 1) {
      const item = unplacedPool[idx];
      let bestCandidate: CandidatePlacement | null = null;

      // Scan every currently occupied cell for matching letters
      for (const [k, cellLetter] of grid.entries()) {
        const comma = k.indexOf(',');
        const cellR = Number(k.slice(0, comma));
        const cellC = Number(k.slice(comma + 1));

        for (let charIndex = 0; charIndex < item.word.length; charIndex += 1) {
          if (item.word[charIndex] !== cellLetter) {
            continue;
          }

          const directions: CrosswordDirection[] = ['across', 'down'];
          for (const dir of directions) {
            const startR = dir === 'down' ? cellR - charIndex : cellR;
            const startC = dir === 'across' ? cellC - charIndex : cellC;

            const result = checkPlacement(grid, item.word, startR, startC, dir, bounds);
            if (!result.valid) {
              continue;
            }
            const jitter = (rand() - 0.5) * 4;
            const candidateScore = result.score + jitter;

            if (!bestCandidate || candidateScore > bestCandidate.score) {
              bestCandidate = {
                entry: item.entry,
                word: item.word,
                direction: dir,
                row: startR,
                col: startC,
                intersections: result.intersections,
                score: candidateScore,
              };
            }
          }
        }
      }

      if (bestCandidate) {
        const dr = bestCandidate.direction === 'down' ? 1 : 0;
        const dc = bestCandidate.direction === 'across' ? 1 : 0;
        for (let i = 0; i < bestCandidate.word.length; i += 1) {
          const r = bestCandidate.row + dr * i;
          const c = bestCandidate.col + dc * i;
          grid.set(cellKey(r, c), bestCandidate.word[i]);
          if (r < bounds.minRow) bounds.minRow = r;
          if (r > bounds.maxRow) bounds.maxRow = r;
          if (c < bounds.minCol) bounds.minCol = c;
          if (c > bounds.maxCol) bounds.maxCol = c;
        }
        placements.push({
          entry: bestCandidate.entry,
          word: bestCandidate.word,
          direction: bestCandidate.direction,
          row: bestCandidate.row,
          col: bestCandidate.col,
        });
        totalIntersections += bestCandidate.intersections;
        unplacedPool.splice(idx, 1);
        idx -= 1;
        progress = true;
      }
    }
  }

  const width = bounds.maxCol - bounds.minCol + 1;
  const height = bounds.maxRow - bounds.minRow + 1;
  const area = width * height;
  const aspectPenalty = Math.abs(width / Math.max(1, height) - 1.18) * 28;
  const acrossCount = placements.filter((p) => p.direction === 'across').length;
  const downCount = placements.length - acrossCount;
  const balancePenalty = Math.abs(acrossCount - downCount) * 6;

  // Strongly prioritize placing the maximum number of words, then high intersections and compact balance
  const qualityScore =
    placements.length * 1000 +
    totalIntersections * 36 -
    area * 0.9 -
    aspectPenalty -
    balancePenalty;

  return {
    placements,
    unplaced: unplacedPool.map((u) => u.entry),
    grid,
    bounds,
    qualityScore,
  };
}

export function generateCrosswordLayout(
  entries: CrosswordEntry[],
  seed = 0
): CrosswordLayout {
  const validItems: { entry: CrosswordEntry; word: string }[] = [];
  const invalidOrEmpty: CrosswordEntry[] = [];
  const seenWords = new Set<string>();

  for (const entry of entries) {
    const clean = sanitizeWord(entry.word);
    if (clean.length < 2 || seenWords.has(clean)) {
      if (entry.word.trim().length > 0 || entry.clue.trim().length > 0) {
        invalidOrEmpty.push(entry);
      }
      continue;
    }
    seenWords.add(clean);
    validItems.push({ entry, word: clean });
  }

  if (validItems.length === 0) {
    return {
      rows: 0,
      cols: 0,
      cells: new Map(),
      placedWords: [],
      acrossClues: [],
      downClues: [],
      unplacedEntries: invalidOrEmpty,
    };
  }

  // Sort longest words first as base ordering
  const sortedBase = [...validItems].sort((a, b) => b.word.length - a.word.length);

  // Run multiple seeded trials with different anchor words and directions, keeping the cleanest compact layout
  const trialCount = 14;
  let bestTrial: ReturnType<typeof runSingleTrial> | null = null;

  for (let t = 0; t < trialCount; t += 1) {
    const rand = seededRandom(seed * 97 + t * 31 + 7);
    const ordered = [...sortedBase];

    if (t > 0 || seed > 0) {
      // Pick an anchor from the top half of longest words so layout varies noticeably when user clicks Shuffle
      const topPoolSize = Math.min(ordered.length, Math.max(2, Math.ceil(ordered.length * 0.55)));
      const anchorIndex = (seed + t) % topPoolSize;
      const [anchor] = ordered.splice(anchorIndex, 1);

      // Mildly shuffle remaining order while still slightly favoring longer words
      ordered.sort((a, b) => {
        const lenDiff = b.word.length - a.word.length;
        const noise = (rand() - 0.5) * (seed === 0 && t < 3 ? 2.5 : 5.5);
        return lenDiff + noise;
      });
      ordered.unshift(anchor);
    }

    const firstDir: CrosswordDirection = (seed + t) % 2 === 0 ? 'across' : 'down';
    const trial = runSingleTrial(ordered, firstDir, rand);

    if (!bestTrial || trial.qualityScore > bestTrial.qualityScore) {
      bestTrial = trial;
    }
  }

  if (!bestTrial) {
    return {
      rows: 0,
      cols: 0,
      cells: new Map(),
      placedWords: [],
      acrossClues: [],
      downClues: [],
      unplacedEntries: entries,
    };
  }

  // Normalize coordinates so top-left of grid is (0, 0)
  const offsetRow = -bestTrial.bounds.minRow;
  const offsetCol = -bestTrial.bounds.minCol;
  const rows = bestTrial.bounds.maxRow - bestTrial.bounds.minRow + 1;
  const cols = bestTrial.bounds.maxCol - bestTrial.bounds.minCol + 1;

  const cells = new Map<string, CrosswordCell>();
  for (const [k, letter] of bestTrial.grid.entries()) {
    const comma = k.indexOf(',');
    const r = Number(k.slice(0, comma)) + offsetRow;
    const c = Number(k.slice(comma + 1)) + offsetCol;
    cells.set(cellKey(r, c), { row: r, col: c, letter });
  }

  // Shift placements to normalized coordinates
  const shiftedPlacements = bestTrial.placements.map((p) => ({
    ...p,
    row: p.row + offsetRow,
    col: p.col + offsetCol,
  }));

  // Assign standard crossword numbering (top-to-bottom, left-to-right; shared numbers for same start cell)
  const startKeyMap = new Map<string, WorkingPlacement[]>();
  for (const p of shiftedPlacements) {
    const key = cellKey(p.row, p.col);
    const list = startKeyMap.get(key) ?? [];
    list.push(p);
    startKeyMap.set(key, list);
  }

  const sortedStartKeys = Array.from(startKeyMap.keys()).sort((a, b) => {
    const [rA, cA] = a.split(',').map(Number);
    const [rB, cB] = b.split(',').map(Number);
    return rA !== rB ? rA - rB : cA - cB;
  });

  const placedWords: PlacedWord[] = [];
  let clueNumber = 1;

  for (const key of sortedStartKeys) {
    const list = startKeyMap.get(key)!;
    const cell = cells.get(key);
    if (cell) {
      cell.number = clueNumber;
    }

    for (const p of list) {
      if (cell) {
        if (p.direction === 'across') {
          cell.acrossWordNumber = clueNumber;
        } else {
          cell.downWordNumber = clueNumber;
        }
      }
      placedWords.push({
        entryId: p.entry.id,
        number: clueNumber,
        direction: p.direction,
        row: p.row,
        col: p.col,
        word: p.word,
        clue: p.entry.clue.trim() || `Clue for ${p.word.length}-letter word`,
        length: p.word.length,
      });
    }

    clueNumber += 1;
  }

  const acrossClues = placedWords
    .filter((w) => w.direction === 'across')
    .sort((a, b) => a.number - b.number);
  const downClues = placedWords
    .filter((w) => w.direction === 'down')
    .sort((a, b) => a.number - b.number);

  return {
    rows,
    cols,
    cells,
    placedWords,
    acrossClues,
    downClues,
    unplacedEntries: [...bestTrial.unplaced, ...invalidOrEmpty],
  };
}

export function entriesToBulkText(entries: CrosswordEntry[]): string {
  return entries
    .map((e) => {
      const w = e.word.trim();
      const c = e.clue.trim();
      if (!w && !c) return '';
      return c ? `${w}: ${c}` : w;
    })
    .filter(Boolean)
    .join('\n');
}

export function parseBulkText(rawText: string): CrosswordEntry[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const parsed: CrosswordEntry[] = [];
  for (let i = 0; i < lines.length && parsed.length < MAX_CROSSWORD_ENTRIES; i += 1) {
    const line = lines[i];
    // Support separators: ":", " - ", "\t", ",", "|"
    let rawWord = '';
    let rawClue = '';

    const colonIdx = line.indexOf(':');
    const tabIdx = line.indexOf('\t');
    const pipeIdx = line.indexOf('|');
    const dashIdx = line.indexOf(' - ');
    const commaIdx = line.indexOf(',');

    if (colonIdx > 0) {
      rawWord = line.slice(0, colonIdx);
      rawClue = line.slice(colonIdx + 1);
    } else if (tabIdx > 0) {
      rawWord = line.slice(0, tabIdx);
      rawClue = line.slice(tabIdx + 1);
    } else if (pipeIdx > 0) {
      rawWord = line.slice(0, pipeIdx);
      rawClue = line.slice(pipeIdx + 1);
    } else if (dashIdx > 0) {
      rawWord = line.slice(0, dashIdx);
      rawClue = line.slice(dashIdx + 3);
    } else if (commaIdx > 0) {
      rawWord = line.slice(0, commaIdx);
      rawClue = line.slice(commaIdx + 1);
    } else {
      const spaceIdx = line.indexOf(' ');
      if (spaceIdx > 0) {
        rawWord = line.slice(0, spaceIdx);
        rawClue = line.slice(spaceIdx + 1);
      } else {
        rawWord = line;
        rawClue = '';
      }
    }

    const cleanWord = sanitizeWord(rawWord);
    if (cleanWord.length === 0) {
      continue;
    }

    parsed.push({
      id: `bulk-${Date.now()}-${i}`,
      word: cleanWord,
      clue: rawClue.trim().slice(0, MAX_CLUE_LENGTH),
    });
  }

  return parsed;
}
