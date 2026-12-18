/**
 * ISO 2768-1:1989 (TCVN 2263-1:2007) General Tolerances Engine
 * Tolerance classes: f (fine), m (medium), c (coarse), v (very coarse)
 * Covers:
 *  - Table 1: Linear dimensions (0.5 mm to 4000 mm)
 *  - Table 2: External radii and chamfer heights (0.5 mm and above)
 *  - Table 3: Angular dimensions (based on length of shorter side)
 */

export type Iso2768Class = 'f' | 'm' | 'c' | 'v';
export type Iso2768Category = 'linear' | 'chamfer' | 'angular';

export interface LinearRow {
  id: string;
  label: string;
  min: number;
  max: number;
  f: number | null; // ± mm
  m: number | null;
  c: number | null;
  v: number | null;
}

export interface AngularRow {
  id: string;
  label: string;
  min: number;
  max: number;
  f: string; // e.g. "±1°"
  m: string;
  c: string;
  v: string;
}

export const ISO2768_LINEAR_TABLE: LinearRow[] = [
  { id: '0.5-3', label: '0.5 – 3 mm', min: 0.5, max: 3, f: 0.05, m: 0.1, c: 0.2, v: null },
  { id: '3-6', label: '>3 – 6 mm', min: 3, max: 6, f: 0.05, m: 0.1, c: 0.3, v: 0.5 },
  { id: '6-30', label: '>6 – 30 mm', min: 6, max: 30, f: 0.1, m: 0.2, c: 0.5, v: 1.0 },
  { id: '30-120', label: '>30 – 120 mm', min: 30, max: 120, f: 0.15, m: 0.3, c: 0.8, v: 1.5 },
  { id: '120-400', label: '>120 – 400 mm', min: 120, max: 400, f: 0.2, m: 0.5, c: 1.2, v: 2.5 },
  { id: '400-1000', label: '>400 – 1000 mm', min: 400, max: 1000, f: 0.3, m: 0.8, c: 2.0, v: 4.0 },
  { id: '1000-2000', label: '>1000 – 2000 mm', min: 1000, max: 2000, f: 0.5, m: 1.2, c: 3.0, v: 6.0 },
  { id: '2000-4000', label: '>2000 – 4000 mm', min: 2000, max: 4000, f: null, m: 2.0, c: 4.0, v: 8.0 },
];

export const ISO2768_CHAMFER_TABLE: LinearRow[] = [
  { id: '0.5-3', label: '0.5 – 3 mm', min: 0.5, max: 3, f: 0.2, m: 0.2, c: 0.4, v: 0.4 },
  { id: '3-6', label: '>3 – 6 mm', min: 3, max: 6, f: 0.5, m: 0.5, c: 1.0, v: 1.0 },
  { id: '>6', label: '>6 mm', min: 6, max: Infinity, f: 1.0, m: 1.0, c: 2.0, v: 2.0 },
];

export const ISO2768_ANGULAR_TABLE: AngularRow[] = [
  { id: '0-10', label: '≤ 10 mm', min: 0, max: 10, f: '±1°', m: '±1°', c: '±1°30′', v: '±3°' },
  { id: '10-50', label: '>10 – 50 mm', min: 10, max: 50, f: '±0°30′', m: '±0°30′', c: '±1°', v: '±2°' },
  { id: '50-120', label: '>50 – 120 mm', min: 50, max: 120, f: '±0°20′', m: '±0°20′', c: '±0°30′', v: '±1°' },
  { id: '120-400', label: '>120 – 400 mm', min: 120, max: 400, f: '±0°10′', m: '±0°10′', c: '±0°15′', v: '±0°30′' },
  { id: '>400', label: '>400 mm', min: 400, max: Infinity, f: '±0°5′', m: '±0°5′', c: '±0°10′', v: '±0°20′' },
];

export function lookupLinearTolerance(
  valueMm: number,
  tolClass: Iso2768Class,
): { row: LinearRow | null; deviationMm: number | null; outOfRange: boolean } {
  if (!Number.isFinite(valueMm) || valueMm < 0.5 || valueMm > 4000) {
    return { row: null, deviationMm: null, outOfRange: true };
  }
  const row =
    ISO2768_LINEAR_TABLE.find((r, i) => (i === 0 ? valueMm >= r.min && valueMm <= r.max : valueMm > r.min && valueMm <= r.max)) ??
    null;
  return {
    row,
    deviationMm: row ? row[tolClass] : null,
    outOfRange: row === null,
  };
}

export function lookupChamferTolerance(
  valueMm: number,
  tolClass: Iso2768Class,
): { row: LinearRow | null; deviationMm: number | null; outOfRange: boolean } {
  if (!Number.isFinite(valueMm) || valueMm < 0.5) {
    return { row: null, deviationMm: null, outOfRange: true };
  }
  const row =
    ISO2768_CHAMFER_TABLE.find((r, i) => (i === 0 ? valueMm >= r.min && valueMm <= r.max : valueMm > r.min && valueMm <= r.max)) ??
    null;
  return {
    row,
    deviationMm: row ? row[tolClass] : null,
    outOfRange: row === null,
  };
}

export function lookupAngularTolerance(
  shorterSideMm: number,
  tolClass: Iso2768Class,
): { row: AngularRow | null; deviationStr: string | null; outOfRange: boolean } {
  if (!Number.isFinite(shorterSideMm) || shorterSideMm <= 0) {
    return { row: null, deviationStr: null, outOfRange: true };
  }
  const row =
    ISO2768_ANGULAR_TABLE.find((r, i) => (i === 0 ? shorterSideMm > r.min && shorterSideMm <= r.max : shorterSideMm > r.min && shorterSideMm <= r.max)) ??
    null;
  return {
    row,
    deviationStr: row ? row[tolClass] : null,
    outOfRange: row === null,
  };
}
