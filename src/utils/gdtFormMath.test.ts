import { describe, expect, it } from 'vitest';
import {
  GDT_FORM_SYMBOLS,
  isGdtFormPass,
  isPointOutOfZone,
  normalizedCircularityShape,
  normalizeFieldToUnit,
  rawCylindricityShape,
  rawFlatnessShape,
  rawStraightnessShape,
} from './gdtFormMath';

describe('GD&T Phase 1 Form Tolerances Math & Violation Checks', () => {
  it('Provides all 4 Phase 1 Form symbols (Flatness, Straightness, Circularity, Cylindricity)', () => {
    expect(GDT_FORM_SYMBOLS.map((s) => s.id)).toEqual([
      'flatness',
      'straightness',
      'circularity',
      'cylindricity',
    ]);
    expect(GDT_FORM_SYMBOLS.map((s) => s.symbol)).toEqual(['⏥', '⎯', '○', '⌭']);
  });

  it('Normalizes Flatness, Straightness, and Cylindricity fields strictly to [-1, +1]', () => {
    const flatSamples = new Float32Array(25 * 25);
    let idx = 0;
    for (let i = 0; i < 25; i++) {
      for (let j = 0; j < 25; j++) {
        flatSamples[idx++] = rawFlatnessShape((i / 24) * 2 - 1, (j / 24) * 2 - 1);
      }
    }
    const flatNorm = normalizeFieldToUnit(flatSamples);
    expect(Math.min(...flatNorm)).toBeCloseTo(-1, 5);
    expect(Math.max(...flatNorm)).toBeCloseTo(1, 5);

    const straightSamples = new Float32Array(50);
    for (let i = 0; i < 50; i++) {
      straightSamples[i] = rawStraightnessShape((i / 49) * 2 - 1);
    }
    const straightNorm = normalizeFieldToUnit(straightSamples);
    expect(Math.min(...straightNorm)).toBeCloseTo(-1, 5);
    expect(Math.max(...straightNorm)).toBeCloseTo(1, 5);

    const cylSamples = new Float32Array(36 * 20);
    idx = 0;
    for (let iz = 0; iz < 20; iz++) {
      for (let ir = 0; ir < 36; ir++) {
        cylSamples[idx++] = rawCylindricityShape((ir / 36) * Math.PI * 2, (iz / 19) * 2 - 1);
      }
    }
    const cylNorm = normalizeFieldToUnit(cylSamples);
    expect(Math.min(...cylNorm)).toBeCloseTo(-1, 5);
    expect(Math.max(...cylNorm)).toBeCloseTo(1, 5);

    expect(normalizedCircularityShape(0)).toBeCloseTo(1, 6);
    expect(normalizedCircularityShape(Math.PI / 3)).toBeCloseTo(-1, 6);
  });

  it('Evaluates PASS/FAIL and per-vertex violation thresholds accurately', () => {
    expect(isGdtFormPass(0.18, 0.25)).toBe(true);
    expect(isGdtFormPass(0.25, 0.25)).toBe(true);
    expect(isGdtFormPass(0.26, 0.25)).toBe(false);

    // At t = 0.25 mm, zone half-width is ±0.125 mm
    expect(isPointOutOfZone(0.12, 0.25)).toBe(false);
    expect(isPointOutOfZone(-0.125, 0.25)).toBe(false);
    expect(isPointOutOfZone(0.13, 0.25)).toBe(true);
    expect(isPointOutOfZone(-0.14, 0.25)).toBe(true);
  });
});
