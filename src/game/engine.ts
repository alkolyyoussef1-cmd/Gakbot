import {
  GRID_COLS,
  GRID_ROWS,
  MAX_LINES,
  PAYLINES,
  SPECIAL_SYMBOL_IDS,
  SYMBOL_LIST,
  SYMBOL_MAP,
  type SpinEvaluation,
  type SymbolId,
  type WinningLineResult,
} from './constants';

export type RandomIntFn = (maxExclusive: number) => number;

const TOTAL_SYMBOL_WEIGHT = SYMBOL_LIST.reduce((sum, s) => sum + s.weight, 0);

/**
 * Generates a 3x5 (rows x cols) matrix using a supplied cryptographic or deterministic PRNG.
 */
export function generateGrid(randInt: RandomIntFn): SymbolId[][] {
  const grid: SymbolId[][] = [];
  for (let row = 0; row < GRID_ROWS; row += 1) {
    const rowArr: SymbolId[] = [];
    for (let col = 0; col < GRID_COLS; col += 1) {
      rowArr.push(pickWeightedSymbol(randInt));
    }
    grid.push(rowArr);
  }
  return grid;
}

export function pickWeightedSymbol(randInt: RandomIntFn): SymbolId {
  let roll = randInt(TOTAL_SYMBOL_WEIGHT);
  for (const sym of SYMBOL_LIST) {
    if (roll < sym.weight) {
      return sym.id;
    }
    roll -= sym.weight;
  }
  return 'banana';
}

/**
 * Evaluates a single left-to-right payline following the reference video rules:
 * - Wild Dice substitutes for any regular symbol (never clover, chest, or fun).
 * - If a line starts with consecutive Wild Dice, compare both pure Dice payout and
 *   continuing with the first regular symbol, awarding the higher multiplier.
 * - Special FUN requires 5 matching FUN tokens on a payline for the Grand Pool bonus.
 */
export function evaluatePayline(
  grid: SymbolId[][],
  lineIndex: number,
  energyPerLine: number,
): WinningLineResult | null {
  const line = PAYLINES[lineIndex];
  if (!line) return null;

  const sequence: SymbolId[] = [];
  for (let col = 0; col < GRID_COLS; col += 1) {
    sequence.push(grid[line.rows[col]][col]);
  }

  // FUN 5-in-a-row check (must be pure FUN on the line)
  if (sequence.every((s) => s === 'fun')) {
    const mult = SYMBOL_MAP.fun.multipliers[5] ?? 500;
    return {
      lineId: line.id,
      symbol: 'fun',
      count: 5,
      multiplier: mult,
      payout: Math.round(energyPerLine * mult),
      cells: line.rows.map((r, c) => ({ col: c, row: r })),
      color: line.color,
    };
  }

  // Pure leading Wild Dice count
  let leadingDice = 0;
  for (const sym of sequence) {
    if (sym === 'dice') leadingDice += 1;
    else break;
  }

  let bestDiceWin: WinningLineResult | null = null;
  if (leadingDice >= 3) {
    const count = Math.min(5, leadingDice) as 3 | 4 | 5;
    const mult = SYMBOL_MAP.dice.multipliers[count] ?? 0;
    if (mult > 0) {
      bestDiceWin = {
        lineId: line.id,
        symbol: 'dice',
        count,
        multiplier: mult,
        payout: Math.round(energyPerLine * mult),
        cells: line.rows.slice(0, count).map((r, c) => ({ col: c, row: r })),
        color: line.color,
      };
    }
  }

  // Determine first non-wild target symbol
  const target = sequence.find((s) => s !== 'dice') ?? null;
  let bestTargetWin: WinningLineResult | null = null;

  if (target && !SPECIAL_SYMBOL_IDS.has(target)) {
    let matchCount = 0;
    for (const sym of sequence) {
      if (sym === target || sym === 'dice') {
        matchCount += 1;
      } else {
        break;
      }
    }
    if (matchCount >= 2) {
      const clampedCount = Math.min(5, matchCount) as 2 | 3 | 4 | 5;
      const mult = SYMBOL_MAP[target].multipliers[clampedCount] ?? 0;
      if (mult > 0) {
        bestTargetWin = {
          lineId: line.id,
          symbol: target,
          count: clampedCount,
          multiplier: mult,
          payout: Math.round(energyPerLine * mult),
          cells: line.rows.slice(0, clampedCount).map((r, c) => ({ col: c, row: r })),
          color: line.color,
        };
      }
    }
  }

  if (bestDiceWin && bestTargetWin) {
    return bestDiceWin.payout >= bestTargetWin.payout ? bestDiceWin : bestTargetWin;
  }
  return bestDiceWin ?? bestTargetWin;
}

export function countSymbol(grid: SymbolId[][], target: SymbolId): number {
  let count = 0;
  for (let row = 0; row < grid.length; row += 1) {
    for (let col = 0; col < grid[row].length; col += 1) {
      if (grid[row][col] === target) count += 1;
    }
  }
  return count;
}

export function getFreeSpinsForClovers(cloverCount: number): number {
  if (cloverCount >= 5) return 20;
  if (cloverCount === 4) return 10;
  if (cloverCount === 3) return 5;
  return 0;
}

export function evaluateSpin(params: {
  grid: SymbolId[][];
  linesPlayed: number;
  energyPerLine: number;
  jackpotPool: number;
  isFreeSpin?: boolean;
}): SpinEvaluation {
  const safeLines = Math.max(1, Math.min(MAX_LINES, Math.floor(params.linesPlayed)));
  const safeEnergy = Math.max(1, Math.floor(params.energyPerLine));
  const totalEnergy = params.isFreeSpin ? 0 : safeLines * safeEnergy;

  const winningLines: WinningLineResult[] = [];
  for (let i = 0; i < safeLines; i += 1) {
    const res = evaluatePayline(params.grid, i, safeEnergy);
    if (res) winningLines.push(res);
  }

  const cloverCount = countSymbol(params.grid, 'clover');
  const freeSpinsAwarded = getFreeSpinsForClovers(cloverCount);

  const chestCount = countSymbol(params.grid, 'chest');
  const bonusTriggered = chestCount >= 3;

  const funJackpotTriggered = winningLines.some((w) => w.symbol === 'fun' && w.count === 5);
  const funJackpotBonus = funJackpotTriggered
    ? Math.max(5000, Math.min(250000, Math.floor(params.jackpotPool * 0.005)))
    : 0;

  const lineWinTotal = winningLines.reduce((sum, line) => sum + line.payout, 0);
  const totalWin = lineWinTotal + funJackpotBonus;

  const xpEarned =
    15 +
    winningLines.length * 12 +
    (freeSpinsAwarded > 0 ? 40 : 0) +
    (bonusTriggered ? 60 : 0) +
    (funJackpotTriggered ? 250 : 0);

  return {
    grid: params.grid,
    linesPlayed: safeLines,
    energyPerLine: safeEnergy,
    totalEnergy,
    winningLines,
    cloverCount,
    freeSpinsAwarded,
    chestCount,
    bonusTriggered,
    funJackpotTriggered,
    funJackpotBonus,
    lineWinTotal,
    totalWin,
    xpEarned,
  };
}

export function computeLevelProgress(totalXp: number): {
  level: number;
  xpInLevel: number;
  xpToNextLevel: number;
} {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  let remaining = safeXp;
  let needed = 200;

  while (remaining >= needed && level < 99) {
    remaining -= needed;
    level += 1;
    needed = 200 + (level - 1) * 120;
  }

  return {
    level,
    xpInLevel: remaining,
    xpToNextLevel: needed,
  };
}

export function formatNumber(value: number): string {
  return Math.round(value).toLocaleString('en-US');
}
