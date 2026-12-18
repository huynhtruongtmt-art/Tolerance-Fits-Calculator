/**
 * ISO 286-1:2010 / ISO 286-2:2010 & TCVN 2244-99 Calculation Engine
 * Nominal diameter range: 1 mm to 3150 mm
 * Tolerance grades: IT1 to IT18
 * Fundamental deviations:
 *   Holes:  A, B, C, CD, D, E, EF, F, FG, G, H, JS, J, K, M, N, P, R, S, T, U, V, X, Y, Z, ZA, ZB, ZC
 *   Shafts: a, b, c, cd, d, e, ef, f, fg, g, h, js, j, k, m, n, p, r, s, t, u, v, x, y, z, za, zb, zc
 */

export const HOLE_LETTERS = [
  'A', 'B', 'C', 'CD', 'D', 'E', 'EF', 'F', 'FG', 'G', 'H',
  'JS', 'J', 'K', 'M', 'N', 'P', 'R', 'S', 'T', 'U', 'V',
  'X', 'Y', 'Z', 'ZA', 'ZB', 'ZC',
] as const;

export const SHAFT_LETTERS = [
  'a', 'b', 'c', 'cd', 'd', 'e', 'ef', 'f', 'fg', 'g', 'h',
  'js', 'j', 'k', 'm', 'n', 'p', 'r', 's', 't', 'u', 'v',
  'x', 'y', 'z', 'za', 'zb', 'zc',
] as const;

export type HoleLetter = (typeof HOLE_LETTERS)[number];
export type ShaftLetter = (typeof SHAFT_LETTERS)[number];

export const IT_GRADES = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18,
] as const;

export type ITGrade = (typeof IT_GRADES)[number];
export type FitBasis = 'hole' | 'shaft';
export type FitSystemState = 'hole' | 'shaft' | 'custom';
export type FitType = 'clearance' | 'transition' | 'interference';

export interface MainStep {
  index: number;
  min: number; // exclusive except index 0 (1 <= D <= 3)
  max: number; // inclusive
  label: string;
  geometricMean: number;
  factorValue: number; // i (µm) for D <= 500, I (µm) for D > 500
  factorSymbol: 'i' | 'I';
}

export interface SubStep {
  index: number;
  mainIndex: number;
  min: number;
  max: number;
  geometricMean: number;
}

export interface ElementTolerance {
  kind: 'hole' | 'shaft';
  letter: string;
  grade: ITGrade;
  designation: string; // e.g. "H7", "g6"
  nominalMm: number;
  itUm: number; // TD or Td in µm
  upperUm: number; // ES or es in µm
  lowerUm: number; // EI or ei in µm
  maxMm: number; // Dmax or dmax in mm
  minMm: number; // Dmin or dmin in mm
  meanMm: number;
  deltaAppliedUm: number; // non-zero if Δ rule applied
  isStandardDefined: boolean;
  warningKey?: string;
}

export interface TransitionProbabilityResult {
  /** Mean clearance Sm = (Smax - Nmax) / 2 (µm) */
  meanClearanceUm: number;
  /** Hole standard deviation σD = TD / 6 (µm) */
  holeSigmaUm: number;
  /** Shaft standard deviation σd = Td / 6 (µm) */
  shaftSigmaUm: number;
  /** Combined fit standard deviation σS = sqrt(σD² + σd²) (µm) */
  sigmaFitUm: number;
  /** Z-score at zero clearance: z = Sm / σS */
  zScore: number;
  /** Probability of Clearance Fit (S > 0) in percent [0..100] */
  clearanceProbabilityPct: number;
  /** Probability of Interference Fit (S < 0) in percent [0..100] */
  interferenceProbabilityPct: number;
  /** Statistical probable maximum clearance Smax,p = Sm + 3·σS (µm) */
  probableMaxClearanceUm: number;
  /** Statistical probable maximum interference Nmax,p = 3·σS - Sm (µm) */
  probableMaxInterferenceUm: number;
}

export type MeasurementStatus = 'pass' | 'undersize' | 'oversize';

export interface MeasuredEvaluation {
  kind: 'hole' | 'shaft';
  measuredMm: number;
  /** Measured deviation relative to nominal size: (measuredMm - nominalMm) * 1000 (µm) */
  deviationFromNominalUm: number;
  status: MeasurementStatus;
  /**
   * Signed deviation from the nearest violated limit (µm):
   *  - oversize: positive excess above max limit (> 0)
   *  - undersize: negative deficit below min limit (< 0)
   *  - pass: positive margin to nearest limit (>= 0)
   */
  limitOffsetUm: number;
  limitOffsetMm: number;
}

export interface ActualFitEvaluation {
  holeMeasuredMm: number;
  shaftMeasuredMm: number;
  /** Signed actual clearance S_actual = D_meas - d_meas in µm (>0 clearance, <0 interference) */
  actualClearanceUm: number;
  actualClearanceMm: number;
  kind: 'clearance' | 'interference' | 'zero';
}

export type AssemblyTier = 'hand' | 'mallet' | 'press' | 'shrink';
export type MachiningTier = 'ultra_precision' | 'grinding' | 'fine_cnc' | 'standard' | 'rough';

export interface ManufacturingGuidance {
  assemblyTier: AssemblyTier;
  isHeavyShrink: boolean;
  tightestGrade: ITGrade;
  drivingElement: 'hole' | 'shaft' | 'both';
  machiningTier: MachiningTier;
  showPrecisionWarning: boolean;
}

export interface FitCalculationResult {
  nominalMm: number;
  mainStep: MainStep;
  hole: ElementTolerance;
  shaft: ElementTolerance;
  fitType: FitType;
  /** Signed clearance values: S_max = ES - ei, S_min = EI - es (positive = clearance, negative = interference) */
  sMaxSignedUm: number;
  sMinSignedUm: number;
  /** Positive clearance magnitudes (only present when clearance exists) */
  clearanceMaxUm: number | null;
  clearanceMinUm: number | null;
  /** Positive interference magnitudes (only present when interference exists) */
  interferenceMaxUm: number | null;
  interferenceMinUm: number | null;
  /** Fit tolerance Tf = TD + Td = S_max - S_min */
  fitToleranceUm: number;
  /** 6σ statistical analysis (populated only for Transition Fits where Smax > 0 and Nmax > 0) */
  transitionProbability: TransitionProbabilityResult | null;
  /** Assembly tier (hand/mallet/press/shrink) and IT-grade machining capability guidance */
  manufacturingGuidance: ManufacturingGuidance;
  fitDesignation: string; // e.g. "Ø50 H7/g6"
  holeCalloutMm: string; // e.g. "Ø50 H7 (+0.025 / 0)"
  shaftCalloutMm: string; // e.g. "Ø50 g6 (-0.009 / -0.025)"
  holeCalloutUm: string; // e.g. "Ø50 H7 (+25 / 0 µm)"
  shaftCalloutUm: string; // e.g. "Ø50 g6 (-9 / -25 µm)"
  workshopNoteKey: WorkshopNoteKey;
}

export type WorkshopNoteKey =
  | 'loose_running'
  | 'free_running'
  | 'close_running'
  | 'sliding'
  | 'locational_clearance'
  | 'locational_transition_loose'
  | 'locational_transition_tight'
  | 'locational_interference'
  | 'medium_drive'
  | 'force_fit'
  | 'generic_clearance'
  | 'generic_transition'
  | 'generic_interference';

export interface PreferredFitPreset {
  id: string;
  holeLetter: HoleLetter;
  holeGrade: ITGrade;
  shaftLetter: ShaftLetter;
  shaftGrade: ITGrade;
  basis: FitBasis;
  category: FitType;
  label: string;
  noteKey: WorkshopNoteKey;
}

export const HOLE_BASIS_PRESETS: PreferredFitPreset[] = [
  { id: 'H11/c11', holeLetter: 'H', holeGrade: 11, shaftLetter: 'c', shaftGrade: 11, basis: 'hole', category: 'clearance', label: 'H11/c11', noteKey: 'loose_running' },
  { id: 'H8/f7', holeLetter: 'H', holeGrade: 8, shaftLetter: 'f', shaftGrade: 7, basis: 'hole', category: 'clearance', label: 'H8/f7', noteKey: 'close_running' },
  { id: 'H7/g6', holeLetter: 'H', holeGrade: 7, shaftLetter: 'g', shaftGrade: 6, basis: 'hole', category: 'clearance', label: 'H7/g6', noteKey: 'sliding' },
  { id: 'H7/h6', holeLetter: 'H', holeGrade: 7, shaftLetter: 'h', shaftGrade: 6, basis: 'hole', category: 'clearance', label: 'H7/h6', noteKey: 'locational_clearance' },
  { id: 'H7/k6', holeLetter: 'H', holeGrade: 7, shaftLetter: 'k', shaftGrade: 6, basis: 'hole', category: 'transition', label: 'H7/k6', noteKey: 'locational_transition_loose' },
  { id: 'H7/m6', holeLetter: 'H', holeGrade: 7, shaftLetter: 'm', shaftGrade: 6, basis: 'hole', category: 'transition', label: 'H7/m6', noteKey: 'locational_transition_tight' },
  { id: 'H7/p6', holeLetter: 'H', holeGrade: 7, shaftLetter: 'p', shaftGrade: 6, basis: 'hole', category: 'interference', label: 'H7/p6', noteKey: 'locational_interference' },
];

export const SHAFT_BASIS_PRESETS: PreferredFitPreset[] = [
  { id: 'C11/h11', holeLetter: 'C', holeGrade: 11, shaftLetter: 'h', shaftGrade: 11, basis: 'shaft', category: 'clearance', label: 'C11/h11', noteKey: 'loose_running' },
  { id: 'F8/h7', holeLetter: 'F', holeGrade: 8, shaftLetter: 'h', shaftGrade: 7, basis: 'shaft', category: 'clearance', label: 'F8/h7', noteKey: 'close_running' },
  { id: 'G7/h6', holeLetter: 'G', holeGrade: 7, shaftLetter: 'h', shaftGrade: 6, basis: 'shaft', category: 'clearance', label: 'G7/h6', noteKey: 'sliding' },
  { id: 'H7/h6', holeLetter: 'H', holeGrade: 7, shaftLetter: 'h', shaftGrade: 6, basis: 'shaft', category: 'clearance', label: 'H7/h6', noteKey: 'locational_clearance' },
  { id: 'K7/h6', holeLetter: 'K', holeGrade: 7, shaftLetter: 'h', shaftGrade: 6, basis: 'shaft', category: 'transition', label: 'K7/h6', noteKey: 'locational_transition_loose' },
  { id: 'M7/h6', holeLetter: 'M', holeGrade: 7, shaftLetter: 'h', shaftGrade: 6, basis: 'shaft', category: 'transition', label: 'M7/h6', noteKey: 'locational_transition_tight' },
  { id: 'P7/h6', holeLetter: 'P', holeGrade: 7, shaftLetter: 'h', shaftGrade: 6, basis: 'shaft', category: 'interference', label: 'P7/h6', noteKey: 'locational_interference' },
];

// 21 ISO 286-1 main nominal diameter steps (1 mm to 3150 mm)
const MAIN_BOUNDS: ReadonlyArray<readonly [number, number]> = [
  [1, 3],
  [3, 6],
  [6, 10],
  [10, 18],
  [18, 30],
  [30, 50],
  [50, 80],
  [80, 120],
  [120, 180],
  [180, 250],
  [250, 315],
  [315, 400],
  [400, 500],
  [500, 630],
  [630, 800],
  [800, 1000],
  [1000, 1250],
  [1250, 1600],
  [1600, 2000],
  [2000, 2500],
  [2500, 3150],
];

// 32 ISO 286-1 fundamental deviation sub-steps (24 for <=500 mm, 8 for >500-3150 mm)
const SUB_BOUNDS: ReadonlyArray<readonly [number, number, number]> = [
  // [min, max, mainIndex]
  [1, 3, 0],
  [3, 6, 1],
  [6, 10, 2],
  [10, 14, 3],
  [14, 18, 3],
  [18, 24, 4],
  [24, 30, 4],
  [30, 40, 5],
  [40, 50, 5],
  [50, 65, 6],
  [65, 80, 6],
  [80, 100, 7],
  [100, 120, 7],
  [120, 140, 8],
  [140, 160, 8],
  [160, 180, 8],
  [180, 200, 9],
  [200, 225, 9],
  [225, 250, 9],
  [250, 280, 10],
  [280, 315, 10],
  [315, 355, 11],
  [355, 400, 11],
  [400, 450, 12],
  [450, 500, 12],
  // > 500 mm (8 main steps)
  [500, 630, 13],
  [630, 800, 14],
  [800, 1000, 15],
  [1000, 1250, 16],
  [1250, 1600, 17],
  [1600, 2000, 18],
  [2000, 2500, 19],
  [2500, 3150, 20],
];

/**
 * ISO 286-1 Standard Tolerance Factor:
 *   D <= 500 mm: i = 0.45 * cbrt(D) + 0.001 * D  (µm)
 *   D >  500 mm: I = 0.004 * D + 2.1             (µm)
 */
export function computeToleranceFactor(geometricMeanMm: number, isAbove500: boolean): { value: number; symbol: 'i' | 'I' } {
  if (!isAbove500) {
    return {
      value: 0.45 * Math.cbrt(geometricMeanMm) + 0.001 * geometricMeanMm,
      symbol: 'i',
    };
  }
  return {
    value: 0.004 * geometricMeanMm + 2.1,
    symbol: 'I',
  };
}

export const MAIN_STEPS: MainStep[] = MAIN_BOUNDS.map(([min, max], index) => {
  const gm = Math.sqrt(min * max);
  const isAbove500 = index >= 13;
  const factor = computeToleranceFactor(gm, isAbove500);
  return {
    index,
    min,
    max,
    label: index === 0 ? `${min}–${max} mm` : `>${min}–${max} mm`,
    geometricMean: gm,
    factorValue: factor.value,
    factorSymbol: factor.symbol,
  };
});

export const SUB_STEPS: SubStep[] = SUB_BOUNDS.map(([min, max, mainIndex], index) => ({
  index,
  mainIndex,
  min,
  max,
  geometricMean: Math.sqrt(min * max),
}));

/**
 * ISO 286-1 Table 1: Standard Tolerance Grades IT1–IT18 (in µm)
 * Strictly rounded per ISO 286-1:2010.
 * For D > 500 mm, ISO 286-1 formally standardizes IT6–IT18; IT1–IT5 entries are null in the
 * standard table and handled via ISO progression fallback with isStandardDefined = false.
 */
const IT_TABLE_UM: ReadonlyArray<ReadonlyArray<number | null>> = [
  // Index 0..17 correspond to IT1..IT18
  // 1–3
  [0.8, 1.2, 2, 3, 4, 6, 10, 14, 25, 40, 60, 100, 140, 250, 400, 600, 1000, 1400],
  // >3–6
  [1, 1.5, 2.5, 4, 5, 8, 12, 18, 30, 48, 75, 120, 180, 300, 480, 750, 1200, 1800],
  // >6–10
  [1, 1.5, 2.5, 4, 6, 9, 15, 22, 36, 58, 90, 150, 220, 360, 580, 900, 1500, 2200],
  // >10–18
  [1.2, 2, 3, 5, 8, 11, 18, 27, 43, 70, 110, 180, 270, 430, 700, 1100, 1800, 2700],
  // >18–30
  [1.5, 2.5, 4, 6, 9, 13, 21, 33, 52, 84, 130, 210, 330, 520, 840, 1300, 2100, 3300],
  // >30–50
  [1.5, 2.5, 4, 7, 11, 16, 25, 39, 62, 100, 160, 250, 390, 620, 1000, 1600, 2500, 3900],
  // >50–80
  [2, 3, 5, 8, 13, 19, 30, 46, 74, 120, 190, 300, 460, 740, 1200, 1900, 3000, 4600],
  // >80–120
  [2.5, 4, 6, 10, 15, 22, 35, 54, 87, 140, 220, 350, 540, 870, 1400, 2200, 3500, 5400],
  // >120–180
  [3.5, 5, 8, 12, 18, 25, 40, 63, 100, 160, 250, 400, 630, 1000, 1600, 2500, 4000, 6300],
  // >180–250
  [4.5, 7, 10, 14, 20, 29, 46, 72, 115, 185, 290, 460, 720, 1150, 1850, 2900, 4600, 7200],
  // >250–315
  [6, 8, 12, 16, 23, 32, 52, 81, 130, 210, 320, 520, 810, 1300, 2100, 3200, 5200, 8100],
  // >315–400
  [7, 9, 13, 18, 25, 36, 57, 89, 140, 230, 360, 570, 890, 1400, 2300, 3600, 5700, 8900],
  // >400–500
  [8, 10, 15, 20, 27, 40, 63, 97, 155, 250, 400, 630, 970, 1550, 2500, 4000, 6300, 9700],
  // >500–630
  [null, null, null, null, null, 44, 70, 110, 175, 280, 440, 700, 1100, 1750, 2800, 4400, 7000, 11000],
  // >630–800
  [null, null, null, null, null, 50, 80, 125, 200, 320, 500, 800, 1250, 2000, 3200, 5000, 8000, 12500],
  // >800–1000
  [null, null, null, null, null, 56, 90, 140, 230, 360, 560, 900, 1400, 2300, 3600, 5600, 9000, 14000],
  // >1000–1250
  [null, null, null, null, null, 66, 105, 165, 260, 420, 660, 1050, 1650, 2600, 4200, 6600, 10500, 16500],
  // >1250–1600
  [null, null, null, null, null, 78, 125, 195, 310, 500, 780, 1250, 1950, 3100, 5000, 7800, 12500, 19500],
  // >1600–2000
  [null, null, null, null, null, 92, 150, 230, 370, 600, 920, 1500, 2300, 3700, 6000, 9200, 15000, 23000],
  // >2000–2500
  [null, null, null, null, null, 110, 175, 280, 440, 700, 1100, 1750, 2800, 4400, 7000, 11000, 17500, 28000],
  // >2500–3150
  [null, null, null, null, null, 135, 210, 330, 540, 860, 1350, 2100, 3300, 5400, 8600, 13500, 21000, 33000],
];

/**
 * ISO 286-1 Table 2: Fundamental Deviations for Shafts (in µm)
 * 33 entries matching SUB_STEPS (indices 0..24 for <=500 mm, 25..32 for >500-3150 mm).
 * For a..h: upper deviation es (<= 0).
 * For k..zc: lower deviation ei (>= 0).
 * null means not standardized in ISO 286-1 Table 2 for that diameter step (formula fallback used).
 */
const SHAFT_FD_TABLE: Record<string, ReadonlyArray<number | null>> = {
  // Upper deviation es (negative)
  a: [
    -270, -270, -280, -290, -290, -300, -300, -310, -320, -340, -360, -380, -410,
    -460, -520, -580, -660, -740, -820, -920, -1050, -1200, -1350, -1500, -1650,
    null, null, null, null, null, null, null, null,
  ],
  b: [
    -140, -140, -150, -150, -150, -160, -160, -170, -180, -190, -200, -220, -240,
    -260, -280, -310, -340, -380, -420, -480, -540, -600, -680, -760, -840,
    null, null, null, null, null, null, null, null,
  ],
  c: [
    -60, -70, -80, -95, -95, -110, -110, -120, -130, -140, -150, -170, -180,
    -200, -210, -230, -240, -260, -280, -300, -330, -360, -400, -440, -480,
    null, null, null, null, null, null, null, null,
  ],
  cd: [
    -34, -46, -56, null, null, null, null, null, null, null, null, null, null,
    null, null, null, null, null, null, null, null, null, null, null, null,
    null, null, null, null, null, null, null, null,
  ],
  d: [
    -20, -30, -40, -50, -50, -65, -65, -80, -80, -100, -100, -120, -120,
    -145, -145, -145, -170, -170, -170, -190, -190, -210, -210, -230, -230,
    -260, -290, -320, -350, -390, -430, -480, -520,
  ],
  e: [
    -14, -20, -25, -32, -32, -40, -40, -50, -50, -60, -60, -72, -72,
    -85, -85, -85, -100, -100, -100, -110, -110, -125, -125, -135, -135,
    -145, -160, -170, -195, -220, -240, -260, -290,
  ],
  ef: [
    -10, -14, -18, null, null, null, null, null, null, null, null, null, null,
    null, null, null, null, null, null, null, null, null, null, null, null,
    null, null, null, null, null, null, null, null,
  ],
  f: [
    -6, -10, -13, -16, -16, -20, -20, -25, -25, -30, -30, -36, -36,
    -43, -43, -43, -50, -50, -50, -56, -56, -62, -62, -68, -68,
    -76, -80, -86, -98, -110, -120, -130, -145,
  ],
  fg: [
    -4, -6, -8, null, null, null, null, null, null, null, null, null, null,
    null, null, null, null, null, null, null, null, null, null, null, null,
    null, null, null, null, null, null, null, null,
  ],
  g: [
    -2, -4, -5, -6, -6, -7, -7, -9, -9, -10, -10, -12, -12,
    -14, -14, -14, -15, -15, -15, -17, -17, -18, -18, -20, -20,
    -22, -24, -26, -28, -30, -32, -34, -38,
  ],
  h: Array(33).fill(0),

  // Lower deviation ei (positive / zero)
  // k for IT4..IT7 (<=500 mm); for other grades and >500 mm, ei = 0
  k: [
    0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3,
    3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 5, 5,
    0, 0, 0, 0, 0, 0, 0, 0,
  ],
  m: [
    2, 4, 6, 7, 7, 8, 8, 9, 9, 11, 11, 13, 13,
    15, 15, 15, 17, 17, 17, 20, 20, 21, 21, 23, 23,
    26, 30, 34, 40, 48, 58, 68, 76,
  ],
  n: [
    4, 8, 10, 12, 12, 15, 15, 17, 17, 20, 20, 23, 23,
    27, 27, 27, 31, 31, 31, 34, 34, 37, 37, 40, 40,
    44, 50, 56, 66, 78, 92, 110, 135,
  ],
  p: [
    6, 12, 15, 18, 18, 22, 22, 26, 26, 32, 32, 37, 37,
    43, 43, 43, 50, 50, 50, 56, 56, 62, 62, 68, 68,
    78, 88, 100, 120, 140, 170, 195, 240,
  ],
  r: [
    10, 15, 19, 23, 23, 28, 28, 34, 34, 41, 43, 51, 54,
    63, 65, 68, 77, 80, 84, 94, 98, 108, 114, 126, 132,
    150, 175, 210, 250, 300, 370, 440, 550,
  ],
  s: [
    14, 19, 23, 28, 28, 35, 35, 43, 43, 53, 59, 71, 79,
    92, 100, 108, 122, 130, 140, 158, 170, 190, 208, 232, 252,
    280, 340, 430, 520, 640, 820, 1000, 1250,
  ],
  t: [
    null, null, null, null, null, null, 41, 48, 54, 66, 75, 91, 104,
    122, 134, 146, 166, 180, 196, 218, 240, 268, 294, 330, 360,
    400, 480, 600, 740, 920, 1150, 1450, 1800,
  ],
  u: [
    18, 23, 28, 33, 33, 41, 48, 60, 70, 87, 102, 124, 144,
    170, 190, 210, 236, 258, 284, 315, 350, 390, 435, 490, 540,
    600, 740, 940, 1150, 1450, 1850, 2300, 2900,
  ],
  v: [
    null, null, null, null, 39, 47, 55, 68, 81, 102, 120, 146, 172,
    202, 228, 252, 284, 310, 340, 385, 425, 475, 530, 595, 660,
    null, null, null, null, null, null, null, null,
  ],
  x: [
    20, 28, 34, 40, 45, 54, 64, 80, 97, 122, 146, 178, 210,
    248, 280, 310, 350, 385, 425, 475, 525, 590, 660, 740, 820,
    null, null, null, null, null, null, null, null,
  ],
  y: [
    null, null, null, null, null, 63, 75, 94, 114, 144, 174, 214, 254,
    300, 340, 380, 425, 470, 520, 580, 650, 730, 820, 920, 1000,
    null, null, null, null, null, null, null, null,
  ],
  z: [
    26, 35, 42, 50, 60, 73, 88, 112, 136, 172, 210, 258, 310,
    365, 415, 465, 520, 575, 640, 710, 790, 900, 1000, 1100, 1250,
    null, null, null, null, null, null, null, null,
  ],
  za: [
    32, 42, 52, 64, 77, 98, 118, 148, 180, 226, 274, 335, 400,
    470, 535, 600, 670, 740, 820, 920, 1000, 1150, 1300, 1450, 1600,
    null, null, null, null, null, null, null, null,
  ],
  zb: [
    40, 50, 67, 90, 108, 136, 160, 200, 242, 300, 360, 445, 525,
    620, 700, 780, 880, 960, 1050, 1200, 1300, 1500, 1650, 1850, 2100,
    null, null, null, null, null, null, null, null,
  ],
  zc: [
    60, 80, 97, 130, 150, 188, 218, 274, 325, 405, 480, 585, 690,
    800, 900, 1000, 1150, 1250, 1350, 1550, 1700, 1900, 2100, 2400, 2600,
    null, null, null, null, null, null, null, null,
  ],
};

// Dedicated ISO 286-1 tables for shaft 'j' (ei in µm, indexed by mainStep 0..12)
const SHAFT_J_EI: Record<number, ReadonlyArray<number>> = {
  5: [-2, -2, -2, -3, -4, -5, -7, -9, -11, -13, -16, -18, -20],
  6: [-2, -2, -2, -3, -4, -5, -7, -9, -11, -13, -16, -18, -20],
  7: [-4, -4, -5, -6, -8, -10, -12, -15, -18, -21, -26, -28, -32],
  8: [-6, -7, -9, -11, -13, -16, -20, -24, -28, -33, -38, -42, -47],
};

// Dedicated ISO 286-1 tables for hole 'J' (ES in µm, indexed by mainStep 0..12)
const HOLE_J_ES: Record<number, ReadonlyArray<number>> = {
  6: [2, 5, 5, 6, 8, 10, 13, 16, 18, 22, 25, 29, 33],
  7: [4, 6, 8, 10, 12, 14, 18, 22, 26, 30, 36, 39, 43],
  8: [6, 10, 12, 15, 20, 24, 28, 34, 41, 47, 55, 60, 66],
};

export function resolveFitSystem(
  holeLetter: HoleLetter,
  shaftLetter: ShaftLetter,
  preferredBasis: FitBasis,
): FitSystemState {
  const isH = holeLetter === 'H';
  const isLowerH = shaftLetter === 'h';
  if (isH && !isLowerH) return 'hole';
  if (isLowerH && !isH) return 'shaft';
  if (isH && isLowerH) return preferredBasis;
  return 'custom';
}

export function getMainStep(nominalMm: number): MainStep {
  if (!Number.isFinite(nominalMm) || nominalMm < 1 || nominalMm > 3150) {
    throw new RangeError(`Nominal diameter must be between 1 mm and 3150 mm (received ${nominalMm})`);
  }
  if (nominalMm <= 3) return MAIN_STEPS[0];
  for (let i = 1; i < MAIN_STEPS.length; i++) {
    if (nominalMm > MAIN_STEPS[i].min && nominalMm <= MAIN_STEPS[i].max) {
      return MAIN_STEPS[i];
    }
  }
  return MAIN_STEPS[MAIN_STEPS.length - 1];
}

export function getSubStep(nominalMm: number): SubStep {
  if (!Number.isFinite(nominalMm) || nominalMm < 1 || nominalMm > 3150) {
    throw new RangeError(`Nominal diameter must be between 1 mm and 3150 mm (received ${nominalMm})`);
  }
  if (nominalMm <= 3) return SUB_STEPS[0];
  for (let i = 1; i < SUB_STEPS.length; i++) {
    if (nominalMm > SUB_STEPS[i].min && nominalMm <= SUB_STEPS[i].max) {
      return SUB_STEPS[i];
    }
  }
  return SUB_STEPS[SUB_STEPS.length - 1];
}

/**
 * Compute standard tolerance grade value IT (in µm) per ISO 286-1 Table 1.
 */
export function getStandardToleranceUm(
  nominalMm: number,
  grade: ITGrade,
): { itUm: number; isStandardDefined: boolean } {
  const step = getMainStep(nominalMm);
  const tableVal = IT_TABLE_UM[step.index][grade - 1];
  if (tableVal !== null) {
    return { itUm: tableVal, isStandardDefined: true };
  }
  // Extrapolated ISO 286 progression for IT1–IT5 above 500 mm
  const multipliers: Record<number, number> = {
    1: 0.9,
    2: 1.5,
    3: 2.5,
    4: 4.0,
    5: 7.0,
  };
  const approx = Math.round(step.factorValue * (multipliers[grade] ?? 10));
  return { itUm: Math.max(1, approx), isStandardDefined: false };
}

/**
 * ISO 286-1 Annex A formula fallback when a shaft letter is outside its tabulated diameter range.
 */
function fallbackShaftFundamentalDeviationUm(letter: ShaftLetter, subStep: SubStep): number {
  const D = subStep.geometricMean;
  const it7 = getStandardToleranceUm(D, 7).itUm;
  const it8 = getStandardToleranceUm(D, 8).itUm;
  const it9 = getStandardToleranceUm(D, 9).itUm;
  const it10 = getStandardToleranceUm(D, 10).itUm;

  switch (letter) {
    case 'a': return -Math.round(D <= 120 ? 265 + 1.3 * D : 3.5 * D);
    case 'b': return -Math.round(D <= 160 ? 140 + 0.85 * D : 1.8 * D);
    case 'c': return -Math.round(D <= 40 ? 52 * Math.pow(D, 0.2) : 95 + 0.8 * D);
    case 'cd': {
      const cVal = Math.abs(SHAFT_FD_TABLE.c[subStep.index] ?? (95 + 0.8 * D));
      const dVal = Math.abs(SHAFT_FD_TABLE.d[subStep.index] ?? (16 * Math.pow(D, 0.44)));
      return -Math.round(Math.sqrt(cVal * dVal));
    }
    case 'ef': {
      const eVal = Math.abs(SHAFT_FD_TABLE.e[subStep.index] ?? (11 * Math.pow(D, 0.41)));
      const fVal = Math.abs(SHAFT_FD_TABLE.f[subStep.index] ?? (5.5 * Math.pow(D, 0.41)));
      return -Math.round(Math.sqrt(eVal * fVal));
    }
    case 'fg': {
      const fVal = Math.abs(SHAFT_FD_TABLE.f[subStep.index] ?? (5.5 * Math.pow(D, 0.41)));
      const gVal = Math.abs(SHAFT_FD_TABLE.g[subStep.index] ?? (2.5 * Math.pow(D, 0.34)));
      return -Math.round(Math.sqrt(fVal * gVal));
    }
    case 't': return Math.round(it7 + 0.63 * D);
    case 'v': return Math.round(it7 + 1.25 * D);
    case 'x': return Math.round(it7 + 1.6 * D);
    case 'y': return Math.round(it7 + 2.0 * D);
    case 'z': return Math.round(it7 + 2.5 * D);
    case 'za': return Math.round(it8 + 3.15 * D);
    case 'zb': return Math.round(it9 + 4.0 * D);
    case 'zc': return Math.round(it10 + 5.0 * D);
    default: return 0;
  }
}

const UPPER_DEV_SHAFTS = new Set<ShaftLetter>([
  'a', 'b', 'c', 'cd', 'd', 'e', 'ef', 'f', 'fg', 'g', 'h',
]);

/**
 * Compute Shaft Tolerance (es, ei, dmax, dmin, Td) per ISO 286-1 / ISO 286-2.
 */
export function calculateShaftTolerance(
  nominalMm: number,
  letter: ShaftLetter,
  grade: ITGrade,
): ElementTolerance {
  const mainStep = getMainStep(nominalMm);
  const subStep = getSubStep(nominalMm);
  const { itUm, isStandardDefined: itStandard } = getStandardToleranceUm(nominalMm, grade);

  let esUm = 0;
  let eiUm = 0;
  let fdStandard = true;
  let warningKey: string | undefined;

  if (!itStandard) {
    warningKey = 'non_standard_grade_above_500';
  }

  if (letter === 'js') {
    esUm = itUm / 2;
    eiUm = -itUm / 2;
  } else if (letter === 'j') {
    if (mainStep.index <= 12 && SHAFT_J_EI[grade]) {
      eiUm = SHAFT_J_EI[grade][mainStep.index];
      esUm = eiUm + itUm;
      if (grade === 8 && mainStep.index > 0) {
        fdStandard = false;
        warningKey = 'j_non_standard_use_js';
      }
    } else {
      // ISO 286 recommends js for grades outside j5-j8 or D > 500
      esUm = itUm / 2;
      eiUm = -itUm / 2;
      fdStandard = false;
      warningKey = 'j_non_standard_use_js';
    }
  } else if (UPPER_DEV_SHAFTS.has(letter)) {
    const tableVal = SHAFT_FD_TABLE[letter][subStep.index];
    if (tableVal !== null && tableVal !== undefined) {
      esUm = tableVal;
    } else {
      esUm = fallbackShaftFundamentalDeviationUm(letter, subStep);
      fdStandard = false;
      warningKey = 'deviation_extrapolated';
    }
    eiUm = esUm - itUm;
  } else if (letter === 'k') {
    // ISO 286-1 Table 2: for shafts, k uses tabulated ei ONLY for IT4..IT7 (D <= 500);
    // for IT1..IT3, IT8..IT18, and D > 500 mm, ei = 0.
    if (mainStep.index <= 12 && grade >= 4 && grade <= 7) {
      eiUm = SHAFT_FD_TABLE.k[subStep.index] ?? 0;
    } else {
      eiUm = 0;
    }
    esUm = eiUm + itUm;
  } else {
    const tableVal = SHAFT_FD_TABLE[letter][subStep.index];
    if (tableVal !== null && tableVal !== undefined) {
      eiUm = tableVal;
    } else {
      eiUm = fallbackShaftFundamentalDeviationUm(letter, subStep);
      fdStandard = false;
      warningKey = 'deviation_extrapolated';
    }
    esUm = eiUm + itUm;
  }

  const maxMm = roundMm(nominalMm + esUm / 1000);
  const minMm = roundMm(nominalMm + eiUm / 1000);

  return {
    kind: 'shaft',
    letter,
    grade,
    designation: `${letter}${grade}`,
    nominalMm,
    itUm,
    upperUm: roundUm(esUm),
    lowerUm: roundUm(eiUm),
    maxMm,
    minMm,
    meanMm: roundMm((maxMm + minMm) / 2),
    deltaAppliedUm: 0,
    isStandardDefined: itStandard && fdStandard,
    warningKey,
  };
}

const LOWER_DEV_HOLES = new Set<HoleLetter>([
  'A', 'B', 'C', 'CD', 'D', 'E', 'EF', 'F', 'FG', 'G', 'H',
]);

const KMN_HOLES = new Set<HoleLetter>(['K', 'M', 'N']);

/**
 * Compute Hole Tolerance (ES, EI, Dmax, Dmin, TD) per ISO 286-1 / ISO 286-2,
 * including exact Δ (Delta = IT_n - IT_{n-1}) adjustment rule for K, M, N (<= IT8)
 * and P–ZC (<= IT7) for D <= 500 mm.
 */
export function calculateHoleTolerance(
  nominalMm: number,
  letter: HoleLetter,
  grade: ITGrade,
): ElementTolerance {
  const mainStep = getMainStep(nominalMm);
  const subStep = getSubStep(nominalMm);
  const { itUm, isStandardDefined: itStandard } = getStandardToleranceUm(nominalMm, grade);
  const shaftLetter = letter.toLowerCase() as ShaftLetter;

  let esUm = 0;
  let eiUm = 0;
  let deltaAppliedUm = 0;
  let fdStandard = true;
  let warningKey: string | undefined;

  if (!itStandard) {
    warningKey = 'non_standard_grade_above_500';
  }

  // Compute Δ = IT_n - IT_{n-1} for D <= 500 mm and grade >= 3
  const computeDelta = (): number => {
    if (mainStep.index > 12 || grade < 3) return 0;
    const prevIt = getStandardToleranceUm(nominalMm, (grade - 1) as ITGrade).itUm;
    return itUm - prevIt;
  };

  if (letter === 'JS') {
    esUm = itUm / 2;
    eiUm = -itUm / 2;
  } else if (letter === 'J') {
    if (mainStep.index <= 12 && HOLE_J_ES[grade]) {
      esUm = HOLE_J_ES[grade][mainStep.index];
      eiUm = esUm - itUm;
    } else {
      esUm = itUm / 2;
      eiUm = -itUm / 2;
      fdStandard = false;
      warningKey = 'j_non_standard_use_js';
    }
  } else if (LOWER_DEV_HOLES.has(letter)) {
    const tableVal = SHAFT_FD_TABLE[shaftLetter][subStep.index];
    let esShaft: number;
    if (tableVal !== null && tableVal !== undefined) {
      esShaft = tableVal;
    } else {
      esShaft = fallbackShaftFundamentalDeviationUm(shaftLetter, subStep);
      fdStandard = false;
      warningKey = 'deviation_extrapolated';
    }
    eiUm = -esShaft;
    esUm = eiUm + itUm;
  } else if (KMN_HOLES.has(letter)) {
    const isAbove500 = mainStep.index > 12;
    if (letter === 'K') {
      if (!isAbove500 && grade <= 8) {
        const eiShaft = SHAFT_FD_TABLE.k[subStep.index] ?? 0;
        deltaAppliedUm = computeDelta();
        esUm = -eiShaft + deltaAppliedUm;
      } else {
        // ISO 286-1 Table 3: K grades > IT8 and D > 500 mm have ES = 0
        esUm = 0;
      }
      eiUm = esUm - itUm;
    } else if (letter === 'M') {
      const eiShaft = SHAFT_FD_TABLE.m[subStep.index] ?? 0;
      if (!isAbove500 && grade <= 8) {
        // ISO 286-1 Table 3 footnote: M6 in >250–315 has ES = -9 µm (vs -20 + 9 = -11)
        if (mainStep.index === 10 && grade === 6) {
          deltaAppliedUm = 11;
          esUm = -9;
        } else {
          deltaAppliedUm = computeDelta();
          esUm = -eiShaft + deltaAppliedUm;
        }
      } else {
        esUm = -eiShaft;
      }
      eiUm = esUm - itUm;
    } else {
      // Letter 'N'
      const eiShaft = SHAFT_FD_TABLE.n[subStep.index] ?? 0;
      if (!isAbove500 && grade <= 8) {
        deltaAppliedUm = computeDelta();
        esUm = -eiShaft + deltaAppliedUm;
      } else if (!isAbove500 && grade > 8) {
        // ISO 286-1 Table 3: N grades > IT8 for D > 3..500 have ES = 0 (for 1..3, ES = -4)
        esUm = mainStep.index === 0 ? -4 : 0;
      } else {
        esUm = -eiShaft;
      }
      eiUm = esUm - itUm;
    }
  } else {
    // Holes P, R, S, T, U, V, X, Y, Z, ZA, ZB, ZC
    const tableVal = SHAFT_FD_TABLE[shaftLetter][subStep.index];
    let eiShaft: number;
    if (tableVal !== null && tableVal !== undefined) {
      eiShaft = tableVal;
    } else {
      eiShaft = fallbackShaftFundamentalDeviationUm(shaftLetter, subStep);
      fdStandard = false;
      warningKey = 'deviation_extrapolated';
    }

    const isAbove500 = mainStep.index > 12;
    // ISO 286-1 Table 3: Δ rule applies to P–ZC for grades <= IT7 (D <= 500 mm)
    if (!isAbove500 && grade <= 7) {
      deltaAppliedUm = computeDelta();
      esUm = -eiShaft + deltaAppliedUm;
    } else {
      esUm = -eiShaft;
    }
    eiUm = esUm - itUm;
  }

  const maxMm = roundMm(nominalMm + esUm / 1000);
  const minMm = roundMm(nominalMm + eiUm / 1000);

  return {
    kind: 'hole',
    letter,
    grade,
    designation: `${letter}${grade}`,
    nominalMm,
    itUm,
    upperUm: roundUm(esUm),
    lowerUm: roundUm(eiUm),
    maxMm,
    minMm,
    meanMm: roundMm((maxMm + minMm) / 2),
    deltaAppliedUm: roundUm(deltaAppliedUm),
    isStandardDefined: itStandard && fdStandard,
    warningKey,
  };
}

export function roundUm(val: number): number {
  const r = Math.round(val * 100) / 100;
  return Object.is(r, -0) ? 0 : r;
}

export function roundMm(val: number): number {
  const r = Math.round(val * 100000) / 100000;
  return Object.is(r, -0) ? 0 : r;
}

export function formatDeviationMm(valUm: number): string {
  if (valUm === 0) return '0';
  const mm = valUm / 1000;
  const sign = mm > 0 ? '+' : '-';
  const absMm = Math.abs(mm);
  // Use 3 decimal places when exact at 3 decimals (e.g. 0.025), otherwise 4 decimals (e.g. 0.0105)
  const fixed4 = absMm.toFixed(4);
  const str = fixed4.endsWith('0') ? absMm.toFixed(3) : fixed4;
  return `${sign}${str}`;
}

export function formatDeviationUm(valUm: number): string {
  if (valUm === 0) return '0';
  const sign = valUm > 0 ? '+' : '-';
  const abs = Math.abs(valUm);
  const numStr = Number.isInteger(abs) ? abs.toString() : abs.toFixed(1);
  return `${sign}${numStr}`;
}

export function formatLimitMm(valMm: number): string {
  const fixed4 = valMm.toFixed(4);
  return fixed4.endsWith('0') ? valMm.toFixed(3) : fixed4;
}

/**
 * High-precision Abramowitz & Stegun (7.1.26) approximation of the error function erf(x).
 * Maximum absolute error < 1.5e-7 across all real x.
 */
export function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const poly = ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t;
  return sign * (1 - poly * Math.exp(-ax * ax));
}

/**
 * Standard normal cumulative distribution function Φ(z) = 0.5 * (1 + erf(z / sqrt(2))).
 */
export function normalCdf(z: number): number {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

/**
 * Compute 6σ statistical clearance vs. interference probability for a Transition Fit
 * (where Smax > 0 and Nmax > 0), assuming centered normal distributions in hole & shaft zones.
 */
export function calculateTransitionProbability(
  sMaxUm: number,
  nMaxUm: number,
  tdHoleUm: number,
  tdShaftUm: number,
): TransitionProbabilityResult | null {
  if (sMaxUm <= 0 || nMaxUm <= 0 || tdHoleUm <= 0 || tdShaftUm <= 0) {
    return null;
  }

  const meanClearanceUm = (sMaxUm - nMaxUm) / 2;
  const holeSigmaUm = tdHoleUm / 6;
  const shaftSigmaUm = tdShaftUm / 6;
  const sigmaFitUm = Math.sqrt(holeSigmaUm * holeSigmaUm + shaftSigmaUm * shaftSigmaUm);

  const zScore = meanClearanceUm / sigmaFitUm;
  const pClearance = normalCdf(zScore) * 100;
  const pInterference = 100 - pClearance;

  const probableMaxClearanceUm = meanClearanceUm + 3 * sigmaFitUm;
  const probableMaxInterferenceUm = 3 * sigmaFitUm - meanClearanceUm;

  return {
    meanClearanceUm,
    holeSigmaUm,
    shaftSigmaUm,
    sigmaFitUm,
    zScore,
    clearanceProbabilityPct: pClearance,
    interferenceProbabilityPct: pInterference,
    probableMaxClearanceUm,
    probableMaxInterferenceUm,
  };
}

function classifyWorkshopNote(
  hole: ElementTolerance,
  shaft: ElementTolerance,
  fitType: FitType,
): WorkshopNoteKey {
  const pair = `${hole.designation}/${shaft.designation}`;
  const matchedPreset = [...HOLE_BASIS_PRESETS, ...SHAFT_BASIS_PRESETS].find((p) => p.label === pair);
  if (matchedPreset) return matchedPreset.noteKey;

  const pairLetters = `${hole.letter}/${shaft.letter}`;
  if (['H/a', 'H/b', 'H/c', 'A/h', 'B/h', 'C/h'].includes(pairLetters)) {
    return 'loose_running';
  }
  if (['H/d', 'H/e', 'D/h', 'E/h'].includes(pairLetters)) return 'free_running';
  if (['H/f', 'F/h'].includes(pairLetters)) return 'close_running';
  if (['H/g', 'G/h'].includes(pairLetters)) return 'sliding';
  if (pairLetters === 'H/h') return 'locational_clearance';
  if (['H/js', 'H/j', 'H/k', 'JS/h', 'J/h', 'K/h'].includes(pairLetters)) {
    return 'locational_transition_loose';
  }
  if (['H/m', 'H/n', 'M/h', 'N/h'].includes(pairLetters)) {
    return 'locational_transition_tight';
  }
  if (['H/p', 'H/r', 'P/h', 'R/h'].includes(pairLetters)) {
    return 'locational_interference';
  }
  if (['H/s', 'H/t', 'S/h', 'T/h'].includes(pairLetters)) {
    return 'medium_drive';
  }
  if (['H/u', 'H/v', 'H/x', 'H/y', 'H/z', 'U/h', 'V/h', 'X/h', 'Y/h', 'Z/h'].includes(pairLetters)) {
    return 'force_fit';
  }

  if (fitType === 'clearance') return 'generic_clearance';
  if (fitType === 'transition') return 'generic_transition';
  return 'generic_interference';
}

/**
 * Compute full ISO 286-1 / ISO 286-2 Fit Analysis for a given nominal size, hole, and shaft.
 */
export function calculateFit(
  nominalMm: number,
  holeLetter: HoleLetter,
  holeGrade: ITGrade,
  shaftLetter: ShaftLetter,
  shaftGrade: ITGrade,
): FitCalculationResult {
  const mainStep = getMainStep(nominalMm);
  const hole = calculateHoleTolerance(nominalMm, holeLetter, holeGrade);
  const shaft = calculateShaftTolerance(nominalMm, shaftLetter, shaftGrade);

  // S_max = ES - ei, S_min = EI - es
  const sMaxSignedUm = roundUm(hole.upperUm - shaft.lowerUm);
  const sMinSignedUm = roundUm(hole.lowerUm - shaft.upperUm);
  const fitToleranceUm = roundUm(hole.itUm + shaft.itUm);

  let fitType: FitType;
  let clearanceMaxUm: number | null = null;
  let clearanceMinUm: number | null = null;
  let interferenceMaxUm: number | null = null;
  let interferenceMinUm: number | null = null;

  if (sMinSignedUm >= 0) {
    fitType = 'clearance';
    clearanceMaxUm = sMaxSignedUm;
    clearanceMinUm = sMinSignedUm;
  } else if (sMaxSignedUm <= 0) {
    fitType = 'interference';
    interferenceMaxUm = roundUm(-sMinSignedUm);
    interferenceMinUm = roundUm(-sMaxSignedUm);
  } else {
    fitType = 'transition';
    clearanceMaxUm = sMaxSignedUm;
    interferenceMaxUm = roundUm(-sMinSignedUm);
  }

  const nomLabel = Number.isInteger(nominalMm) ? nominalMm.toString() : Number(nominalMm.toFixed(3)).toString();
  const holeCalloutMm = `Ø${nomLabel} ${hole.designation} (${formatDeviationMm(hole.upperUm)} / ${formatDeviationMm(hole.lowerUm)})`;
  const shaftCalloutMm = `Ø${nomLabel} ${shaft.designation} (${formatDeviationMm(shaft.upperUm)} / ${formatDeviationMm(shaft.lowerUm)})`;
  const holeCalloutUm = `Ø${nomLabel} ${hole.designation} (${formatDeviationUm(hole.upperUm)} / ${formatDeviationUm(hole.lowerUm)} µm)`;
  const shaftCalloutUm = `Ø${nomLabel} ${shaft.designation} (${formatDeviationUm(shaft.upperUm)} / ${formatDeviationUm(shaft.lowerUm)} µm)`;

  const transitionProbability =
    fitType === 'transition' && clearanceMaxUm !== null && interferenceMaxUm !== null
      ? calculateTransitionProbability(clearanceMaxUm, interferenceMaxUm, hole.itUm, shaft.itUm)
      : null;

  const manufacturingGuidance = computeManufacturingGuidance(
    nominalMm,
    hole,
    shaft,
    fitType,
    interferenceMaxUm,
  );

  return {
    nominalMm,
    mainStep,
    hole,
    shaft,
    fitType,
    sMaxSignedUm,
    sMinSignedUm,
    clearanceMaxUm,
    clearanceMinUm,
    interferenceMaxUm,
    interferenceMinUm,
    fitToleranceUm,
    transitionProbability,
    manufacturingGuidance,
    fitDesignation: `Ø${nomLabel} ${hole.designation}/${shaft.designation}`,
    holeCalloutMm,
    shaftCalloutMm,
    holeCalloutUm,
    shaftCalloutUm,
    workshopNoteKey: classifyWorkshopNote(hole, shaft, fitType),
  };
}

/**
 * Determine assembly tier (Hand / Mallet / Hydraulic Press / Shrink Fit) and
 * IT-grade machining process capability based on the tightest grade and interference ratio.
 */
export function computeManufacturingGuidance(
  nominalMm: number,
  hole: ElementTolerance,
  shaft: ElementTolerance,
  fitType: FitType,
  interferenceMaxUm: number | null,
): ManufacturingGuidance {
  // Heavy interference threshold: Nmax (mm) > 0.001 * D (mm)  <=>  Nmax (µm) > D (mm)
  const isHeavyShrink =
    fitType === 'interference' &&
    interferenceMaxUm !== null &&
    interferenceMaxUm / 1000 > 0.001 * nominalMm;

  let assemblyTier: AssemblyTier;
  if (fitType === 'clearance') {
    assemblyTier = 'hand';
  } else if (fitType === 'transition') {
    assemblyTier = 'mallet';
  } else {
    assemblyTier = isHeavyShrink ? 'shrink' : 'press';
  }

  const tightestGrade = (Math.min(hole.grade, shaft.grade) as ITGrade);
  const drivingElement: 'hole' | 'shaft' | 'both' =
    hole.grade < shaft.grade ? 'hole' : shaft.grade < hole.grade ? 'shaft' : 'both';

  let machiningTier: MachiningTier;
  if (tightestGrade <= 4) {
    machiningTier = 'ultra_precision';
  } else if (tightestGrade <= 6) {
    machiningTier = 'grinding';
  } else if (tightestGrade <= 8) {
    machiningTier = 'fine_cnc';
  } else if (tightestGrade <= 11) {
    machiningTier = 'standard';
  } else {
    machiningTier = 'rough';
  }

  return {
    assemblyTier,
    isHeavyShrink,
    tightestGrade,
    drivingElement,
    machiningTier,
    showPrecisionWarning: tightestGrade <= 6,
  };
}

/**
 * Evaluate a real-world measured Hole or Shaft diameter (mm) against its ISO 286 limits.
 */
export function evaluateMeasuredPart(
  measuredMm: number,
  element: ElementTolerance,
): MeasuredEvaluation | null {
  if (!Number.isFinite(measuredMm) || measuredMm <= 0) {
    return null;
  }

  const deviationFromNominalUm = roundUm((measuredMm - element.nominalMm) * 1000);
  const eps = 1e-6;

  if (deviationFromNominalUm > element.upperUm + eps) {
    const excessUm = roundUm(deviationFromNominalUm - element.upperUm);
    return {
      kind: element.kind,
      measuredMm,
      deviationFromNominalUm,
      status: 'oversize',
      limitOffsetUm: excessUm,
      limitOffsetMm: roundMm(excessUm / 1000),
    };
  }

  if (deviationFromNominalUm < element.lowerUm - eps) {
    const deficitUm = roundUm(deviationFromNominalUm - element.lowerUm); // negative
    return {
      kind: element.kind,
      measuredMm,
      deviationFromNominalUm,
      status: 'undersize',
      limitOffsetUm: deficitUm,
      limitOffsetMm: roundMm(deficitUm / 1000),
    };
  }

  const marginTop = roundUm(element.upperUm - deviationFromNominalUm);
  const marginBottom = roundUm(deviationFromNominalUm - element.lowerUm);
  const nearestMarginUm = roundUm(Math.min(marginTop, marginBottom));

  return {
    kind: element.kind,
    measuredMm,
    deviationFromNominalUm,
    status: 'pass',
    limitOffsetUm: nearestMarginUm,
    limitOffsetMm: roundMm(nearestMarginUm / 1000),
  };
}

/**
 * Compute actual assembled fit clearance/interference from measured Hole & Shaft diameters.
 */
export function evaluateActualFit(
  holeMeasuredMm: number,
  shaftMeasuredMm: number,
): ActualFitEvaluation | null {
  if (!Number.isFinite(holeMeasuredMm) || !Number.isFinite(shaftMeasuredMm)) {
    return null;
  }
  if (holeMeasuredMm <= 0 || shaftMeasuredMm <= 0) {
    return null;
  }

  const actualClearanceUm = roundUm((holeMeasuredMm - shaftMeasuredMm) * 1000);
  const actualClearanceMm = roundMm(actualClearanceUm / 1000);
  const kind =
    actualClearanceUm > 0 ? 'clearance' : actualClearanceUm < 0 ? 'interference' : 'zero';

  return {
    holeMeasuredMm,
    shaftMeasuredMm,
    actualClearanceUm,
    actualClearanceMm,
    kind,
  };
}
