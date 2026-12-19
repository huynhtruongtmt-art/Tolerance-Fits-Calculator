/**
 * Pure mathematical shape functions & violation checks for GD&T 3D Tolerances
 * (ISO 1101 / ASME Y14.5):
 *   - Phase 1 (Form): Flatness, Straightness, Circularity, Cylindricity
 *   - Phase 2 (Profile): Profile of a Line, Profile of a Surface
 *
 * Every deformation field is strictly normalized to [-1, +1] so that multiplying by (e / 2)
 * guarantees an exact peak-to-valley error of `e` (mm) centered inside ±(t / 2).
 */

export type GdtCategory = 'form' | 'profile' | 'orientation' | 'location' | 'runout';

export type GdtDatumMode = 'none' | 'optional' | 'required';

export type GdtFormType =
  | 'flatness'
  | 'straightness'
  | 'circularity'
  | 'cylindricity'
  | 'profileLine'
  | 'profileSurface'
  | 'parallelism'
  | 'perpendicularity'
  | 'angularity'
  | 'position'
  | 'concentricity'
  | 'symmetry'
  | 'circularRunout'
  | 'totalRunout';

export interface GdtSymbolMeta {
  id: GdtFormType;
  category: GdtCategory;
  symbol: string;
  isoCode: string;
  datumMode: GdtDatumMode;
  supportsDatum: boolean;
  /** True when the tolerance zone is cylindrical (prepends ∅ before t in FCF) */
  hasDiameterZone: boolean;
  /** Ordered datum reference letters shown when datum is active/required (e.g. ['A'] or ['A','B','C']) */
  datums: string[];
  defaultCameraPos: [number, number, number];
}

export const GDT_FORM_SYMBOLS: GdtSymbolMeta[] = [
  {
    id: 'flatness',
    category: 'form',
    symbol: '⏥',
    isoCode: 'ISO 1101 · 17.1',
    datumMode: 'none',
    supportsDatum: false,
    hasDiameterZone: false,
    datums: [],
    defaultCameraPos: [4.6, 3.1, 4.6],
  },
  {
    id: 'straightness',
    category: 'form',
    symbol: '⎯',
    isoCode: 'ISO 1101 · 17.2',
    datumMode: 'none',
    supportsDatum: false,
    hasDiameterZone: false,
    datums: [],
    defaultCameraPos: [3.2, 2.3, 4.8],
  },
  {
    id: 'circularity',
    category: 'form',
    symbol: '○',
    isoCode: 'ISO 1101 · 17.3',
    datumMode: 'none',
    supportsDatum: false,
    hasDiameterZone: false,
    datums: [],
    defaultCameraPos: [2.8, 1.9, 4.7],
  },
  {
    id: 'cylindricity',
    category: 'form',
    symbol: '⌭',
    isoCode: 'ISO 1101 · 17.4',
    datumMode: 'none',
    supportsDatum: false,
    hasDiameterZone: false,
    datums: [],
    defaultCameraPos: [4.1, 2.4, 4.5],
  },
];

export const GDT_PROFILE_SYMBOLS: GdtSymbolMeta[] = [
  {
    id: 'profileLine',
    category: 'profile',
    symbol: '⌒',
    isoCode: 'ISO 1101 · 17.5',
    datumMode: 'optional',
    supportsDatum: true,
    hasDiameterZone: false,
    datums: ['A'],
    defaultCameraPos: [2.6, 2.2, 5.1],
  },
  {
    id: 'profileSurface',
    category: 'profile',
    symbol: '⌓',
    isoCode: 'ISO 1101 · 17.6',
    datumMode: 'optional',
    supportsDatum: true,
    hasDiameterZone: false,
    datums: ['A'],
    defaultCameraPos: [4.7, 3.1, 4.7],
  },
];

export const GDT_ORIENTATION_SYMBOLS: GdtSymbolMeta[] = [
  {
    id: 'parallelism',
    category: 'orientation',
    symbol: '∥',
    isoCode: 'ISO 1101 · 17.7',
    datumMode: 'required',
    supportsDatum: true,
    hasDiameterZone: false,
    datums: ['A'],
    defaultCameraPos: [4.6, 3.0, 4.7],
  },
  {
    id: 'perpendicularity',
    category: 'orientation',
    symbol: '⊥',
    isoCode: 'ISO 1101 · 17.8',
    datumMode: 'required',
    supportsDatum: true,
    hasDiameterZone: false,
    datums: ['A'],
    defaultCameraPos: [4.5, 2.8, 4.9],
  },
  {
    id: 'angularity',
    category: 'orientation',
    symbol: '∠',
    isoCode: 'ISO 1101 · 17.9',
    datumMode: 'required',
    supportsDatum: true,
    hasDiameterZone: false,
    datums: ['A'],
    defaultCameraPos: [4.3, 2.6, 5.0],
  },
];

export const GDT_LOCATION_SYMBOLS: GdtSymbolMeta[] = [
  {
    id: 'position',
    category: 'location',
    symbol: '⌖',
    isoCode: 'ISO 1101 · 17.10',
    datumMode: 'required',
    supportsDatum: true,
    hasDiameterZone: true,
    datums: ['A', 'B', 'C'],
    defaultCameraPos: [4.5, 3.5, 4.8],
  },
  {
    id: 'concentricity',
    category: 'location',
    symbol: '◎',
    isoCode: 'ISO 1101 · 17.11',
    datumMode: 'required',
    supportsDatum: true,
    hasDiameterZone: true,
    datums: ['A'],
    defaultCameraPos: [3.8, 2.2, 4.9],
  },
  {
    id: 'symmetry',
    category: 'location',
    symbol: '⌯',
    isoCode: 'ISO 1101 · 17.12',
    datumMode: 'required',
    supportsDatum: true,
    hasDiameterZone: false,
    datums: ['A'],
    defaultCameraPos: [4.2, 3.0, 4.8],
  },
];

export const GDT_RUNOUT_SYMBOLS: GdtSymbolMeta[] = [
  {
    id: 'circularRunout',
    category: 'runout',
    symbol: '↗',
    isoCode: 'ISO 1101 · 17.13',
    datumMode: 'required',
    supportsDatum: true,
    hasDiameterZone: false,
    datums: ['A'],
    defaultCameraPos: [3.8, 2.6, 6.4],
  },
  {
    id: 'totalRunout',
    category: 'runout',
    symbol: '⌰',
    isoCode: 'ISO 1101 · 17.14',
    datumMode: 'required',
    supportsDatum: true,
    hasDiameterZone: false,
    datums: ['A'],
    defaultCameraPos: [4.1, 2.7, 6.5],
  },
];

export const ALL_GDT_SYMBOLS: GdtSymbolMeta[] = [
  ...GDT_FORM_SYMBOLS,
  ...GDT_PROFILE_SYMBOLS,
  ...GDT_ORIENTATION_SYMBOLS,
  ...GDT_LOCATION_SYMBOLS,
  ...GDT_RUNOUT_SYMBOLS,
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
 * True theoretical 2D cam/S-curve profile height y(x) for Profile of a Line (x in [-halfW, +halfW]).
 */
export function trueProfileLineY(x: number, halfW: number): number {
  const u = x / halfW; // [-1, 1]
  return 0.48 + 0.34 * Math.cos(Math.PI * u * 0.65) + 0.26 * Math.sin(Math.PI * u);
}

/**
 * Exact upward-pointing 2D unit normal (nx, ny) for the theoretical Profile of a Line curve.
 */
export function trueProfileLineNormal(x: number, halfW: number): [number, number] {
  const u = x / halfW;
  const dydu =
    -0.34 * (Math.PI * 0.65) * Math.sin(Math.PI * u * 0.65) +
    0.26 * Math.PI * Math.cos(Math.PI * u);
  const dydx = dydu / halfW;
  const len = Math.hypot(-dydx, 1);
  return [-dydx / len, 1 / len];
}

/**
 * Raw Profile of a Line deviation along normalized u in [-1, 1].
 */
export function rawProfileLineError(u: number): number {
  return 0.68 * Math.sin(2.0 * Math.PI * u) + 0.32 * Math.cos(1.5 * Math.PI * u);
}

/**
 * True theoretical doubly-curved 3D sculpted contour height y(x, z) for Profile of a Surface.
 */
export function trueProfileSurfaceY(
  x: number,
  z: number,
  halfW: number,
  halfD: number,
): number {
  const u = x / halfW;
  const v = z / halfD;
  return (
    0.42 +
    0.38 * Math.cos(Math.PI * u * 0.5) * Math.cos(Math.PI * v * 0.45) +
    0.22 * Math.sin(Math.PI * u * 0.85)
  );
}

/**
 * Exact upward-pointing 3D unit normal (nx, ny, nz) for the theoretical Profile of a Surface.
 */
export function trueProfileSurfaceNormal(
  x: number,
  z: number,
  halfW: number,
  halfD: number,
): [number, number, number] {
  const u = x / halfW;
  const v = z / halfD;
  const dydu =
    -0.38 * (Math.PI * 0.5) * Math.sin(Math.PI * u * 0.5) * Math.cos(Math.PI * v * 0.45) +
    0.22 * (Math.PI * 0.85) * Math.cos(Math.PI * u * 0.85);
  const dydv =
    -0.38 * (Math.PI * 0.45) * Math.cos(Math.PI * u * 0.5) * Math.sin(Math.PI * v * 0.45);
  const dydx = dydu / halfW;
  const dydz = dydv / halfD;
  const len = Math.hypot(-dydx, 1, -dydz);
  return [-dydx / len, 1 / len, -dydz / len];
}

/**
 * Raw Profile of a Surface deviation along normalized u, v in [-1, 1].
 */
export function rawProfileSurfaceError(u: number, v: number): number {
  return (
    0.62 * Math.sin(1.4 * Math.PI * u) * Math.cos(Math.PI * v * 0.85) +
    0.38 * Math.cos(1.1 * Math.PI * u + 0.8 * Math.PI * v)
  );
}

/**
 * Raw Parallelism shape: dominant linear slope along u in [-1, 1] + subtle flatness wave.
 */
export function rawParallelismShape(u: number, v: number): number {
  return 0.84 * u + 0.16 * Math.sin(Math.PI * u) * Math.cos(Math.PI * v * 0.8);
}

/**
 * Raw Perpendicularity shape: vertical wall lean along height vNorm in [-1, 1] + subtle wave.
 */
export function rawPerpendicularityShape(vNorm: number, uNorm: number): number {
  return 0.9 * vNorm + 0.1 * Math.sin(Math.PI * vNorm) * Math.cos(Math.PI * uNorm * 0.8);
}

/**
 * Raw Angularity shape: 45° wedge face angular tilt along slope sNorm in [-1, 1] + subtle wave.
 */
export function rawAngularityShape(sNorm: number, vNorm: number): number {
  return 0.92 * sNorm + 0.08 * Math.sin(Math.PI * sNorm) * Math.cos(Math.PI * vNorm * 0.8);
}

/**
 * Position (⌖): radial offset (mm) along normalized axis height yNorm in [-1, +1]
 * such that max radial offset at top (yNorm = +1) is e/2 => diametral error = 2 * rMax = e.
 */
export function positionRadialOffsetMm(yNorm: number, errorMm: number): number {
  return (errorMm / 2) * (0.72 + 0.28 * yNorm);
}

/**
 * Concentricity (◎): 2D radial eccentricity vector (dyMm, dzMm) of derived median points
 * along normalized journal position sNorm in [-1, +1]; max radial distance = e/2 (diametral error = e).
 */
export function concentricityMedianOffsetMm(
  sNorm: number,
  errorMm: number,
): { dyMm: number; dzMm: number; radialMm: number } {
  const rBase = (errorMm / 2) * (0.76 + 0.24 * Math.cos(Math.PI * sNorm * 0.65));
  const scatterAngle = 0.28 * Math.sin(Math.PI * sNorm * 1.5);
  const dyMm = rBase * Math.cos(scatterAngle);
  const dzMm = rBase * Math.sin(scatterAngle);
  return { dyMm, dzMm, radialMm: Math.hypot(dyMm, dzMm) };
}

/**
 * Symmetry (⌯): signed lateral offset (mm) of slot derived median plane at (uNorm, vNorm in [-1, +1]);
 * max offset at (u=+1, v=+1) is e/2 => total symmetry error = 2 * max(|δ|) = e.
 */
export function symmetryMedianOffsetMm(uNorm: number, vNorm: number, errorMm: number): number {
  return (errorMm / 2) * (0.78 + 0.16 * uNorm + 0.06 * vNorm);
}

/**
 * Circular Runout (↗): exact radial deviation (mm) around Datum Axis A at local angle thetaLocal.
 * Combines eccentricity (cos θ) + ovality (cos 2θ), analytically normalized to [-1, +1]
 * so peak-to-valley FIM / TIR over 360° equals exact `errorMm`.
 */
export function circularRunoutOffsetMm(thetaLocal: number, errorMm: number): number {
  const raw = 0.72 * Math.cos(thetaLocal) + 0.28 * Math.cos(2 * thetaLocal);
  // Exact extrema: max = +1.0 at cosθ = 1; min = -0.51142857 at cosθ = -9/14
  const minVal = -0.5114285714285715;
  const maxVal = 1.0;
  const norm = (raw - (maxVal + minVal) / 2) / ((maxVal - minVal) / 2);
  return (errorMm / 2) * norm;
}

/**
 * Total Runout (⌰): exact radial deviation (mm) across full cylinder at (thetaLocal, xNorm in [-1, 1]).
 * Combines eccentricity + ovality + axial taper, analytically normalized to [-1, +1]
 * so full-surface FIM / TIR equals exact `errorMm`.
 */
export function totalRunoutOffsetMm(thetaLocal: number, xNorm: number, errorMm: number): number {
  const raw = 0.5 * Math.cos(thetaLocal) + 0.2 * Math.cos(2 * thetaLocal) + 0.3 * xNorm;
  // Exact extrema: max = +1.0 at (cosθ = 1, xNorm = +1); min = -0.65625 at (cosθ = -0.625, xNorm = -1)
  const minVal = -0.65625;
  const maxVal = 1.0;
  const norm = (raw - (maxVal + minVal) / 2) / ((maxVal - minVal) / 2);
  return (errorMm / 2) * norm;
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
 * True when actual error e is within tolerance t (with floating-point guard).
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
