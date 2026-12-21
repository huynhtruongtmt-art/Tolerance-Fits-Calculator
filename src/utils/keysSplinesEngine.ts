/**
 * Parallel Keys (Then bằng — TCVN 4216–4218-86 / ISO / GOST) &
 * Straight-Sided Splines (Then hoa răng chữ nhật — TCVN 2324-78 / GOST 1139)
 *
 * Reference tables extracted directly from:
 * "Sổ tay dung sai lắp ghép" (Ninh Đức Tốn, NXB Giáo dục), Chương 4, Bảng 4.1 – 4.14.
 * All ISO µm limit deviations & clearance/interference math delegates to iso286Engine.ts.
 */

import {
  calculateFit,
  calculateHoleTolerance,
  calculateShaftTolerance,
  formatDeviationMm,
  type ElementTolerance,
  type FitCalculationResult,
  type HoleLetter,
  type ITGrade,
  type ShaftLetter,
} from './iso286Engine';

// ============================================================================
// PART A: PARALLEL KEYS (THEN BẰNG — Bảng 4.1, 4.4, 4.5)
// ============================================================================

export type ParallelKeyFitMode = 'free' | 'normal' | 'tight';

export interface ParallelKeyRow {
  /** Minimum shaft diameter (mm). First row is inclusive (6 <= d <= 8); others are exclusive (dMin < d <= dMax). */
  dMin: number;
  dMax: number;
  dMinInclusive?: boolean;
  /** Nominal key width b (mm) */
  b: number;
  /** Nominal key height h (mm) */
  h: number;
  /** Nominal shaft keyway depth t1 (mm) */
  t1: number;
  /** Nominal hub keyway depth t2 (mm) */
  t2: number;
  /** Standard key length range l (mm) */
  lMin: number;
  lMax: number;
  /** Key chamfer s × 45° range (mm) */
  sMin: number;
  sMax: number;
  /** Groove bottom fillet radius r or chamfer s1 × 45° range (mm) */
  rMin: number;
  rMax: number;
}

/**
 * Bảng 4.1 — Các kích thước cơ bản của then và rãnh then bằng, mm (page 133).
 */
export const PARALLEL_KEY_TABLE: readonly ParallelKeyRow[] = [
  { dMin: 6, dMax: 8, dMinInclusive: true, b: 2, h: 2, t1: 1.2, t2: 1.0, lMin: 6, lMax: 20, sMin: 0.16, sMax: 0.25, rMin: 0.08, rMax: 0.16 },
  { dMin: 8, dMax: 10, b: 3, h: 3, t1: 1.8, t2: 1.4, lMin: 6, lMax: 36, sMin: 0.16, sMax: 0.25, rMin: 0.08, rMax: 0.16 },
  { dMin: 10, dMax: 12, b: 4, h: 4, t1: 2.5, t2: 1.8, lMin: 8, lMax: 45, sMin: 0.16, sMax: 0.25, rMin: 0.08, rMax: 0.16 },
  { dMin: 12, dMax: 17, b: 5, h: 5, t1: 3.0, t2: 2.3, lMin: 10, lMax: 56, sMin: 0.25, sMax: 0.4, rMin: 0.16, rMax: 0.25 },
  { dMin: 17, dMax: 22, b: 6, h: 6, t1: 3.5, t2: 2.8, lMin: 14, lMax: 70, sMin: 0.25, sMax: 0.4, rMin: 0.16, rMax: 0.25 },
  { dMin: 22, dMax: 30, b: 8, h: 7, t1: 4.0, t2: 3.3, lMin: 18, lMax: 90, sMin: 0.25, sMax: 0.4, rMin: 0.16, rMax: 0.25 },
  { dMin: 30, dMax: 38, b: 10, h: 8, t1: 5.0, t2: 3.3, lMin: 22, lMax: 110, sMin: 0.4, sMax: 0.6, rMin: 0.25, rMax: 0.4 },
  { dMin: 38, dMax: 44, b: 12, h: 8, t1: 5.0, t2: 3.3, lMin: 28, lMax: 140, sMin: 0.4, sMax: 0.6, rMin: 0.25, rMax: 0.4 },
  { dMin: 44, dMax: 50, b: 14, h: 9, t1: 5.5, t2: 3.8, lMin: 36, lMax: 160, sMin: 0.4, sMax: 0.6, rMin: 0.25, rMax: 0.4 },
  { dMin: 50, dMax: 58, b: 16, h: 10, t1: 6.0, t2: 4.3, lMin: 45, lMax: 180, sMin: 0.4, sMax: 0.6, rMin: 0.25, rMax: 0.4 },
  { dMin: 58, dMax: 65, b: 18, h: 11, t1: 7.0, t2: 4.4, lMin: 50, lMax: 200, sMin: 0.4, sMax: 0.6, rMin: 0.25, rMax: 0.4 },
  { dMin: 65, dMax: 75, b: 20, h: 12, t1: 7.5, t2: 4.9, lMin: 56, lMax: 220, sMin: 0.6, sMax: 0.8, rMin: 0.4, rMax: 0.6 },
  { dMin: 75, dMax: 85, b: 22, h: 14, t1: 9.0, t2: 5.4, lMin: 63, lMax: 250, sMin: 0.6, sMax: 0.8, rMin: 0.4, rMax: 0.6 },
  { dMin: 85, dMax: 95, b: 25, h: 14, t1: 9.0, t2: 5.4, lMin: 70, lMax: 280, sMin: 0.6, sMax: 0.8, rMin: 0.4, rMax: 0.6 },
  { dMin: 95, dMax: 110, b: 28, h: 16, t1: 10.0, t2: 6.4, lMin: 80, lMax: 320, sMin: 0.6, sMax: 0.8, rMin: 0.4, rMax: 0.6 },
  { dMin: 110, dMax: 130, b: 32, h: 18, t1: 11.0, t2: 7.4, lMin: 90, lMax: 360, sMin: 0.6, sMax: 0.8, rMin: 0.4, rMax: 0.6 },
  { dMin: 130, dMax: 150, b: 36, h: 20, t1: 12.0, t2: 8.4, lMin: 100, lMax: 400, sMin: 1.0, sMax: 1.2, rMin: 0.7, rMax: 1.0 },
  { dMin: 150, dMax: 170, b: 40, h: 22, t1: 13.0, t2: 9.4, lMin: 100, lMax: 400, sMin: 1.0, sMax: 1.2, rMin: 0.7, rMax: 1.0 },
  { dMin: 170, dMax: 200, b: 45, h: 25, t1: 15.0, t2: 10.4, lMin: 110, lMax: 450, sMin: 1.0, sMax: 1.2, rMin: 0.7, rMax: 1.0 },
  { dMin: 200, dMax: 230, b: 50, h: 28, t1: 17.0, t2: 11.4, lMin: 125, lMax: 500, sMin: 1.0, sMax: 1.2, rMin: 0.7, rMax: 1.0 },
  { dMin: 230, dMax: 260, b: 56, h: 32, t1: 20.0, t2: 12.4, lMin: 140, lMax: 500, sMin: 1.6, sMax: 2.0, rMin: 1.2, rMax: 1.6 },
  { dMin: 260, dMax: 290, b: 63, h: 32, t1: 20.0, t2: 12.4, lMin: 160, lMax: 500, sMin: 1.6, sMax: 2.0, rMin: 1.2, rMax: 1.6 },
  { dMin: 290, dMax: 330, b: 70, h: 36, t1: 22.0, t2: 14.4, lMin: 180, lMax: 500, sMin: 1.6, sMax: 2.0, rMin: 1.2, rMax: 1.6 },
  { dMin: 330, dMax: 380, b: 80, h: 40, t1: 25.0, t2: 15.4, lMin: 200, lMax: 500, sMin: 2.5, sMax: 3.0, rMin: 2.0, rMax: 2.5 },
  { dMin: 380, dMax: 440, b: 90, h: 45, t1: 28.0, t2: 17.4, lMin: 220, lMax: 500, sMin: 2.5, sMax: 3.0, rMin: 2.0, rMax: 2.5 },
  { dMin: 440, dMax: 500, b: 100, h: 50, t1: 31.0, t2: 19.5, lMin: 250, lMax: 500, sMin: 2.5, sMax: 3.0, rMin: 2.0, rMax: 2.5 },
];

export interface ParallelKeyFitZones {
  mode: ParallelKeyFitMode;
  keyLetter: ShaftLetter;
  keyGrade: ITGrade;
  shaftGrooveLetter: HoleLetter;
  shaftGrooveGrade: ITGrade;
  hubGrooveLetter: HoleLetter;
  hubGrooveGrade: ITGrade;
}

/**
 * Bảng 4.4 — Miền dung sai kích thước lắp ghép b của nối ghép then bằng (page 136).
 */
export const PARALLEL_KEY_FIT_ZONES: Record<ParallelKeyFitMode, ParallelKeyFitZones> = {
  free: {
    mode: 'free',
    keyLetter: 'h',
    keyGrade: 9,
    shaftGrooveLetter: 'H',
    shaftGrooveGrade: 9,
    hubGrooveLetter: 'D',
    hubGrooveGrade: 10,
  },
  normal: {
    mode: 'normal',
    keyLetter: 'h',
    keyGrade: 9,
    shaftGrooveLetter: 'N',
    shaftGrooveGrade: 9,
    hubGrooveLetter: 'JS',
    hubGrooveGrade: 9,
  },
  tight: {
    mode: 'tight',
    keyLetter: 'h',
    keyGrade: 9,
    shaftGrooveLetter: 'P',
    shaftGrooveGrade: 9,
    hubGrooveLetter: 'P',
    hubGrooveGrade: 9,
  },
};

export interface KeyDepthLimit {
  nominalMm: number;
  tolMm: number; // positive magnitude from Bảng 4.5 (+0.1, +0.2, or +0.3 mm)
  minMm: number;
  maxMm: number;
  /** Drawing dimension on shaft (d - t1) with negative tolerance (0 / -tolMm) or hub (d + t2) with (+tolMm / 0) */
  drawingDimNominalMm: number;
  drawingDimMinMm: number;
  drawingDimMaxMm: number;
  drawingTolDirection: 'minus' | 'plus';
}

export interface ParallelKeyCalculation {
  shaftDiameterMm: number;
  fitMode: ParallelKeyFitMode;
  row: ParallelKeyRow;
  diameterRangeLabel: string;
  zones: ParallelKeyFitZones;
  /** Width b fit between Shaft Keyway (hole) and Key (shaft h9) */
  shaftKeyFit: FitCalculationResult;
  /** Width b fit between Hub Keyway (hole) and Key (shaft h9) */
  hubKeyFit: FitCalculationResult;
  /** Key height h tolerance per Bảng 4.5 (h9 for h = 2..6, h11 for h > 6) */
  keyHeightTolerance: ElementTolerance;
  /** Shaft keyway depth t1 limits & (d - t1) drawing limits per Bảng 4.5 */
  t1: KeyDepthLimit;
  /** Hub keyway depth t2 limits & (d + t2) drawing limits per Bảng 4.5 */
  t2: KeyDepthLimit;
  /** CAD-ready callout strings */
  keyCallout: string;
  shaftGrooveCallout: string;
  hubGrooveCallout: string;
  combinedCallout: string;
}

function roundMm3(val: number): number {
  return Math.round(val * 1000) / 1000;
}

export function lookupParallelKeyRow(shaftDiameterMm: number): ParallelKeyRow | null {
  if (!Number.isFinite(shaftDiameterMm) || shaftDiameterMm < 6 || shaftDiameterMm > 500) {
    return null;
  }
  for (const row of PARALLEL_KEY_TABLE) {
    const geMin = row.dMinInclusive ? shaftDiameterMm >= row.dMin : shaftDiameterMm > row.dMin;
    if (geMin && shaftDiameterMm <= row.dMax) {
      return row;
    }
  }
  return null;
}

/**
 * Bảng 4.5 — Sai lệch giới hạn chiều sâu rãnh t1, t2 theo chiều cao h của then (mm).
 */
export function getKeyDepthToleranceMm(h: number): number {
  if (h <= 6) return 0.1;
  if (h <= 18) return 0.2;
  return 0.3;
}

export function calculateParallelKey(
  shaftDiameterMm: number,
  fitMode: ParallelKeyFitMode,
): ParallelKeyCalculation | null {
  const row = lookupParallelKeyRow(shaftDiameterMm);
  if (!row) return null;

  const zones = PARALLEL_KEY_FIT_ZONES[fitMode];

  const shaftKeyFit = calculateFit(
    row.b,
    zones.shaftGrooveLetter,
    zones.shaftGrooveGrade,
    zones.keyLetter,
    zones.keyGrade,
  );
  const hubKeyFit = calculateFit(
    row.b,
    zones.hubGrooveLetter,
    zones.hubGrooveGrade,
    zones.keyLetter,
    zones.keyGrade,
  );

  const hGrade: ITGrade = row.h <= 6 ? 9 : 11;
  const keyHeightTolerance = calculateShaftTolerance(row.h, 'h', hGrade);

  const depthTol = getKeyDepthToleranceMm(row.h);
  const dMinusT1 = roundMm3(shaftDiameterMm - row.t1);
  const dPlusT2 = roundMm3(shaftDiameterMm + row.t2);

  const t1: KeyDepthLimit = {
    nominalMm: row.t1,
    tolMm: depthTol,
    minMm: roundMm3(row.t1),
    maxMm: roundMm3(row.t1 + depthTol),
    drawingDimNominalMm: dMinusT1,
    drawingDimMinMm: roundMm3(dMinusT1 - depthTol),
    drawingDimMaxMm: dMinusT1,
    drawingTolDirection: 'minus',
  };

  const t2: KeyDepthLimit = {
    nominalMm: row.t2,
    tolMm: depthTol,
    minMm: roundMm3(row.t2),
    maxMm: roundMm3(row.t2 + depthTol),
    drawingDimNominalMm: dPlusT2,
    drawingDimMinMm: dPlusT2,
    drawingDimMaxMm: roundMm3(dPlusT2 + depthTol),
    drawingTolDirection: 'plus',
  };

  const diameterRangeLabel = row.dMinInclusive
    ? `${row.dMin}–${row.dMax} mm`
    : `>${row.dMin}–${row.dMax} mm`;

  const keyCallout = `b×h = ${row.b} h9 (${formatDeviationMm(shaftKeyFit.shaft.upperUm)}/${formatDeviationMm(shaftKeyFit.shaft.lowerUm)}) × ${row.h} h${hGrade}`;
  const shaftGrooveCallout = `b = ${row.b} ${shaftKeyFit.hole.designation} (${formatDeviationMm(shaftKeyFit.hole.upperUm)}/${formatDeviationMm(shaftKeyFit.hole.lowerUm)}), t₁ = ${row.t1.toFixed(1)} (+${depthTol.toFixed(1)}/0), d−t₁ = ${dMinusT1.toFixed(1)} (0/−${depthTol.toFixed(1)})`;
  const hubGrooveCallout = `b = ${row.b} ${hubKeyFit.hole.designation} (${formatDeviationMm(hubKeyFit.hole.upperUm)}/${formatDeviationMm(hubKeyFit.hole.lowerUm)}), t₂ = ${row.t2.toFixed(1)} (+${depthTol.toFixed(1)}/0), d+t₂ = ${dPlusT2.toFixed(1)} (+${depthTol.toFixed(1)}/0)`;
  const combinedCallout = `Ø${shaftDiameterMm} Parallel Key ${row.b}×${row.h} | Shaft: ${row.b} ${shaftKeyFit.hole.designation}/h9, t₁=${row.t1.toFixed(1)}(+${depthTol.toFixed(1)}/0) | Hub: ${row.b} ${hubKeyFit.hole.designation}/h9, t₂=${row.t2.toFixed(1)}(+${depthTol.toFixed(1)}/0)`;

  return {
    shaftDiameterMm,
    fitMode,
    row,
    diameterRangeLabel,
    zones,
    shaftKeyFit,
    hubKeyFit,
    keyHeightTolerance,
    t1,
    t2,
    keyCallout,
    shaftGrooveCallout,
    hubGrooveCallout,
    combinedCallout,
  };
}

// ============================================================================
// PART B: STRAIGHT-SIDED SPLINES (THEN HOA RĂNG CHỮ NHẬT — TCVN 2324-78)
// Bảng 4.6 – 4.14 (pages 138–143)
// ============================================================================

export type SplineSeries = 'light' | 'medium' | 'heavy';
export type SplineCentering = 'D' | 'd' | 'b';
export type SplineAssemblyClass = 'sliding' | 'fixed';

export interface SplineSizeRow {
  id: string;
  series: SplineSeries;
  /** Number of teeth z */
  z: number;
  /** Minor (inner) diameter d (mm) */
  d: number;
  /** Major (outer) diameter D (mm) */
  D: number;
  /** Tooth width b (mm) */
  b: number;
  /** Minimum root relief diameter d1 (mm) */
  d1: number;
  /** Width of tooth root undercut a (mm), null when '-' in table */
  a: number | null;
  /** Nominal chamfer f × 45° (mm) */
  f: number;
  /** Chamfer upper tolerance +fTol (mm) */
  fTol: number;
  /** Max fillet radius r (mm) */
  r: number;
  /** Display label "z × d × D" */
  label: string;
}

function makeSplineRow(
  series: SplineSeries,
  z: number,
  d: number,
  D: number,
  b: number,
  d1: number,
  a: number | null,
  f: number,
  fTol: number,
  r: number,
): SplineSizeRow {
  return {
    id: `${series}-${z}x${d}x${D}`,
    series,
    z,
    d,
    D,
    b,
    d1,
    a,
    f,
    fTol,
    r,
    label: `${z} × ${d} × ${D}`,
  };
}

/**
 * Bảng 4.6 — Kích thước then hoa dạng răng chữ nhật, mm (pages 138–139).
 */
export const SPLINE_SIZES: Record<SplineSeries, readonly SplineSizeRow[]> = {
  light: [
    makeSplineRow('light', 6, 23, 26, 6, 22.1, 3.54, 0.3, 0.2, 0.2),
    makeSplineRow('light', 6, 26, 30, 6, 24.6, 3.85, 0.3, 0.2, 0.2),
    makeSplineRow('light', 6, 28, 32, 7, 26.7, 4.03, 0.3, 0.2, 0.2),
    makeSplineRow('light', 8, 32, 36, 6, 30.4, 2.71, 0.4, 0.2, 0.3),
    makeSplineRow('light', 8, 36, 40, 7, 34.5, 3.46, 0.4, 0.2, 0.3),
    makeSplineRow('light', 8, 42, 46, 8, 40.4, 5.03, 0.4, 0.2, 0.3),
    makeSplineRow('light', 8, 46, 50, 9, 44.6, 5.75, 0.4, 0.2, 0.3),
    makeSplineRow('light', 8, 52, 58, 10, 49.7, 4.89, 0.5, 0.3, 0.5),
    makeSplineRow('light', 8, 56, 62, 10, 53.6, 6.38, 0.5, 0.3, 0.5),
    makeSplineRow('light', 8, 62, 68, 12, 59.8, 7.31, 0.5, 0.3, 0.5),
    makeSplineRow('light', 10, 72, 78, 12, 69.6, 5.45, 0.5, 0.3, 0.5),
    makeSplineRow('light', 10, 82, 88, 12, 79.3, 8.62, 0.5, 0.3, 0.5),
    makeSplineRow('light', 10, 92, 98, 14, 89.4, 10.08, 0.5, 0.3, 0.5),
    makeSplineRow('light', 10, 102, 108, 16, 99.9, 11.49, 0.5, 0.3, 0.5),
    makeSplineRow('light', 10, 112, 120, 18, 108.8, 10.72, 0.5, 0.3, 0.5),
  ],
  medium: [
    makeSplineRow('medium', 6, 11, 14, 3, 9.9, null, 0.3, 0.2, 0.2),
    makeSplineRow('medium', 6, 13, 16, 3.5, 12.0, null, 0.3, 0.2, 0.2),
    makeSplineRow('medium', 6, 16, 20, 4, 14.5, null, 0.3, 0.2, 0.2),
    makeSplineRow('medium', 6, 18, 22, 5, 16.7, null, 0.3, 0.2, 0.2),
    makeSplineRow('medium', 6, 21, 25, 5, 19.5, 1.95, 0.3, 0.2, 0.2),
    makeSplineRow('medium', 6, 23, 28, 6, 21.3, 1.34, 0.3, 0.2, 0.2),
    makeSplineRow('medium', 6, 26, 32, 6, 23.4, 1.65, 0.4, 0.2, 0.3),
    makeSplineRow('medium', 6, 28, 34, 7, 25.9, 1.7, 0.4, 0.2, 0.3),
    makeSplineRow('medium', 8, 32, 38, 6, 29.4, null, 0.4, 0.2, 0.3),
    makeSplineRow('medium', 8, 36, 42, 7, 33.5, 1.02, 0.4, 0.2, 0.3),
    makeSplineRow('medium', 8, 42, 48, 8, 39.5, 2.57, 0.4, 0.2, 0.3),
    makeSplineRow('medium', 8, 46, 54, 9, 42.7, null, 0.5, 0.3, 0.5),
    makeSplineRow('medium', 8, 52, 60, 10, 48.7, 2.44, 0.5, 0.3, 0.5),
    makeSplineRow('medium', 8, 56, 65, 10, 52.2, 2.5, 0.5, 0.3, 0.5),
    makeSplineRow('medium', 8, 62, 72, 12, 57.8, 2.4, 0.5, 0.3, 0.5),
    makeSplineRow('medium', 10, 72, 82, 12, 67.4, null, 0.5, 0.3, 0.5),
    makeSplineRow('medium', 10, 82, 92, 12, 77.1, 3.0, 0.5, 0.3, 0.5),
    makeSplineRow('medium', 10, 92, 102, 14, 87.3, 4.5, 0.5, 0.3, 0.5),
    makeSplineRow('medium', 10, 102, 112, 16, 97.7, 6.3, 0.5, 0.3, 0.5),
    makeSplineRow('medium', 10, 112, 125, 18, 106.3, 4.4, 0.5, 0.3, 0.5),
  ],
  heavy: [
    // Note: TCVN 2324-78 / GOST 1139-80 first heavy size is 10 × 16 × 20 (d1 = 14.1 mm)
    makeSplineRow('heavy', 10, 16, 20, 2.5, 14.1, null, 0.3, 0.2, 0.2),
    makeSplineRow('heavy', 10, 18, 23, 3, 15.6, null, 0.3, 0.2, 0.2),
    makeSplineRow('heavy', 10, 21, 26, 3, 18.5, null, 0.3, 0.2, 0.2),
    makeSplineRow('heavy', 10, 23, 29, 4, 20.3, null, 0.3, 0.2, 0.2),
    makeSplineRow('heavy', 10, 26, 32, 4, 23.0, null, 0.4, 0.2, 0.3),
    makeSplineRow('heavy', 10, 28, 35, 4, 24.4, null, 0.4, 0.2, 0.3),
    makeSplineRow('heavy', 10, 32, 40, 5, 28.0, null, 0.4, 0.2, 0.3),
    makeSplineRow('heavy', 10, 36, 45, 5, 31.3, null, 0.4, 0.2, 0.3),
    makeSplineRow('heavy', 10, 42, 52, 6, 36.9, null, 0.4, 0.2, 0.3),
    makeSplineRow('heavy', 10, 46, 56, 7, 40.9, null, 0.5, 0.3, 0.5),
    makeSplineRow('heavy', 16, 52, 60, 5, 47.0, null, 0.5, 0.3, 0.5),
    makeSplineRow('heavy', 16, 56, 65, 5, 50.6, null, 0.5, 0.3, 0.5),
    makeSplineRow('heavy', 16, 62, 72, 6, 56.1, null, 0.5, 0.3, 0.5),
    makeSplineRow('heavy', 16, 72, 82, 7, 65.9, null, 0.5, 0.3, 0.5),
    makeSplineRow('heavy', 20, 82, 92, 6, 75.6, null, 0.5, 0.3, 0.5),
    makeSplineRow('heavy', 20, 92, 102, 7, 85.5, null, 0.5, 0.3, 0.5),
    makeSplineRow('heavy', 20, 102, 115, 8, 94.0, null, 0.5, 0.3, 0.5),
    makeSplineRow('heavy', 20, 112, 125, 9, 104.0, null, 0.5, 0.3, 0.5),
  ],
};

export interface SplineFitSpec {
  id: string;
  holeLetter: HoleLetter;
  holeGrade: ITGrade;
  shaftLetter: ShaftLetter;
  shaftGrade: ITGrade;
  label: string;
  /** Highlighted with thick frame (ưu tiên) in Bảng 4.9–4.13 */
  isPreferred?: boolean;
}

function fitSpec(
  holeLetter: HoleLetter,
  holeGrade: ITGrade,
  shaftLetter: ShaftLetter,
  shaftGrade: ITGrade,
  isPreferred = false,
): SplineFitSpec {
  const label = `${holeLetter}${holeGrade}/${shaftLetter}${shaftGrade}`;
  return { id: label, holeLetter, holeGrade, shaftLetter, shaftGrade, label, isPreferred };
}

/**
 * Valid textbook fit options from Bảng 4.9, 4.10, 4.11, 4.12, 4.13 (TCVN 2324-78).
 * Index 0 of each list is the textbook's primary preferred fit for that centering & assembly class.
 */
export const SPLINE_DIAMETER_FIT_OPTIONS: Record<
  'D' | 'd',
  Record<SplineAssemblyClass, readonly SplineFitSpec[]>
> = {
  // Bảng 4.9 — Lắp ghép theo đường kính định tâm D
  D: {
    sliding: [
      fitSpec('H', 7, 'f', 7, true),
      fitSpec('H', 7, 'g', 6, false),
      fitSpec('H', 7, 'h', 6, false),
      fitSpec('H', 8, 'h', 7, false),
    ],
    fixed: [
      fitSpec('H', 7, 'js', 6, true),
      fitSpec('H', 7, 'n', 6, false),
    ],
  },
  // Bảng 4.11 — Lắp ghép theo đường kính định tâm d
  d: {
    sliding: [
      fitSpec('H', 7, 'f', 7, true),
      fitSpec('H', 7, 'g', 6, true),
      fitSpec('H', 7, 'e', 8, false),
      fitSpec('H', 6, 'g', 5, false),
      fitSpec('H', 8, 'e', 8, false),
    ],
    fixed: [
      fitSpec('H', 7, 'js', 6, true),
      fitSpec('H', 7, 'js', 7, false),
      fitSpec('H', 7, 'h', 6, false),
      fitSpec('H', 7, 'h', 7, false),
      fitSpec('H', 7, 'n', 6, false),
      fitSpec('H', 6, 'js', 5, false),
    ],
  },
};

export const SPLINE_WIDTH_FIT_OPTIONS: Record<
  SplineCentering,
  Record<SplineAssemblyClass, readonly SplineFitSpec[]>
> = {
  // Bảng 4.10 — Lắp ghép theo chiều rộng b (khi định tâm theo D)
  D: {
    sliding: [
      fitSpec('F', 8, 'f', 8, true),
      fitSpec('F', 8, 'f', 7, true),
      fitSpec('D', 9, 'f', 7, false),
      fitSpec('F', 10, 'f', 7, false),
      fitSpec('D', 9, 'e', 8, false),
    ],
    fixed: [
      fitSpec('F', 8, 'js', 7, true),
      fitSpec('F', 8, 'h', 7, false),
      fitSpec('F', 8, 'h', 8, false),
      fitSpec('D', 9, 'js', 7, false),
      fitSpec('D', 9, 'h', 8, false),
    ],
  },
  // Bảng 4.12 — Lắp ghép theo chiều rộng b (khi định tâm theo d)
  d: {
    sliding: [
      fitSpec('D', 9, 'h', 9, true), // Exact Hình 4-6b textbook example
      fitSpec('F', 10, 'f', 9, true),
      fitSpec('D', 9, 'f', 8, false),
      fitSpec('F', 8, 'f', 8, false),
      fitSpec('D', 9, 'e', 8, false),
    ],
    fixed: [
      fitSpec('D', 9, 'js', 7, true),
      fitSpec('F', 10, 'js', 7, true),
      fitSpec('F', 8, 'js', 7, false),
      fitSpec('D', 9, 'k', 7, false),
      fitSpec('H', 8, 'h', 7, false),
      fitSpec('H', 8, 'js', 7, false),
    ],
  },
  // Bảng 4.13 — Lắp ghép theo chiều rộng b (khi định tâm theo b)
  b: {
    sliding: [
      fitSpec('D', 9, 'f', 8, true),
      fitSpec('D', 9, 'e', 8, true),
      fitSpec('D', 9, 'f', 9, true),
      fitSpec('F', 10, 'f', 8, true),
      fitSpec('F', 10, 'f', 9, true),
      fitSpec('F', 10, 'd', 9, true),
    ],
    fixed: [
      fitSpec('F', 8, 'js', 7, true),
      fitSpec('D', 9, 'js', 7, false),
      fitSpec('D', 9, 'h', 8, false),
      fitSpec('D', 9, 'h', 9, false),
      fitSpec('D', 9, 'k', 7, false),
      fitSpec('F', 10, 'js', 7, false),
    ],
  },
};

export interface SplineDimensionAnalysis {
  symbol: 'D' | 'd' | 'b';
  nominalMm: number;
  role: 'centering' | 'driving' | 'non_centering';
  /** Full ISO 286 fit when both hub & shaft zones are defined (D, b, or centering d) */
  fit: FitCalculationResult | null;
  /** Hub-only tolerance (used for non-centering minor diameter d: Hub H11, Shaft >= d1 per Bảng 4.14) */
  hubOnlyTolerance: ElementTolerance | null;
  /** Minimum shaft root relief diameter d1 when d is non-centering */
  shaftMinReliefMm?: number;
  /** Compact designation string (e.g. "H7/f7", "H12/a11", "H11") */
  designation: string;
}

export interface SplineCalculation {
  size: SplineSizeRow;
  centering: SplineCentering;
  assemblyClass: SplineAssemblyClass;
  majorD: SplineDimensionAnalysis;
  minorD: SplineDimensionAnalysis;
  widthB: SplineDimensionAnalysis;
  /** Available textbook options for interactive override */
  diameterFitOptions: readonly SplineFitSpec[];
  widthFitOptions: readonly SplineFitSpec[];
  selectedDiameterFitId: string | null;
  selectedWidthFitId: string;
  /** Exact TCVN 2324-78 / Hình 4-6b drawing designation */
  cadDesignation: string;
  /** Individual component designations */
  hubDesignation: string;
  shaftDesignation: string;
}

export function calculateStraightSpline(
  size: SplineSizeRow,
  centering: SplineCentering,
  assemblyClass: SplineAssemblyClass,
  overrideDiameterFitId?: string,
  overrideWidthFitId?: string,
): SplineCalculation {
  const widthFitOptions = SPLINE_WIDTH_FIT_OPTIONS[centering][assemblyClass];
  const widthSpec =
    widthFitOptions.find((o) => o.id === overrideWidthFitId) ?? widthFitOptions[0];

  const diameterFitOptions: readonly SplineFitSpec[] =
    centering === 'D' || centering === 'd'
      ? SPLINE_DIAMETER_FIT_OPTIONS[centering][assemblyClass]
      : [];

  const diameterSpec =
    diameterFitOptions.length > 0
      ? (diameterFitOptions.find((o) => o.id === overrideDiameterFitId) ?? diameterFitOptions[0])
      : null;

  // Width b is ALWAYS a mated fit (either driving or centering+driving)
  const bFit = calculateFit(
    size.b,
    widthSpec.holeLetter,
    widthSpec.holeGrade,
    widthSpec.shaftLetter,
    widthSpec.shaftGrade,
  );
  const widthB: SplineDimensionAnalysis = {
    symbol: 'b',
    nominalMm: size.b,
    role: centering === 'b' ? 'centering' : 'driving',
    fit: bFit,
    hubOnlyTolerance: null,
    designation: widthSpec.label,
  };

  let majorD: SplineDimensionAnalysis;
  let minorD: SplineDimensionAnalysis;

  if (centering === 'D' && diameterSpec) {
    // Centering on D (Bảng 4.9), d non-centering (Bảng 4.14: Hub H11, Shaft >= d1)
    const dMajorFit = calculateFit(
      size.D,
      diameterSpec.holeLetter,
      diameterSpec.holeGrade,
      diameterSpec.shaftLetter,
      diameterSpec.shaftGrade,
    );
    majorD = {
      symbol: 'D',
      nominalMm: size.D,
      role: 'centering',
      fit: dMajorFit,
      hubOnlyTolerance: null,
      designation: diameterSpec.label,
    };
    const dMinorHub = calculateHoleTolerance(size.d, 'H', 11);
    minorD = {
      symbol: 'd',
      nominalMm: size.d,
      role: 'non_centering',
      fit: null,
      hubOnlyTolerance: dMinorHub,
      shaftMinReliefMm: size.d1,
      designation: 'H11',
    };
  } else if (centering === 'd' && diameterSpec) {
    // Centering on d (Bảng 4.11), D non-centering (Bảng 4.14: H12/a11)
    const dMinorFit = calculateFit(
      size.d,
      diameterSpec.holeLetter,
      diameterSpec.holeGrade,
      diameterSpec.shaftLetter,
      diameterSpec.shaftGrade,
    );
    minorD = {
      symbol: 'd',
      nominalMm: size.d,
      role: 'centering',
      fit: dMinorFit,
      hubOnlyTolerance: null,
      designation: diameterSpec.label,
    };
    const dMajorFit = calculateFit(size.D, 'H', 12, 'a', 11);
    majorD = {
      symbol: 'D',
      nominalMm: size.D,
      role: 'non_centering',
      fit: dMajorFit,
      hubOnlyTolerance: null,
      designation: 'H12/a11',
    };
  } else {
    // Centering on b (Bảng 4.13), D non-centering (H12/a11), d non-centering (Hub H11, Shaft >= d1)
    const dMajorFit = calculateFit(size.D, 'H', 12, 'a', 11);
    majorD = {
      symbol: 'D',
      nominalMm: size.D,
      role: 'non_centering',
      fit: dMajorFit,
      hubOnlyTolerance: null,
      designation: 'H12/a11',
    };
    const dMinorHub = calculateHoleTolerance(size.d, 'H', 11);
    minorD = {
      symbol: 'd',
      nominalMm: size.d,
      role: 'non_centering',
      fit: null,
      hubOnlyTolerance: dMinorHub,
      shaftMinReliefMm: size.d1,
      designation: 'H11',
    };
  }

  // Exact TCVN 2324-78 / Hình 4-6b designation:
  // e.g. "d - 8 × 36 H7/f7 × 40 H12/a11 × 7 D9/h9"
  const cadDesignation = `${centering} - ${size.z} × ${size.d} ${minorD.designation} × ${size.D} ${majorD.designation} × ${size.b} ${widthB.designation}`;

  const dHubZone = minorD.fit ? minorD.fit.hole.designation : (minorD.hubOnlyTolerance?.designation ?? 'H11');
  const dShaftZone = minorD.fit ? minorD.fit.shaft.designation : `≥${size.d1}`;
  const DHoleZone = majorD.fit ? majorD.fit.hole.designation : 'H12';
  const DShaftZone = majorD.fit ? majorD.fit.shaft.designation : 'a11';
  const bHubZone = widthB.fit ? widthB.fit.hole.designation : widthSpec.label.split('/')[0];
  const bShaftZone = widthB.fit ? widthB.fit.shaft.designation : widthSpec.label.split('/')[1];

  const hubDesignation = `${centering} - ${size.z} × ${size.d} ${dHubZone} × ${size.D} ${DHoleZone} × ${size.b} ${bHubZone}`;
  const shaftDesignation = `${centering} - ${size.z} × ${size.d} (${dShaftZone}) × ${size.D} ${DShaftZone} × ${size.b} ${bShaftZone}`;

  return {
    size,
    centering,
    assemblyClass,
    majorD,
    minorD,
    widthB,
    diameterFitOptions,
    widthFitOptions,
    selectedDiameterFitId: diameterSpec ? diameterSpec.id : null,
    selectedWidthFitId: widthSpec.id,
    cadDesignation,
    hubDesignation,
    shaftDesignation,
  };
}
