/**
 * Pure mathematical shape functions & violation checks for Phase 1 GD&T Form Tolerances
 * (ISO 1101 / ASME Y14.5): Flatness, Straightness, Circularity, Cylindricity.
 *
 * Every shape function is strictly normalized to [-1, +1] so that multiplying by (e / 2)
 * guarantees an exact peak-to-valley form error of `e` (mm) centered inside ±(t / 2).
 */

export type GdtFormType = 'flatness' | 'straightness' | 'circularity' | 'cylindricity';

export interface GdtSymbolMeta {
  id: GdtFormType;
  symbol: string;
  isoCode: string;
  defaultCameraPos: [number, number, number];
}

export const GDT_FORM_SYMBOLS: GdtSymbolMeta[] = [
  {
    id: 'flatness',
    symbol: '⏥',
    isoCode: 'ISO 1101 · 17.1',
    defaultCameraPos: [4.6, 3.1, 4.6],
  },
  {
    id: 'straightness',
    symbol: '⎯',
    isoCode: 'ISO 1101 · 17.2',
    defaultCameraPos: [3.2, 2.3, 4.8],
  },
  {
    id: 'circularity',
    symbol: '○',
    isoCode: 'ISO 1101 · 17.3',
    defaultCameraPos: [2.8, 1.9, 4.7],
  },
  {
    id: 'cylindricity',
    symbol: '⌭',
    isoCode: 'ISO 1101 · 17.4',
    defaultCameraPos: [4.1, 2.4, 4.5],
  },
];

/**
 * Evaluate raw Flatness wave/saddle height at normalized coords u, v in [-1, 1].
 */
export function rawFlatnessShape(u: number, v: number): number {
  return (
    0.65 * Math.sin(Math.PI * u) * Math.cos(Math.PI * v * 0.85) +
    0.35 * Math.cos(1.35 * Math.PI * u - 0.65 * Math.PI * v)
  );
}

/**
 * Evaluate raw Straightness axial wave at normalized x in [-1, 1].
 */
export function rawStraightnessShape(xNorm: number): number {
  return 0.72 * Math.sin(1.45 * Math.PI * xNorm) + 0.28 * Math.cos(Math.PI * xNorm);
}

/**
 * Circularity 3-lobe profile strictly in [-1, +1]: cos(3*theta).
 */
export function normalizedCircularityShape(theta: number): number {
  return Math.cos(3 * theta);
}

/**
 * Raw Cylindricity combined 3-lobe roundness + axial wave/taper at (theta, zNorm in [-1, 1]).
 */
export function rawCylindricityShape(theta: number, zNorm: number): number {
  return 0.6 * Math.cos(3 * theta) + 0.4 * Math.sin(Math.PI * zNorm);
}

/**
 * Normalize an arbitrary array of sample values so min = -1 and max = +1 (centered at 0).
 */
export function normalizeFieldToUnit(values: Float32Array): Float32Array {
  let minVal = Infinity;
  let maxVal = -Infinity;
  for (let i = 0; i < values.length; i++) {
    if (values[i] < minVal) minVal = values[i];
    if (values[i] > maxVal) maxVal = values[i];
  }
  const mid = (maxVal + minVal) / 2;
  const halfSpan = (maxVal - minVal) / 2;
  const out = new Float32Array(values.length);
  if (halfSpan < 1e-9) return out;
  for (let i = 0; i < values.length; i++) {
    out[i] = (values[i] - mid) / halfSpan;
  }
  return out;
}

/**
 * True when actual form error e is within tolerance t (with floating-point guard).
 */
export function isGdtFormPass(errorMm: number, toleranceMm: number): boolean {
  return errorMm <= toleranceMm + 1e-6;
}

/**
 * True when a point's signed surface deviation exceeds half the tolerance zone width (±t/2).
 */
export function isPointOutOfZone(signedOffsetMm: number, toleranceMm: number): boolean {
  return Math.abs(signedOffsetMm) > toleranceMm / 2 + 1e-5;
}
