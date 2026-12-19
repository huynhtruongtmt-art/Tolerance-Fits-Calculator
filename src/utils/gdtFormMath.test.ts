import { describe, expect, it } from 'vitest';
import {
  ALL_GDT_SYMBOLS,
  circularRunoutOffsetMm,
  concentricityMedianOffsetMm,
  GDT_FORM_SYMBOLS,
  GDT_LOCATION_SYMBOLS,
  GDT_ORIENTATION_SYMBOLS,
  GDT_PROFILE_SYMBOLS,
  GDT_RUNOUT_SYMBOLS,
  isGdtFormPass,
  isPointOutOfZone,
  normalizedCircularityShape,
  normalizeFieldToUnit,
  positionRadialOffsetMm,
  rawAngularityShape,
  rawCylindricityShape,
  rawFlatnessShape,
  rawParallelismShape,
  rawPerpendicularityShape,
  rawProfileLineError,
  rawProfileSurfaceError,
  rawStraightnessShape,
  symmetryMedianOffsetMm,
  totalRunoutOffsetMm,
  trueProfileLineNormal,
  trueProfileSurfaceNormal,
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

  it('Provides Phase 2 Profile symbols (⌒, ⌓) with normalized error fields and unit normals', () => {
    expect(GDT_PROFILE_SYMBOLS.map((s) => s.id)).toEqual(['profileLine', 'profileSurface']);
    expect(GDT_PROFILE_SYMBOLS.map((s) => s.symbol)).toEqual(['⌒', '⌓']);
    expect(GDT_PROFILE_SYMBOLS.every((s) => s.supportsDatum)).toBe(true);
    expect(ALL_GDT_SYMBOLS.length).toBe(14);

    // Check unit normal lengths for Profile of a Line and Profile of a Surface
    for (const x of [-1.8, -0.5, 0, 0.9, 1.8]) {
      const [nx, ny] = trueProfileLineNormal(x, 2.1);
      expect(Math.hypot(nx, ny)).toBeCloseTo(1, 6);
      expect(ny).toBeGreaterThan(0);

      const [sx, sy, sz] = trueProfileSurfaceNormal(x, 0.7, 2.0, 1.4);
      expect(Math.hypot(sx, sy, sz)).toBeCloseTo(1, 6);
      expect(sy).toBeGreaterThan(0);
    }

    // Check Profile error fields normalize strictly to [-1, +1]
    const lineSamples = new Float32Array(80);
    for (let i = 0; i < 80; i++) lineSamples[i] = rawProfileLineError((i / 79) * 2 - 1);
    const lineNorm = normalizeFieldToUnit(lineSamples);
    expect(Math.min(...lineNorm)).toBeCloseTo(-1, 5);
    expect(Math.max(...lineNorm)).toBeCloseTo(1, 5);

    const surfSamples = new Float32Array(25 * 25);
    let k = 0;
    for (let i = 0; i < 25; i++) {
      for (let j = 0; j < 25; j++) {
        surfSamples[k++] = rawProfileSurfaceError((i / 24) * 2 - 1, (j / 24) * 2 - 1);
      }
    }
    const surfNorm = normalizeFieldToUnit(surfSamples);
    expect(Math.min(...surfNorm)).toBeCloseTo(-1, 5);
    expect(Math.max(...surfNorm)).toBeCloseTo(1, 5);
  });

  it('Provides Phase 3 Orientation symbols (∥, ⊥, ∠) requiring Datum A with normalized tilt fields', () => {
    expect(GDT_ORIENTATION_SYMBOLS.map((s) => s.id)).toEqual([
      'parallelism',
      'perpendicularity',
      'angularity',
    ]);
    expect(GDT_ORIENTATION_SYMBOLS.map((s) => s.symbol)).toEqual(['∥', '⊥', '∠']);
    expect(GDT_ORIENTATION_SYMBOLS.every((s) => s.datumMode === 'required')).toBe(true);

    for (const fn of [rawParallelismShape, rawPerpendicularityShape, rawAngularityShape]) {
      const samples = new Float32Array(21 * 21);
      let idx = 0;
      for (let i = 0; i < 21; i++) {
        for (let j = 0; j < 21; j++) {
          samples[idx++] = fn((i / 20) * 2 - 1, (j / 20) * 2 - 1);
        }
      }
      const norm = normalizeFieldToUnit(samples);
      expect(Math.min(...norm)).toBeCloseTo(-1, 5);
      expect(Math.max(...norm)).toBeCloseTo(1, 5);
    }
  });

  it('Provides Phase 4 Location symbols (⌖, ◎, ⌯) with exact diametral/planar offset math', () => {
    expect(GDT_LOCATION_SYMBOLS.map((s) => s.id)).toEqual([
      'position',
      'concentricity',
      'symmetry',
    ]);
    expect(GDT_LOCATION_SYMBOLS.map((s) => s.symbol)).toEqual(['⌖', '◎', '⌯']);
    expect(GDT_LOCATION_SYMBOLS.every((s) => s.datumMode === 'required')).toBe(true);
    expect(GDT_LOCATION_SYMBOLS[0].hasDiameterZone).toBe(true);
    expect(GDT_LOCATION_SYMBOLS[0].datums).toEqual(['A', 'B', 'C']);
    expect(GDT_LOCATION_SYMBOLS[1].hasDiameterZone).toBe(true);
    expect(GDT_LOCATION_SYMBOLS[1].datums).toEqual(['A']);
    expect(GDT_LOCATION_SYMBOLS[2].hasDiameterZone).toBe(false);

    // Position: max radial offset at yNorm = +1 equals e/2 -> diametral error = e
    expect(positionRadialOffsetMm(1, 0.25)).toBeCloseTo(0.125, 6);
    expect(isPointOutOfZone(positionRadialOffsetMm(1, 0.25), 0.25)).toBe(false);
    expect(isPointOutOfZone(positionRadialOffsetMm(1, 0.42), 0.25)).toBe(true);

    // Concentricity: peak radial eccentricity at sNorm = 0 equals e/2
    expect(concentricityMedianOffsetMm(0, 0.25).radialMm).toBeCloseTo(0.125, 6);
    expect(isPointOutOfZone(concentricityMedianOffsetMm(0, 0.42).radialMm, 0.25)).toBe(true);

    // Symmetry: max lateral offset at (+1, +1) equals e/2
    expect(symmetryMedianOffsetMm(1, 1, 0.25)).toBeCloseTo(0.125, 6);
    expect(isPointOutOfZone(symmetryMedianOffsetMm(1, 1, 0.42), 0.25)).toBe(true);
  });

  it('Provides Phase 5 Runout symbols (↗, ⌰) completing all 14 GD&T symbols with exact FIM/TIR', () => {
    expect(GDT_RUNOUT_SYMBOLS.map((s) => s.id)).toEqual(['circularRunout', 'totalRunout']);
    expect(GDT_RUNOUT_SYMBOLS.map((s) => s.symbol)).toEqual(['↗', '⌰']);
    expect(GDT_RUNOUT_SYMBOLS.every((s) => s.datumMode === 'required')).toBe(true);
    expect(ALL_GDT_SYMBOLS.length).toBe(14);

    // Circular Runout peak-to-valley FIM over 360° equals exact errorMm (0.25 mm)
    let cMin = Infinity;
    let cMax = -Infinity;
    for (let i = 0; i < 720; i++) {
      const val = circularRunoutOffsetMm((i / 720) * Math.PI * 2, 0.25);
      if (val < cMin) cMin = val;
      if (val > cMax) cMax = val;
    }
    expect(cMax - cMin).toBeCloseTo(0.25, 3);
    expect(cMax).toBeCloseTo(0.125, 3);
    expect(cMin).toBeCloseTo(-0.125, 3);

    // Total Runout peak-to-valley FIM over full cylinder equals exact errorMm (0.42 mm)
    let tMin = Infinity;
    let tMax = -Infinity;
    for (const xNorm of [-1, 0, 1]) {
      for (let i = 0; i < 720; i++) {
        const val = totalRunoutOffsetMm((i / 720) * Math.PI * 2, xNorm, 0.42);
        if (val < tMin) tMin = val;
        if (val > tMax) tMax = val;
      }
    }
    expect(tMax - tMin).toBeCloseTo(0.42, 3);
    expect(isPointOutOfZone(tMax, 0.25)).toBe(true);
  });
});
