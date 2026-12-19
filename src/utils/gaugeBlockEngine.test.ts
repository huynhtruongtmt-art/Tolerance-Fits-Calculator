import { describe, expect, it } from 'vitest';
import {
  calculateGaugeBlockStack,
  GAUGE_BLOCK_SETS,
} from './gaugeBlockEngine';

describe('Metric Gauge Block Stack Engine (M88/1 & M88/2)', () => {
  it('1. Both M88/1 and M88/2 contain exactly 88 unique blocks', () => {
    for (const id of ['M88/1', 'M88/2'] as const) {
      const setDef = GAUGE_BLOCK_SETS[id];
      expect(setDef.totalPieces).toBe(88);
      expect(setDef.blocks.length).toBe(88);

      const uniqueUnits = new Set(setDef.blocks.map((b) => b.units));
      expect(uniqueUnits.size).toBe(88);

      const seriesTotal = setDef.seriesInfo.reduce((acc, s) => acc + s.count, 0);
      expect(seriesTotal).toBe(88);
    }

    // Verify M88/1 vs M88/2 fine series bases
    expect(GAUGE_BLOCK_SETS['M88/1'].blocks.some((b) => b.label === '1.005')).toBe(true);
    expect(GAUGE_BLOCK_SETS['M88/1'].blocks.some((b) => b.label === '1.38')).toBe(true);
    expect(GAUGE_BLOCK_SETS['M88/2'].blocks.some((b) => b.label === '2.005')).toBe(true);
    expect(GAUGE_BLOCK_SETS['M88/2'].blocks.some((b) => b.label === '2.38')).toBe(true);
  });

  it('2. M88/1 for 47.3855 mm → 1.0005 + 1.005 + 1.38 + 4.0 + 40 (5 blocks, sum exact)', () => {
    const res = calculateGaugeBlockStack(47.3855, 'M88/1');
    expect(res.ok).toBe(true);
    expect(res.blockCount).toBe(5);
    expect(res.isExactSum).toBe(true);
    expect(res.isOptimalCount).toBe(true);
    expect(res.sumMm).toBe(47.3855);
    expect(res.blocks.map((b) => b.mm)).toEqual([1.0005, 1.005, 1.38, 4, 40]);

    // Verify step-by-step subtraction trace
    expect(res.steps.map((s) => s.remainingAfterMm)).toEqual([46.385, 45.38, 44, 40, 0]);
  });

  it('3. M88/2 for 47.3855 mm → 1.0005 + 2.005 + 2.38 + 2.0 + 40 (5 blocks, sum exact)', () => {
    const res = calculateGaugeBlockStack(47.3855, 'M88/2');
    expect(res.ok).toBe(true);
    expect(res.blockCount).toBe(5);
    expect(res.isExactSum).toBe(true);
    expect(res.isOptimalCount).toBe(true);
    expect(res.sumMm).toBe(47.3855);
    expect(res.blocks.map((b) => b.mm)).toEqual([1.0005, 2.005, 2.38, 2, 40]);
    expect(res.steps.map((s) => s.remainingAfterMm)).toEqual([46.385, 44.38, 42, 40, 0]);
  });

  it('4. M88/1 for 38.675 mm → 1.005 + 1.17 + 6.5 + 30 (4 blocks, sum exact)', () => {
    const res = calculateGaugeBlockStack(38.675, 'M88/1');
    expect(res.ok).toBe(true);
    expect(res.blockCount).toBe(4);
    expect(res.isExactSum).toBe(true);
    expect(res.sumMm).toBe(38.675);
    expect(res.blocks.map((b) => b.mm)).toEqual([1.005, 1.17, 6.5, 30]);
    expect(res.steps.map((s) => s.remainingAfterMm)).toEqual([37.67, 36.5, 30, 0]);
  });

  it('5. M88/1 for 125.5 mm → uses 100 + 20 + 5.5 with zero duplicate blocks', () => {
    const res = calculateGaugeBlockStack(125.5, 'M88/1');
    expect(res.ok).toBe(true);
    expect(res.blockCount).toBe(3);
    expect(res.isExactSum).toBe(true);
    expect(res.sumMm).toBe(125.5);

    const mmValues = res.blocks.map((b) => b.mm).sort((a, b) => b - a);
    expect(mmValues).toEqual([100, 20, 5.5]);
    expect(new Set(res.blocks.map((b) => b.units)).size).toBe(res.blocks.length);
  });

  it('6. Handles invalid precision (25.0003 mm), too-small M88/2 stacks, and out-of-range values gracefully', () => {
    const badPrecision = calculateGaugeBlockStack(25.0003, 'M88/1');
    expect(badPrecision.ok).toBe(false);
    expect(badPrecision.errorCode).toBe('invalid_precision');

    const nonPositive = calculateGaugeBlockStack(0, 'M88/1');
    expect(nonPositive.ok).toBe(false);
    expect(nonPositive.errorCode).toBe('non_positive');

    const tooBig = calculateGaugeBlockStack(900, 'M88/1');
    expect(tooBig.ok).toBe(false);
    expect(tooBig.errorCode).toBe('exceeds_max');

    // 1.38 mm works in M88/1 (1 block) but is too small for M88/2's 2.xx series
    const m1Small = calculateGaugeBlockStack(1.38, 'M88/1');
    expect(m1Small.ok).toBe(true);
    expect(m1Small.blocks.map((b) => b.mm)).toEqual([1.38]);

    const m2TooSmall = calculateGaugeBlockStack(1.38, 'M88/2');
    expect(m2TooSmall.ok).toBe(false);
    expect(m2TooSmall.errorCode).toBe('too_small_for_set');
    expect(m2TooSmall.suggestedSetId).toBe('M88/1');
  });

  it('Builds exact Go/No-Go limit stacks for Ø50 H7/g6 and Ø25 JS7', () => {
    for (const limit of [50.025, 50.0, 49.991, 49.975, 25.0105, 24.9895]) {
      const res = calculateGaugeBlockStack(limit, 'M88/1');
      expect(res.ok).toBe(true);
      expect(res.isExactSum).toBe(true);
      expect(res.sumMm).toBe(limit);
      expect(new Set(res.blocks.map((b) => b.units)).size).toBe(res.blocks.length);
    }
  });
});
