/**
 * Metric Gauge Block Stack Calculator Engine (ISO 3650 / TCVN)
 * Supports 88-piece metric sets: M88/1 and M88/2 (each block usable at most once).
 * Uses exact integer arithmetic in units of 0.0001 mm (1 mm = 10,000 units)
 * to eliminate IEEE-754 floating-point precision errors.
 */

export type GaugeBlockSetId = 'M88/1' | 'M88/2';

export type GaugeBlockSeriesKey =
  | 'half_micron'
  | 'thousandth'
  | 'hundredth'
  | 'half_mm'
  | 'tens_mm';

export interface GaugeBlock {
  /** Exact size in 0.0001 mm integer units */
  units: number;
  /** Nominal size in mm */
  mm: number;
  /** Clean formatted string in mm (e.g. "1.0005", "1.005", "1.38", "4.0", "40") */
  label: string;
  series: GaugeBlockSeriesKey;
}

export interface GaugeSetSeriesInfo {
  series: GaugeBlockSeriesKey;
  rangeLabel: string;
  stepLabel: string;
  count: number;
}

export interface GaugeBlockSetDefinition {
  id: GaugeBlockSetId;
  totalPieces: number;
  minAchievableMm: number;
  maxSumMm: number;
  seriesInfo: GaugeSetSeriesInfo[];
  blocks: GaugeBlock[];
}

export interface SubtractionStep {
  stepNumber: number;
  remainingBeforeUnits: number;
  remainingBeforeMm: number;
  block: GaugeBlock;
  remainingAfterUnits: number;
  remainingAfterMm: number;
}

export type GaugeBlockErrorCode =
  | 'invalid_number'
  | 'non_positive'
  | 'invalid_precision'
  | 'exceeds_max'
  | 'too_small_for_set';

export interface GaugeBlockStackResult {
  ok: boolean;
  setId: GaugeBlockSetId;
  targetMm: number;
  targetUnits: number;
  blocks: GaugeBlock[];
  steps: SubtractionStep[];
  blockCount: number;
  sumUnits: number;
  sumMm: number;
  isExactSum: boolean;
  isOptimalCount: boolean; // <= 5 blocks per standard metrology practice
  errorCode?: GaugeBlockErrorCode;
  suggestedSetId?: GaugeBlockSetId;
}

export const UNITS_PER_MM = 10000;

export function toUnits(mm: number): number {
  return Math.round(mm * UNITS_PER_MM);
}

export function fromUnits(units: number): number {
  return units / UNITS_PER_MM;
}

export function formatGaugeMm(units: number): string {
  const mm = units / UNITS_PER_MM;
  if (units % 10000 === 0) {
    return `${units / 10000}`;
  }
  if (units % 1000 === 0) {
    return mm.toFixed(1);
  }
  if (units % 100 === 0) {
    return mm.toFixed(2);
  }
  if (units % 10 === 0) {
    return mm.toFixed(3);
  }
  return mm.toFixed(4);
}

function buildSet(id: GaugeBlockSetId): GaugeBlockSetDefinition {
  const isM2 = id === 'M88/2';
  const baseFineUnits = isM2 ? 20000 : 10000;
  const blocks: GaugeBlock[] = [];

  // 1 pc: 1.0005 mm
  blocks.push({
    units: 10005,
    mm: 1.0005,
    label: '1.0005',
    series: 'half_micron',
  });

  // 9 pcs: 1.001..1.009 (M88/1) or 2.001..2.009 (M88/2), step 0.001 mm
  for (let i = 1; i <= 9; i++) {
    const u = baseFineUnits + i * 10;
    blocks.push({
      units: u,
      mm: fromUnits(u),
      label: formatGaugeMm(u),
      series: 'thousandth',
    });
  }

  // 49 pcs: 1.01..1.49 (M88/1) or 2.01..2.49 (M88/2), step 0.01 mm
  for (let i = 1; i <= 49; i++) {
    const u = baseFineUnits + i * 100;
    blocks.push({
      units: u,
      mm: fromUnits(u),
      label: formatGaugeMm(u),
      series: 'hundredth',
    });
  }

  // 19 pcs: 0.5..9.5 mm, step 0.5 mm
  for (let i = 1; i <= 19; i++) {
    const u = i * 5000;
    blocks.push({
      units: u,
      mm: fromUnits(u),
      label: formatGaugeMm(u),
      series: 'half_mm',
    });
  }

  // 10 pcs: 10..100 mm, step 10 mm
  for (let i = 1; i <= 10; i++) {
    const u = i * 100000;
    blocks.push({
      units: u,
      mm: fromUnits(u),
      label: formatGaugeMm(u),
      series: 'tens_mm',
    });
  }

  const maxSumUnits = blocks.reduce((acc, b) => acc + b.units, 0);

  const seriesInfo: GaugeSetSeriesInfo[] = [
    {
      series: 'half_micron',
      rangeLabel: '1.0005 mm',
      stepLabel: '—',
      count: 1,
    },
    {
      series: 'thousandth',
      rangeLabel: isM2 ? '2.001 – 2.009 mm' : '1.001 – 1.009 mm',
      stepLabel: '0.001 mm',
      count: 9,
    },
    {
      series: 'hundredth',
      rangeLabel: isM2 ? '2.01 – 2.49 mm' : '1.01 – 1.49 mm',
      stepLabel: '0.01 mm',
      count: 49,
    },
    {
      series: 'half_mm',
      rangeLabel: '0.5 – 9.5 mm',
      stepLabel: '0.5 mm',
      count: 19,
    },
    {
      series: 'tens_mm',
      rangeLabel: '10 – 100 mm',
      stepLabel: '10 mm',
      count: 10,
    },
  ];

  return {
    id,
    totalPieces: blocks.length,
    minAchievableMm: 0.5,
    maxSumMm: fromUnits(maxSumUnits),
    seriesInfo,
    blocks,
  };
}

export const GAUGE_BLOCK_SETS: Record<GaugeBlockSetId, GaugeBlockSetDefinition> = {
  'M88/1': buildSet('M88/1'),
  'M88/2': buildSet('M88/2'),
};

function makeErrorResult(
  setId: GaugeBlockSetId,
  targetMm: number,
  targetUnits: number,
  errorCode: GaugeBlockErrorCode,
  suggestedSetId?: GaugeBlockSetId,
): GaugeBlockStackResult {
  return {
    ok: false,
    setId,
    targetMm,
    targetUnits,
    blocks: [],
    steps: [],
    blockCount: 0,
    sumUnits: 0,
    sumMm: 0,
    isExactSum: false,
    isOptimalCount: false,
    errorCode,
    suggestedSetId,
  };
}

/**
 * Core right-to-left decimal elimination solver for an 88-piece metric set.
 * Never reuses any block twice; minimizes block count per standard metrology practice.
 */
function solveRightToLeft(
  setDef: GaugeBlockSetDefinition,
  targetUnits: number,
): { blocks: GaugeBlock[]; steps: SubtractionStep[] } | null {
  const blockMap = new Map<number, GaugeBlock>();
  for (const b of setDef.blocks) {
    blockMap.set(b.units, b);
  }

  const used = new Set<number>();
  const selected: GaugeBlock[] = [];
  const steps: SubtractionStep[] = [];
  let rem = targetUnits;

  const isM2 = setDef.id === 'M88/2';
  const baseFineUnits = isM2 ? 20000 : 10000;

  const pickBlock = (units: number): boolean => {
    if (used.has(units)) return false;
    const block = blockMap.get(units);
    if (!block) return false;
    if (units > rem) return false;

    const before = rem;
    rem -= units;
    used.add(units);
    selected.push(block);
    steps.push({
      stepNumber: steps.length + 1,
      remainingBeforeUnits: before,
      remainingBeforeMm: fromUnits(before),
      block,
      remainingAfterUnits: rem,
      remainingAfterMm: fromUnits(rem),
    });
    return true;
  };

  // Step 1: Eliminate 0.0005 mm digit (units % 10 === 5)
  if (rem % 10 === 5) {
    if (!pickBlock(10005)) return null;
  }

  // Step 2: Eliminate 0.001 mm digit (1..9 in thousandths place)
  const thousandthDigit = Math.floor((rem % 100) / 10);
  if (thousandthDigit > 0) {
    const needed = baseFineUnits + thousandthDigit * 10;
    if (!pickBlock(needed)) return null;
  }

  // Step 3: Eliminate 0.01..0.49 mm digits (mod 5000 = 0.5 mm)
  const subHalfUnits = rem % 5000;
  if (subHalfUnits > 0) {
    // subHalfUnits is a multiple of 100 in [100..4900]
    const needed = baseFineUnits + subHalfUnits;
    if (!pickBlock(needed)) return null;
  }

  // Now rem is an exact non-negative multiple of 5000 (0.5 mm)
  if (rem === 0) {
    return { blocks: selected, steps };
  }

  // Step 4: Eliminate 0.5..9.5 mm digit (rem % 100000)
  const subTenUnits = rem % 100000;
  if (subTenUnits > 0) {
    if (!pickBlock(subTenUnits)) return null;
  }

  if (rem === 0) {
    return { blocks: selected, steps };
  }

  // Step 5: Eliminate tens (10..100 mm) greedily from largest to smallest (provably minimal cardinality)
  for (let u = 1000000; u >= 100000 && rem > 0; u -= 100000) {
    if (u <= rem && !used.has(u)) {
      pickBlock(u);
    }
  }

  // Fallback for very large stacks (> 550 mm): consume remaining unused 0.5..9.5 mm blocks descending
  if (rem > 0) {
    for (let u = 95000; u >= 5000 && rem > 0; u -= 5000) {
      if (u <= rem && !used.has(u)) {
        pickBlock(u);
      }
    }
  }

  if (rem !== 0) {
    return null;
  }

  return { blocks: selected, steps };
}

/**
 * Compute the optimal metric gauge block stack for a target dimension (mm)
 * using either the M88/1 or M88/2 88-piece set.
 */
export function calculateGaugeBlockStack(
  targetMm: number,
  setId: GaugeBlockSetId = 'M88/1',
): GaugeBlockStackResult {
  const setDef = GAUGE_BLOCK_SETS[setId];

  if (!Number.isFinite(targetMm)) {
    return makeErrorResult(setId, targetMm, 0, 'invalid_number');
  }
  if (targetMm <= 0) {
    return makeErrorResult(setId, targetMm, 0, 'non_positive');
  }

  // Check precision: target must be an exact multiple of 0.0005 mm (within floating-point noise)
  const scaled = targetMm * UNITS_PER_MM;
  const roundedUnits = Math.round(scaled);
  if (Math.abs(scaled - roundedUnits) > 1e-4 || roundedUnits % 5 !== 0) {
    return makeErrorResult(setId, targetMm, roundedUnits, 'invalid_precision');
  }

  const maxTensPlusHalfUnits = 5500000 + 95000; // practical max from tens + half_mm + fine blocks
  if (roundedUnits > toUnits(setDef.maxSumMm)) {
    return makeErrorResult(setId, targetMm, roundedUnits, 'exceeds_max');
  }

  const solved = solveRightToLeft(setDef, roundedUnits);
  if (!solved) {
    if (roundedUnits > maxTensPlusHalfUnits) {
      return makeErrorResult(setId, targetMm, roundedUnits, 'exceeds_max');
    }
    // Check if the alternate set can form it (e.g. M88/2 too small, M88/1 succeeds)
    const otherId: GaugeBlockSetId = setId === 'M88/1' ? 'M88/2' : 'M88/1';
    const altSolved = solveRightToLeft(GAUGE_BLOCK_SETS[otherId], roundedUnits);
    return makeErrorResult(
      setId,
      targetMm,
      roundedUnits,
      'too_small_for_set',
      altSolved ? otherId : undefined,
    );
  }

  const sumUnits = solved.blocks.reduce((acc, b) => acc + b.units, 0);
  const sumMm = fromUnits(sumUnits);

  return {
    ok: true,
    setId,
    targetMm: fromUnits(roundedUnits),
    targetUnits: roundedUnits,
    blocks: solved.blocks,
    steps: solved.steps,
    blockCount: solved.blocks.length,
    sumUnits,
    sumMm,
    isExactSum: sumUnits === roundedUnits,
    isOptimalCount: solved.blocks.length <= 5,
  };
}
