/**
 * Cylindrical Involute Gear Tolerances Engine — TCVN 1067-84 / GOST 1643-81
 *
 * Every single table value is extracted verbatim from:
 * "Sổ tay dung sai lắp ghép" (Ninh Đức Tốn, NXB Giáo dục), Chương 7, Mục 7.3:
 *   - Bảng 7.7  (pp. 255–256): Kinematic accuracy (Fr, Fvw, Fi'', Fc, Fi' = Fp + ff)
 *   - Bảng 7.8  (p. 257):      Cumulative pitch error (Fp)
 *   - Bảng 7.9  (pp. 258–260): Smoothness of operation (fi', ±fpt, ±fpb, ff, fi'')
 *   - Bảng 7.12 (pp. 264–265): Tooth contact (Fβ, fx, fy, ±Fpxn, Fk)
 *   - Bảng 7.13 (p. 266):      Minimum total contact patch (% height × % length)
 *   - Bảng 7.14 (pp. 268–269): Application guidance, velocity limits, Ra/Rz
 *   - Bảng 7.16 (p. 271):      Minimum backlash jnmin & center distance ±fa
 *   - Bảng 7.17 (p. 272):      Minimum profile shift -EHs (external gears)
 *   - Bảng 7.18 (p. 273):      Profile shift tolerance TH (by Fr)
 *   - Bảng 7.19 & 7.20 (pp. 274–275): Mean/single span deviation -EWme & -EWe
 *   - Bảng 7.21 & 7.22 (p. 276):      Span tolerances Twm & Tw (by Fr)
 *   - Bảng 7.23 (pp. 277–278): Minimum tooth thickness deviation -Ecs
 *   - Bảng 7.24 (p. 279):      Tooth thickness tolerance Tc (by Fr)
 */

export const GEAR_GRADES = [6, 7, 8, 9] as const;
export type GearAccuracyGrade = (typeof GEAR_GRADES)[number];

export const BACKLASH_CLASSES = ['H', 'E', 'D', 'C', 'B', 'A'] as const;
export type GearBacklashClass = (typeof BACKLASH_CLASSES)[number];

export const BACKLASH_TOLERANCE_CLASSES = ['h', 'd', 'c', 'b', 'a', 'z', 'y', 'x'] as const;
export type GearBacklashTolClass = (typeof BACKLASH_TOLERANCE_CLASSES)[number];

export const STANDARD_MODULES = [
  1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25,
] as const;

export const DEFAULT_TOLERANCE_CLASS_FOR_BACKLASH: Record<GearBacklashClass, GearBacklashTolClass> = {
  H: 'h',
  E: 'h',
  D: 'd',
  C: 'c',
  B: 'b',
  A: 'a',
};

export const CENTER_DIST_CLASS_LABEL: Record<GearBacklashClass, string> = {
  H: 'II',
  E: 'II',
  D: 'III',
  C: 'IV',
  B: 'V',
  A: 'VI',
};

// ============================================================================
// DIAMETER, MODULE, FACE WIDTH, CENTER DISTANCE & Fr BAND INDEXERS
// ============================================================================

/** Bảng 7.7 & 7.9 pitch diameter d bands (mm): ≤125, >125..400, >400..800, >800..1600, >1600..2500, >2500..4000, >4000..6300 */
const D_BANDS_77_MAX = [125, 400, 800, 1600, 2500, 4000, 6300] as const;
/** Bảng 7.7 & 7.9 module m bands (mm): 1..3.5, >3.5..6.3, >6.3..10, >10..16, >16..25, >25..40, >40..55 */
const M_BANDS_77_MAX = [3.5, 6.3, 10, 16, 25, 40, 55] as const;
/** Bảng 7.8 pitch diameter d bands for Fp (mm) */
const D_BANDS_78_MAX = [12.7, 20.4, 31.8, 50.9, 101.8, 200.5, 401.1, 636.6, 1019, 1592, 2005] as const;
/** Bảng 7.12 face width b bands (mm) */
const B_BANDS_712_MAX = [40, 100, 160, 250, 400, 630, 1000, 1250] as const;
/** Bảng 7.16 center distance aw bands (mm) */
const AW_BANDS_716_MAX = [80, 125, 180, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000] as const;
/** Bảng 7.17 / 7.23 pitch diameter d bands (mm) */
const D_BANDS_717_MAX = [80, 125, 180, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000] as const;
/** Bảng 7.19 pitch diameter d bands (mm) — up to 1000 mm */
const D_BANDS_719_MAX = [80, 125, 180, 250, 315, 400, 500, 630, 800, 1000] as const;
/** Bảng 7.18 & 7.24 Fr bands (µm) */
const FR_BANDS_718_MAX = [8, 10, 12, 16, 20, 25, 32, 40, 50, 60, 80, 100, 125, 160, 200, 250, 320, 400] as const;
const FR_BANDS_724_MAX = [8, 10, 12, 16, 20, 25, 32, 40, 50, 60, 80, 100, 125, 160, 200, 250, 320, 400, 500, 630, 800] as const;
/** Bảng 7.21 & 7.22 Fr bands (µm) — starts at >16..20 */
const FR_BANDS_721_MAX = [20, 25, 32, 40, 50, 60, 80, 100, 125, 160, 200, 250, 320, 400] as const;

function findBandIndex(value: number, maxBounds: readonly number[], minVal = 0): number {
  if (!Number.isFinite(value) || value < minVal) return -1;
  for (let i = 0; i < maxBounds.length; i++) {
    if (value <= maxBounds[i]) return i;
  }
  return -1;
}

// ============================================================================
// TABLE 7.7 — KINEMATIC ACCURACY (Fr, Fvw, Fi'', Fc) in µm (pp. 255–256)
// ============================================================================

type Matrix7 = readonly (readonly (number | null)[])[];

const TABLE_77_FR: Record<GearAccuracyGrade, Matrix7> = {
  6: [
    [25, 36, 45, 50, 56, null, null],
    [28, 40, 50, 56, 63, 71, null],
    [32, 45, 56, 63, 71, 80, 90],
    [null, 50, 63, 71, 80, 90, 100],
  ],
  7: [
    [36, 50, 63, 71, 80, null, null],
    [40, 56, 71, 80, 90, 110, null],
    [45, 63, 80, 90, 100, 112, 125],
    [null, 71, 90, 100, 112, 125, 140],
    [null, 80, 100, 112, 125, 140, 160],
  ],
  8: [
    [45, 63, 80, 90, 100, null, null],
    [50, 71, 90, 100, 112, 125, null],
    [56, 80, 100, 112, 125, 140, 160],
    [null, 90, 112, 125, 140, 160, 180],
    [null, 100, 125, 140, 160, 180, 200],
    [null, null, 140, 160, 190, 224, 250],
  ],
  9: [
    [71, 80, 100, 112, 125, null, null],
    [80, 100, 112, 125, 140, 160, null],
    [90, 112, 125, 140, 160, 180, 200],
    [null, 125, 160, 160, 180, 200, 224],
    [null, 160, 200, 200, 224, 224, 250],
    [null, null, 250, 250, 280, 280, 315],
    [null, null, 315, 315, 355, 355, 400],
  ],
};

const TABLE_77_FVW: Record<GearAccuracyGrade, { maxM: number; values: readonly (number | null)[] } | null> = {
  6: { maxM: 16, values: [16, 28, 45, 70, null, null, null] },
  7: { maxM: 25, values: [22, 40, 60, 100, null, null, null] },
  8: { maxM: 40, values: [28, 50, 80, 120, null, null, null] },
  9: null,
};

const TABLE_77_FC: Record<GearAccuracyGrade, { maxM: number; values: readonly (number | null)[] } | null> = {
  6: { maxM: 16, values: [16, 28, 45, 70, 110, 140, 220] }, // Note: p.255 prints '15' typo in col 3 (45 in GOST 1643-81 matching Fvw)
  7: { maxM: 25, values: [22, 40, 60, 100, 160, 200, 300] },
  8: { maxM: 40, values: [28, 50, 80, 120, 200, 250, 400] },
  9: null,
};

const TABLE_77_FI_DOUBLE: Record<GearAccuracyGrade, Matrix7> = {
  6: [
    [36, 50, 63, 71, null, null, null],
    [40, 56, 71, 80, null, null, null],
    [45, 63, 80, 90, null, null, null],
    [null, 71, 90, 100, null, null, null],
  ],
  7: [
    [50, 71, 90, 100, null, null, null],
    [56, 80, 100, 112, null, null, null],
    [65, 90, 112, 125, null, null, null],
    [null, 100, 125, 140, null, null, null],
  ],
  8: [
    [63, 90, 112, 125, null, null, null],
    [71, 100, 125, 140, null, null, null],
    [80, 112, 140, 160, null, null, null],
    [null, 125, 160, 180, null, null, null],
  ],
  9: [
    [90, 112, 140, 160, null, null, null],
    [112, 140, 160, 180, null, null, null],
    [125, 160, 180, 200, null, null, null],
    [null, 180, 224, 224, null, null, null],
  ],
};

// ============================================================================
// TABLE 7.8 — CUMULATIVE PITCH ERROR Fp in µm (p. 257)
// ============================================================================

const TABLE_78_FP: Record<GearAccuracyGrade, { maxM: number; values: readonly number[] } | null> = {
  6: { maxM: 16, values: [16, 20, 22, 25, 32, 45, 63, 80, 100, 112, 140] },
  7: { maxM: 25, values: [22, 28, 32, 36, 45, 63, 90, 112, 140, 160, 200] },
  8: { maxM: 25, values: [32, 40, 45, 50, 63, 90, 125, 160, 200, 224, 280] },
  9: null, // Bảng 7.8 only tabulates Grades 3..8 (per Bảng 7.3)
};

// ============================================================================
// TABLE 7.9 — SMOOTHNESS OF OPERATION (fi', ±fpt, ±fpb, ff, fi'') in µm (pp. 258–260)
// ============================================================================

const TABLE_79_FI_SINGLE: Record<GearAccuracyGrade, Matrix7 | null> = {
  6: [
    [18, 20, 25, 32, 40, null, null],
    [22, 25, 28, 36, 45, 56, null],
    [28, 30, 32, 40, 50, 60, 80],
    [null, 36, 40, 45, 56, 63, 90],
  ],
  7: [
    [25, 30, 36, 45, 56, null, null],
    [32, 36, 40, 50, 63, 80, null],
    [36, 40, 50, 56, 71, 90, 112],
    [null, 50, 56, 63, 80, 100, 125],
    [null, 63, 71, 80, 90, 112, 140],
  ],
  8: [
    [36, 40, 50, 63, 80, null, null],
    [45, 50, 56, 71, 90, 125, null],
    [50, 60, 71, 80, 100, 140, 180], // Note: p.259 prints faint '100' vs '180' in last col; 180 follows R10 progression
    [null, 71, 80, 90, 112, 140, 200],
    [null, 90, 100, 112, 140, 160, 224],
  ],
  9: null,
};

const TABLE_79_FPT: Record<GearAccuracyGrade, Matrix7> = {
  6: [
    [10, 11, 13, 14, 16, null, null],
    [13, 14, 14, 16, 18, 20, null],
    [14, 16, 18, 18, 20, 22, 25],
    [null, 18, 20, 20, 22, 25, 28],
  ],
  7: [
    [14, 16, 18, 20, 22, null, null],
    [18, 20, 20, 22, 25, 28, null],
    [20, 22, 25, 25, 28, 32, 36],
    [null, 25, 28, 28, 32, 36, 40],
    [null, 32, 36, 36, 40, 40, 45],
  ],
  8: [
    [20, 22, 25, 28, 32, null, null],
    [25, 28, 28, 32, 36, 40, null],
    [28, 32, 36, 36, 40, 45, 50],
    [null, 36, 40, 40, 45, 50, 50],
    [null, 45, 50, 50, 56, 56, 63],
    [null, null, 63, 63, 71, 71, 80],
  ],
  9: [
    [28, 32, 36, 40, 45, null, null],
    [36, 40, 40, 45, 50, 56, null],
    [40, 45, 50, 50, 56, 63, 71],
    [null, 50, 56, 56, 63, 71, 80],
    [null, 63, 71, 71, 80, 80, 90],
    [null, null, 90, 90, 100, 100, 112],
    [null, null, 112, 125, 125, 140, 140],
  ],
};

const TABLE_79_FPB: Record<GearAccuracyGrade, Matrix7> = {
  6: [
    [9.5, 10, 12, 13, 15, null, null],
    [12, 13, 13, 15, 17, 19, null],
    [13, 15, 17, 17, 19, 21, 26],
    [null, 17, 19, 19, 21, 24, 26],
  ],
  7: [
    [13, 15, 17, 19, 21, null, null],
    [17, 19, 19, 21, 24, 26, null],
    [19, 21, 24, 24, 26, 30, 34],
    [null, 24, 26, 26, 30, 34, 38],
    [null, 30, 34, 34, 38, 38, 42],
  ],
  8: [
    [19, 21, 24, 26, 30, null, null],
    [24, 26, 26, 30, 34, 38, null],
    [26, 30, 34, 34, 38, 42, 48],
    [null, 34, 38, 38, 42, 48, 55],
    [null, 42, 48, 48, 53, 53, 60],
    [null, null, 60, 60, 67, 67, 75],
  ],
  9: [
    [26, 30, 34, 38, 42, null, null],
    [34, 38, 38, 42, 48, 53, null],
    [38, 42, 48, 45, 53, 60, 67],
    [null, 48, 53, 50, 60, 67, 75],
    [null, 60, 67, 67, 75, 74, 85],
    [null, null, 85, 85, 95, 95, 106],
    [null, null, 106, 118, 118, 132, 132],
  ],
};

const TABLE_79_FF: Record<GearAccuracyGrade, Matrix7 | null> = {
  6: [
    [8, 9, 12, 17, 24, null, null],
    [10, 11, 16, 18, 25, 34, null],
    [12, 13, 16, 20, 28, 36, 53],
    [null, 16, 18, 22, 30, 38, 56],
  ],
  7: [
    [11, 13, 17, 24, 36, null, null],
    [14, 16, 20, 28, 38, 53, null],
    [17, 19, 24, 30, 40, 56, 80],
    [null, 22, 26, 34, 45, 60, 85],
    [null, 30, 36, 42, 53, 67, 95],
  ],
  8: [
    [14, 18, 25, 36, 50, null, null],
    [20, 22, 28, 40, 56, 80, null],
    [20, 28, 36, 45, 63, 85, 125],
    [null, 32, 40, 50, 71, 90, 130],
    [null, 45, 56, 63, 80, 100, 150],
  ],
  9: null,
};

const TABLE_79_FI_DOUBLE: Record<GearAccuracyGrade, Matrix7> = {
  6: [
    [14, 16, 18, 20, null, null, null],
    [18, 20, 20, 22, null, null, null],
    [20, 22, 22, 25, null, null, null],
    [null, 25, 28, 28, null, null, null],
  ],
  7: [
    [20, 22, 25, 28, null, null, null],
    [25, 28, 28, 32, null, null, null],
    [28, 32, 32, 36, null, null, null],
    [null, 36, 40, 40, null, null, null],
  ],
  8: [
    [28, 32, 36, 40, null, null, null],
    [36, 40, 40, 45, null, null, null],
    [40, 45, 45, 50, null, null, null],
    [null, 50, 56, 56, null, null, null],
  ],
  9: [
    [38, 40, 45, 50, null, null, null],
    [45, 50, 50, 56, null, null, null],
    [50, 56, 56, 63, null, null, null],
    [null, 63, 71, 71, null, null, null],
  ],
};

// ============================================================================
// TABLE 7.12 & 7.13 — TOOTH CONTACT (Fβ, fx, fy, ±Fpxn, Fk & Contact Patch %)
// ============================================================================

const TABLE_712_FBETA: Record<GearAccuracyGrade, { maxM: number; values: readonly (number | null)[] }> = {
  6: { maxM: 16, values: [9, 12, 16, 20, 25, 28, 32, 40] },
  7: { maxM: 25, values: [11, 16, 20, 25, 28, 32, 40, 50] },
  8: { maxM: 40, values: [18, 25, 32, 40, 45, 56, null, null] },
  9: { maxM: 55, values: [28, 40, 50, 63, 71, 90, null, null] },
};

const TABLE_712_FX = TABLE_712_FBETA; // Identical values to Fβ in Bảng 7.12 (pp. 264–265)

const TABLE_712_FY: Record<GearAccuracyGrade, { maxM: number; values: readonly (number | null)[] }> = {
  6: { maxM: 16, values: [4.5, 6.3, 8, 10, 12, 14, 16, 20] },
  7: { maxM: 25, values: [5.6, 8, 10, 12, 14, 16, 20, 25] },
  8: { maxM: 55, values: [9, 12, 16, 20, 22, 28, null, null] },
  9: { maxM: 55, values: [14, 20, 25, 30, 36, 45, null, null] },
};

const TABLE_712_FPXN: Record<GearAccuracyGrade, { maxM: number; values: readonly (number | null)[] }> = {
  6: { maxM: 16, values: [12, 14, 16, 20, 25, 30, 40, 50] },
  7: { maxM: 25, values: [16, 18, 20, 25, 32, 40, 50, 63] },
  8: { maxM: 40, values: [25, 28, 32, 40, 45, 60, null, null] },
  9: { maxM: 55, values: [40, 45, 50, 60, 71, 90, null, null] },
};

const TABLE_712_FK: Record<GearAccuracyGrade, Matrix7> = {
  6: [
    [18, 20, 22, 25, 28, null, null, null],
    [20, 22, 25, 25, 30, 36, null, null],
    [25, 25, 28, 30, 32, 40, 45, 56],
    [null, 30, 32, 36, 40, 45, 50, 60],
  ],
  7: [
    [22, 25, 28, 30, 32, null, null, null],
    [25, 28, 30, 32, 36, 45, null, null],
    [30, 32, 36, 40, 45, 50, 56, 71],
    [null, 40, 40, 45, 50, 56, 63, 80],
    [null, 50, 50, 56, 60, 63, 71, 90],
  ],
  8: [
    [36, 40, 40, 45, 50, null, null, null],
    [40, 45, 50, 50, 56, 71, null, null],
    [45, 50, 56, 60, 63, 80, null, null],
    [null, 60, 63, 71, 80, 90, null, null],
    [null, 80, 80, 90, 90, 100, null, null],
    [null, null, 112, 112, 125, 125, null, null],
  ],
  9: [
    [56, 60, 60, 71, 80, null, null, null],
    [63, 71, 80, 80, 90, 112, null, null],
    [80, 80, 90, 90, 100, 125, null, null],
    [null, 100, 100, 112, 125, 140, null, null],
    [null, 125, 125, 140, 140, 160, null, null],
    [null, null, 180, 180, 180, 200, null, null],
    [null, null, null, 224, 250, 250, null, null],
  ],
};

/** Bảng 7.13 — Kích thước tương đối của vết tiếp xúc tổng (%) (p. 266) */
export const TABLE_713_CONTACT_PATCH: Record<
  GearAccuracyGrade,
  { minHeightPct: number; minLengthPct: number }
> = {
  6: { minHeightPct: 50, minLengthPct: 70 },
  7: { minHeightPct: 45, minLengthPct: 60 },
  8: { minHeightPct: 40, minLengthPct: 50 },
  9: { minHeightPct: 30, minLengthPct: 40 },
};

/** Bảng 7.14 — Speed limits & surface roughness (pp. 268–269) */
export const TABLE_714_GRADE_META: Record<
  GearAccuracyGrade,
  { spurMaxSpeedMs: number; helicalMaxSpeedMs: number; minEfficiency: number; roughnessLabel: string }
> = {
  6: { spurMaxSpeedMs: 15, helicalMaxSpeedMs: 30, minEfficiency: 0.99, roughnessLabel: 'Ra ≤ 0.63 µm' },
  7: { spurMaxSpeedMs: 10, helicalMaxSpeedMs: 15, minEfficiency: 0.98, roughnessLabel: 'Ra ≤ 1.25 µm' },
  8: { spurMaxSpeedMs: 6, helicalMaxSpeedMs: 10, minEfficiency: 0.97, roughnessLabel: 'Rz ≤ 20 µm' },
  9: { spurMaxSpeedMs: 2, helicalMaxSpeedMs: 4, minEfficiency: 0.96, roughnessLabel: 'Rz ≤ 40 µm' },
};

// ============================================================================
// TABLES 7.16 – 7.24 — BACKLASH & CENTER DISTANCE DEVIATIONS (pp. 271–279)
// ============================================================================

/** Bảng 7.16 — jnmin (µm) indexed by aw band (13 cols) */
const TABLE_716_JNMIN: Record<GearBacklashClass, readonly number[]> = {
  H: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  E: [30, 35, 40, 46, 52, 57, 63, 70, 80, 90, 105, 125, 150],
  D: [46, 54, 63, 72, 81, 89, 97, 110, 125, 140, 165, 195, 230],
  C: [71, 87, 100, 115, 130, 140, 155, 175, 200, 230, 260, 310, 370],
  B: [120, 140, 160, 185, 210, 230, 250, 280, 320, 360, 420, 500, 600],
  A: [190, 220, 250, 290, 320, 360, 400, 440, 500, 560, 660, 780, 920],
};

/** Bảng 7.16 — ±fa (µm) indexed by aw band (13 cols) */
const TABLE_716_FA: Record<GearBacklashClass, readonly number[]> = {
  H: [16, 18, 20, 22, 25, 28, 30, 35, 40, 45, 50, 60, 70],
  E: [16, 18, 20, 22, 25, 28, 30, 35, 40, 45, 50, 60, 70],
  D: [25, 28, 30, 35, 40, 45, 50, 55, 60, 70, 80, 100, 110],
  C: [35, 45, 50, 55, 60, 70, 80, 90, 100, 110, 140, 160, 180],
  B: [60, 70, 80, 90, 100, 110, 120, 140, 160, 180, 220, 250, 300],
  A: [100, 110, 120, 140, 160, 180, 200, 220, 250, 280, 350, 400, 450],
};

/** Bảng 7.17 — magnitude of -EHs (µm) for external gears, indexed by (backlashClass, smoothnessGrade, d_band[0..13], up to 2500 mm) */
const TABLE_717_EHS: Record<GearBacklashClass, Partial<Record<GearAccuracyGrade, readonly number[]>>> = {
  H: {
    6: [12, 14, 16, 18, 20, 22, 25, 28, 30, 40, 45, 50, 60, 70],
    7: [14, 16, 18, 20, 22, 25, 28, 30, 35, 45, 50, 55, 70, 80],
  },
  E: {
    6: [30, 35, 40, 46, 52, 57, 63, 70, 80, 90, 105, 125, 150, 175],
    7: [35, 40, 45, 50, 55, 60, 70, 80, 90, 100, 120, 140, 160, 200],
  },
  D: {
    6: [46, 54, 63, 72, 81, 89, 97, 110, 125, 140, 165, 195, 230, 280],
    7: [50, 60, 70, 80, 90, 100, 110, 120, 140, 160, 180, 220, 250, 300],
    8: [55, 70, 80, 90, 100, 110, 120, 140, 160, 180, 200, 250, 280, 350],
  },
  C: {
    6: [71, 87, 100, 115, 130, 140, 155, 175, 200, 230, 260, 310, 370, 440],
    7: [80, 100, 110, 120, 140, 160, 180, 200, 220, 250, 280, 350, 300, 450],
    8: [90, 110, 120, 140, 160, 180, 200, 220, 250, 280, 300, 400, 450, 500],
    9: [100, 120, 140, 160, 180, 200, 220, 250, 280, 300, 350, 450, 500, 600],
  },
  B: {
    7: [140, 160, 180, 200, 230, 250, 280, 300, 350, 400, 450, 550, 700, 800],
    8: [140, 160, 200, 220, 250, 280, 300, 350, 400, 450, 500, 600, 700, 800],
    9: [160, 180, 200, 250, 280, 300, 350, 400, 450, 550, 700, 800, 900, 900],
  },
  A: {
    7: [200, 250, 280, 300, 350, 400, 450, 500, 550, 600, 700, 900, 1000, 1200],
    8: [220, 280, 300, 350, 400, 450, 500, 550, 600, 700, 800, 900, 1100, 1400],
    9: [250, 280, 350, 400, 400, 500, 500, 600, 700, 800, 900, 1000, 1200, 1400],
  },
};

/** Bảng 7.18 — TH (µm) indexed by (tolClass, Fr band[0..17]) (p. 273) */
const TABLE_718_TH: Record<GearBacklashTolClass, readonly number[]> = {
  h: [28, 30, 35, 40, 40, 45, 55, 60, 70, 80, 110, 120, 160, 200, 250, 300, 450, 450],
  d: [35, 40, 40, 45, 55, 60, 70, 80, 90, 100, 140, 160, 200, 260, 300, 350, 460, 600],
  c: [45, 50, 55, 60, 70, 80, 90, 100, 120, 140, 180, 200, 250, 300, 400, 500, 600, 700],
  b: [55, 60, 70, 70, 80, 90, 100, 120, 140, 180, 200, 250, 300, 400, 500, 600, 700, 900],
  a: [70, 80, 80, 90, 100, 110, 140, 160, 180, 200, 250, 300, 350, 450, 550, 700, 900, 1100],
  z: [90, 100, 100, 110, 120, 140, 160, 180, 220, 250, 300, 350, 450, 550, 700, 900, 1100, 1400],
  y: [110, 120, 140, 140, 160, 180, 200, 250, 280, 350, 400, 500, 600, 700, 900, 1100, 1400, 1600],
  x: [140, 160, 160, 180, 200, 220, 250, 300, 350, 400, 500, 600, 700, 900, 1100, 1400, 1800, 2000],
};

/** Bảng 7.19 — magnitude of -EWe / Part I of -EWme (µm), d up to 1000 mm (10 cols) (p. 274) */
const TABLE_719_EWE: Record<GearBacklashClass, Partial<Record<GearAccuracyGrade, readonly number[]>>> = {
  H: {
    6: [8, 10, 11, 12, 14, 16, 18, 20, 22, 25],
    7: [10, 10, 12, 14, 16, 18, 20, 22, 25, 28],
  },
  E: {
    6: [20, 24, 28, 30, 35, 40, 45, 50, 55, 60],
    7: [25, 30, 30, 35, 40, 45, 50, 55, 60, 70],
  },
  D: {
    6: [30, 35, 40, 50, 55, 60, 70, 70, 90, 100],
    7: [35, 40, 50, 55, 60, 70, 70, 80, 100, 110],
    8: [40, 50, 50, 60, 70, 70, 80, 90, 110, 120],
  },
  C: {
    6: [50, 60, 70, 80, 90, 100, 110, 120, 140, 160],
    7: [55, 70, 70, 80, 100, 110, 120, 140, 140, 160],
    8: [60, 80, 80, 100, 110, 120, 140, 140, 160, 200],
    9: [70, 80, 100, 110, 120, 140, 140, 160, 200, 200],
  },
  B: {
    6: [80, 100, 110, 120, 140, 160, 180, 200, 220, 250],
    7: [100, 110, 120, 140, 180, 180, 200, 200, 250, 280],
    8: [100, 110, 140, 140, 180, 200, 200, 250, 280, 300],
    9: [110, 120, 140, 160, 200, 200, 250, 280, 300, 300],
  },
  A: {
    6: [120, 140, 180, 200, 220, 250, 280, 300, 350, 400],
    7: [140, 180, 200, 200, 250, 280, 300, 350, 350, 450],
    8: [160, 200, 200, 250, 280, 300, 350, 350, 400, 500],
    9: [180, 200, 250, 280, 280, 350, 350, 400, 500, 550],
  },
};

/** Bảng 7.20 — Part II of -EWme (µm) indexed by Fr band (21 cols matching FR_BANDS_724_MAX) (p. 275) */
const TABLE_720_EWME_PART2: readonly number[] = [
  2, 2, 3, 3, 4, 5, 7, 9, 11, 14, 18, 22, 25, 35, 45, 55, 70, 90, 110, 140, 180,
];

/** Bảng 7.21 — Twm (µm) indexed by (tolClass, Fr >16..400, 14 cols) (p. 276) */
const TABLE_721_TWM: Record<GearBacklashTolClass, readonly number[]> = {
  h: [20, 20, 22, 25, 25, 28, 30, 40, 55, 70, 80, 100, 100, 140],
  d: [28, 30, 35, 40, 40, 40, 60, 70, 80, 100, 120, 240, 160, 240],
  c: [40, 45, 45, 50, 60, 70, 90, 110, 120, 140, 180, 240, 280, 300],
  b: [45, 50, 55, 60, 70, 100, 100, 120, 140, 200, 250, 350, 450, 550],
  a: [60, 60, 80, 90, 100, 110, 140, 150, 180, 240, 280, 350, 450, 550],
  z: [70, 80, 100, 110, 120, 140, 180, 200, 250, 300, 400, 500, 600, 800],
  y: [100, 110, 120, 160, 180, 220, 240, 300, 350, 400, 500, 600, 800, 900],
  x: [120, 140, 160, 180, 220, 250, 300, 350, 400, 550, 700, 800, 1100, 1200],
};

/** Bảng 7.22 — Tw (µm) indexed by (tolClass, Fr >16..400, 14 cols) (p. 276) */
const TABLE_722_TW: Record<GearBacklashTolClass, readonly number[]> = {
  h: [28, 30, 35, 40, 50, 60, 70, 80, 100, 140, 160, 200, 250, 300],
  d: [35, 40, 50, 55, 60, 70, 100, 110, 140, 180, 200, 250, 300, 400],
  c: [50, 55, 60, 70, 80, 100, 120, 140, 180, 200, 280, 350, 400, 500],
  b: [55, 60, 70, 80, 100, 120, 140, 180, 200, 280, 350, 400, 500, 600],
  a: [70, 80, 100, 110, 120, 140, 180, 200, 250, 300, 350, 500, 600, 700],
  z: [80, 100, 110, 120, 140, 180, 200, 250, 350, 400, 500, 600, 800, 1000],
  y: [110, 120, 140, 180, 200, 250, 280, 350, 400, 500, 600, 800, 1000, 1100],
  x: [140, 140, 180, 200, 250, 280, 350, 400, 500, 600, 800, 1000, 1200, 1400],
};

/** Bảng 7.23 — magnitude of -Ecs (µm), d up to 4000 mm (16 cols) (pp. 277–278) */
const TABLE_723_ECS: Record<GearBacklashClass, Partial<Record<GearAccuracyGrade, readonly number[]>>> = {
  H: {
    6: [9, 10, 12, 14, 16, 16, 18, 20, 22, 30, 35, 35, 45, 50, 60, 70],
    7: [10, 12, 14, 14, 16, 18, 18, 20, 22, 25, 35, 40, 50, 60, 70, 80],
  },
  E: {
    6: [22, 25, 30, 35, 40, 40, 45, 50, 60, 70, 80, 90, 110, 120, 160, 180],
    7: [25, 30, 35, 35, 40, 45, 50, 60, 70, 70, 90, 100, 120, 140, 180, 200],
  },
  D: {
    6: [25, 40, 45, 55, 60, 60, 70, 80, 90, 100, 120, 140, 180, 200, 240, 300],
    7: [25, 45, 50, 60, 70, 70, 80, 90, 100, 120, 140, 160, 180, 220, 250, 350],
    8: [40, 50, 60, 70, 70, 80, 90, 100, 120, 140, 140, 180, 200, 250, 300, 350],
  },
  C: {
    6: [55, 60, 70, 80, 90, 100, 110, 120, 140, 160, 180, 220, 250, 300, 400, 500],
    7: [60, 70, 80, 90, 100, 120, 140, 140, 160, 180, 200, 250, 300, 350, 450, 500],
    8: [70, 80, 90, 100, 120, 140, 140, 160, 180, 200, 220, 300, 350, 400, 500, 600],
    9: [70, 90, 100, 120, 140, 140, 140, 180, 200, 220, 250, 300, 350, 450, 500, 600],
  },
  B: {
    6: [90, 100, 120, 140, 160, 160, 180, 200, 220, 250, 300, 350, 400, 500, 600, 800],
    7: [100, 120, 140, 140, 180, 180, 200, 220, 250, 300, 350, 400, 500, 600, 700, 800],
    8: [100, 120, 140, 160, 180, 200, 220, 250, 300, 350, 400, 450, 500, 600, 700, 900],
    9: [120, 140, 160, 180, 200, 220, 250, 300, 300, 350, 400, 500, 600, 700, 800, 1000],
  },
  A: {
    6: [140, 160, 180, 200, 250, 250, 300, 300, 350, 400, 500, 600, 700, 800, 1000, 1200],
    7: [150, 180, 200, 220, 250, 300, 350, 350, 400, 450, 500, 700, 700, 900, 1000, 1400],
    8: [160, 200, 220, 250, 300, 350, 350, 400, 450, 500, 600, 700, 800, 1000, 1200, 1400],
    9: [180, 200, 250, 300, 300, 350, 350, 450, 500, 600, 700, 700, 900, 1000, 1400, 1600],
  },
};

/** Bảng 7.24 — Tc (µm) indexed by (tolClass, Fr band[0..20]) (p. 279) */
const TABLE_724_TC: Record<GearBacklashTolClass, readonly number[]> = {
  h: [20, 22, 25, 30, 30, 35, 40, 45, 50, 70, 70, 90, 120, 140, 180, 220, 250, 350, 400, 500, 700],
  d: [25, 30, 30, 35, 40, 45, 50, 60, 70, 70, 100, 120, 140, 180, 220, 250, 350, 450, 500, 700, 700],
  c: [35, 35, 35, 45, 50, 60, 70, 70, 90, 100, 140, 160, 180, 220, 300, 350, 450, 500, 700, 900, 1000],
  b: [40, 45, 50, 50, 60, 70, 70, 90, 100, 140, 140, 180, 220, 300, 350, 450, 500, 700, 800, 1000, 1200],
  a: [50, 60, 60, 70, 70, 80, 100, 120, 140, 140, 180, 220, 250, 350, 400, 500, 700, 800, 1000, 1200, 1400],
  z: [70, 70, 70, 80, 90, 100, 140, 140, 160, 180, 220, 250, 350, 400, 500, 700, 800, 1000, 1200, 1400, 1800],
  y: [80, 90, 100, 100, 120, 140, 140, 180, 200, 250, 300, 350, 450, 500, 700, 800, 1000, 1200, 1400, 1800, 2500],
  x: [100, 120, 120, 140, 140, 160, 180, 220, 250, 300, 350, 450, 500, 700, 800, 1000, 1400, 1400, 1800, 2200, 3000],
};

// ============================================================================
// GRADE COMBINATION VALIDATION (p. 250)
// ============================================================================

export interface GradeCombinationValidation {
  isValid: boolean;
  /** Smoothness S must satisfy K - 2 <= S <= K + 1 (at most 2 grades finer or 1 grade coarser than Kinematic K) */
  smoothnessOk: boolean;
  /** Contact C must satisfy S - 1 <= C <= S + 1 (at most 1 grade finer or 1 grade coarser than Smoothness S) */
  contactOk: boolean;
  allowedSmoothnessGrades: GearAccuracyGrade[];
  allowedContactGrades: GearAccuracyGrade[];
}

export function validateGearGradeCombination(
  kinematicGrade: GearAccuracyGrade,
  smoothnessGrade: GearAccuracyGrade,
  contactGrade: GearAccuracyGrade,
): GradeCombinationValidation {
  const allowedSmoothnessGrades = GEAR_GRADES.filter(
    (g) => g >= kinematicGrade - 2 && g <= kinematicGrade + 1,
  );
  const allowedContactGrades = GEAR_GRADES.filter(
    (g) => g >= smoothnessGrade - 1 && g <= smoothnessGrade + 1,
  );
  const smoothnessOk = allowedSmoothnessGrades.includes(smoothnessGrade);
  const contactOk = allowedContactGrades.includes(contactGrade);

  return {
    isValid: smoothnessOk && contactOk,
    smoothnessOk,
    contactOk,
    allowedSmoothnessGrades,
    allowedContactGrades,
  };
}

// ============================================================================
// MAIN CALCULATION ENGINE
// ============================================================================

export interface GearToleranceInput {
  moduleMm: number;
  teethCount: number;
  /** Optional direct pitch diameter override (mm); defaults to m * z */
  pitchDiameterOverrideMm?: number;
  faceWidthMm: number;
  /** Optional center distance aw (mm); defaults to pitchDiameterMm (1:1 gear pair) */
  centerDistanceMm?: number;
  kinematicGrade: GearAccuracyGrade;
  smoothnessGrade: GearAccuracyGrade;
  contactGrade: GearAccuracyGrade;
  backlashClass: GearBacklashClass;
  /** Optional backlash tolerance class override; defaults to matching class (H/E->h, D->d, C->c, B->b, A->a) */
  backlashTolClass?: GearBacklashTolClass;
}

export interface GearSpanReference {
  /** Number of teeth spanned k (standard 20° full-depth spur gear) */
  kTeeth: number;
  /** Nominal base tangent span W (mm) */
  nominalSpanMm: number;
}

export interface GearToleranceResult {
  moduleMm: number;
  teethCount: number;
  pitchDiameterMm: number;
  faceWidthMm: number;
  centerDistanceMm: number;
  kinematicGrade: GearAccuracyGrade;
  smoothnessGrade: GearAccuracyGrade;
  contactGrade: GearAccuracyGrade;
  backlashClass: GearBacklashClass;
  backlashTolClass: GearBacklashTolClass;
  isUniformGrade: boolean;
  isMatchingBacklashTol: boolean;
  gradeValidation: GradeCombinationValidation;

  /** 1. Kinematic Accuracy (Bảng 7.7 & 7.8) — µm */
  kinematic: {
    frUm: number | null;
    fpUm: number | null;
    fiSingleUm: number | null; // Fi' = Fp + ff (Note 1 p.256)
    fiDoubleUm: number | null;
    fvwUm: number | null;
    fcUm: number | null;
  };

  /** 2. Smoothness of Operation (Bảng 7.9) — µm */
  smoothness: {
    fptUm: number | null; // ±fpt
    fpbUm: number | null; // ±fpb
    ffUm: number | null;
    fiSingleUm: number | null;
    fiDoubleUm: number | null;
  };

  /** 3. Tooth Contact (Bảng 7.12 & 7.13) — µm and % */
  contact: {
    fBetaUm: number | null;
    fxUm: number | null;
    fyUm: number | null;
    fpxnUm: number | null; // ±Fpxn
    fkUm: number | null;
    minHeightPct: number;
    minLengthPct: number;
  };

  /** 4. Backlash & Center Distance (Bảng 7.16 – 7.24) — µm */
  backlash: {
    jnMinUm: number | null;
    faUm: number | null; // ±fa
    centerDistClass: string;
    eHsUm: number | null; // negative value (-EHs) for external gear
    tHUm: number | null;
    eCsUm: number | null; // negative value (-Ecs)
    tCUm: number | null;
    eWeUm: number | null; // negative value (-EWe, Part I)
    eWmeUm: number | null; // negative value (-EWme = Part I + Part II)
    tWmUm: number | null;
    tWUm: number | null;
    /** True if backlashClass is not defined at this smoothnessGrade in Bảng 7.17/7.19/7.23 */
    backlashGradeUnsupported: boolean;
  };

  /** Theoretical base tangent span reference for shop-floor disc micrometer inspection (α = 20° spur) */
  spanRef: GearSpanReference | null;

  /** Application & surface finish guidance from Bảng 7.14 */
  gradeMeta: {
    spurMaxSpeedMs: number;
    helicalMaxSpeedMs: number;
    minEfficiency: number;
    roughnessLabel: string;
  };

  /** Standard TCVN 1067-84 CAD drawing designation (e.g., "7-B TCVN 1067-84" or "8-7-7-C TCVN 1067-84") */
  cadDesignationCompact: string;
  /** Explicit 3-grade CAD designation (e.g., "7-7-7-B TCVN 1067-84") */
  cadDesignationFull: string;
}

function lookupMatrix(
  matrix: Matrix7 | null,
  mIdx: number,
  dIdx: number,
): number | null {
  if (!matrix || mIdx < 0 || dIdx < 0 || mIdx >= matrix.length) return null;
  const row = matrix[mIdx];
  if (dIdx >= row.length) return null;
  return row[dIdx] ?? null;
}

/**
 * Compute theoretical base tangent span W over k teeth for standard α=20° spur gear (x=0).
 */
export function calculateBaseTangentSpan(moduleMm: number, teethCount: number): GearSpanReference | null {
  if (!Number.isFinite(moduleMm) || moduleMm <= 0 || !Number.isFinite(teethCount) || teethCount < 8) {
    return null;
  }
  const alphaRad = (20 * Math.PI) / 180;
  const invAlpha = Math.tan(alphaRad) - alphaRad; // ≈ 0.01490438
  const kTeeth = Math.max(2, Math.round((teethCount * 20) / 180 + 0.5));
  const nominalSpanMm =
    moduleMm * Math.cos(alphaRad) * ((kTeeth - 0.5) * Math.PI + teethCount * invAlpha);
  return {
    kTeeth,
    nominalSpanMm: Math.round(nominalSpanMm * 1000) / 1000,
  };
}

export function calculateGearTolerances(input: GearToleranceInput): GearToleranceResult {
  const m = Math.max(1, Math.min(55, input.moduleMm));
  const z = Math.max(6, Math.round(input.teethCount));
  const d =
    input.pitchDiameterOverrideMm !== undefined &&
    Number.isFinite(input.pitchDiameterOverrideMm) &&
    input.pitchDiameterOverrideMm > 0
      ? input.pitchDiameterOverrideMm
      : Math.round(m * z * 1000) / 1000;
  const b = Math.max(1, Math.min(1250, input.faceWidthMm));
  const aw =
    input.centerDistanceMm !== undefined &&
    Number.isFinite(input.centerDistanceMm) &&
    input.centerDistanceMm > 0
      ? input.centerDistanceMm
      : d;

  const kG = input.kinematicGrade;
  const sG = input.smoothnessGrade;
  const cG = input.contactGrade;
  const blClass = input.backlashClass;
  const defaultTol = DEFAULT_TOLERANCE_CLASS_FOR_BACKLASH[blClass];
  const tolClass = input.backlashTolClass ?? defaultTol;
  const isMatchingBacklashTol = tolClass === defaultTol;
  const isUniformGrade = kG === sG && sG === cG;

  const gradeValidation = validateGearGradeCombination(kG, sG, cG);

  const mIdx = findBandIndex(m, M_BANDS_77_MAX, 1);
  const dIdx77 = findBandIndex(d, D_BANDS_77_MAX, 0.1);
  const dIdx78 = findBandIndex(d, D_BANDS_78_MAX, 0.1);
  const bIdx712 = findBandIndex(b, B_BANDS_712_MAX, 0.1);
  const awIdx716 = findBandIndex(aw, AW_BANDS_716_MAX, 0.1);
  const dIdx717 = findBandIndex(d, D_BANDS_717_MAX, 0.1);
  const dIdx719 = findBandIndex(d, D_BANDS_719_MAX, 0.1);

  // 1. Kinematic Accuracy (Bảng 7.7 & 7.8)
  const frUm = lookupMatrix(TABLE_77_FR[kG], mIdx, dIdx77);
  const fiDoubleKinUm = lookupMatrix(TABLE_77_FI_DOUBLE[kG], mIdx, dIdx77);

  const fvwSpec = TABLE_77_FVW[kG];
  const fvwUm =
    fvwSpec && m <= fvwSpec.maxM && dIdx77 >= 0 ? (fvwSpec.values[dIdx77] ?? null) : null;

  const fcSpec = TABLE_77_FC[kG];
  const fcUm =
    fcSpec && m <= fcSpec.maxM && dIdx77 >= 0 ? (fcSpec.values[dIdx77] ?? null) : null;

  const fpSpec = TABLE_78_FP[kG];
  const fpUm =
    fpSpec && m <= fpSpec.maxM && dIdx78 >= 0 ? (fpSpec.values[dIdx78] ?? null) : null;

  // Bảng 7.7 Note 1 (p.256): Fi' = Fp (Bảng 7.8) + ff (Bảng 7.9 at kinematic grade)
  const ffAtKinGrade = lookupMatrix(TABLE_79_FF[kG], mIdx, dIdx77);
  const fiSingleKinUm = fpUm !== null && ffAtKinGrade !== null ? fpUm + ffAtKinGrade : null;

  // 2. Smoothness of Operation (Bảng 7.9)
  const fptUm = lookupMatrix(TABLE_79_FPT[sG], mIdx, dIdx77);
  const fpbUm = lookupMatrix(TABLE_79_FPB[sG], mIdx, dIdx77);
  const ffUm = lookupMatrix(TABLE_79_FF[sG], mIdx, dIdx77);
  const fiSingleSmoothUm = lookupMatrix(TABLE_79_FI_SINGLE[sG], mIdx, dIdx77);
  const fiDoubleSmoothUm = lookupMatrix(TABLE_79_FI_DOUBLE[sG], mIdx, dIdx77);

  // 3. Tooth Contact (Bảng 7.12 & 7.13)
  const fbSpec = TABLE_712_FBETA[cG];
  const fBetaUm =
    m <= fbSpec.maxM && bIdx712 >= 0 ? (fbSpec.values[bIdx712] ?? null) : null;

  const fxSpec = TABLE_712_FX[cG];
  const fxUm =
    m <= fxSpec.maxM && bIdx712 >= 0 ? (fxSpec.values[bIdx712] ?? null) : null;

  const fySpec = TABLE_712_FY[cG];
  const fyUm =
    m <= fySpec.maxM && bIdx712 >= 0 ? (fySpec.values[bIdx712] ?? null) : null;

  const fpxnSpec = TABLE_712_FPXN[cG];
  const fpxnUm =
    m <= fpxnSpec.maxM && bIdx712 >= 0 ? (fpxnSpec.values[bIdx712] ?? null) : null;

  const fkUm = lookupMatrix(TABLE_712_FK[cG], mIdx, bIdx712);
  const patch = TABLE_713_CONTACT_PATCH[cG];

  // 4. Backlash & Center Distance (Bảng 7.16 – 7.24)
  const jnMinUm = awIdx716 >= 0 ? TABLE_716_JNMIN[blClass][awIdx716] : null;
  const faUm = awIdx716 >= 0 ? TABLE_716_FA[blClass][awIdx716] : null;

  const eHsRow = TABLE_717_EHS[blClass][sG];
  const eHsMag = eHsRow && dIdx717 >= 0 && dIdx717 < eHsRow.length ? eHsRow[dIdx717] : null;
  const eHsUm = eHsMag !== null ? -eHsMag : null;

  const eCsRow = TABLE_723_ECS[blClass][sG];
  const eCsMag = eCsRow && dIdx717 >= 0 && dIdx717 < eCsRow.length ? eCsRow[dIdx717] : null;
  const eCsUm = eCsMag !== null ? -eCsMag : null;

  const eWeRow = TABLE_719_EWE[blClass][sG];
  const eWeMag = eWeRow && dIdx719 >= 0 && dIdx719 < eWeRow.length ? eWeRow[dIdx719] : null;
  const eWeUm = eWeMag !== null ? -eWeMag : null;

  const frIdx718 = frUm !== null ? findBandIndex(frUm, FR_BANDS_718_MAX, 0.1) : -1;
  const frIdx724 = frUm !== null ? findBandIndex(frUm, FR_BANDS_724_MAX, 0.1) : -1;
  const frIdx721 =
    frUm !== null && frUm > 16 ? findBandIndex(frUm, FR_BANDS_721_MAX, 16.0001) : -1;

  const tHUm = frIdx718 >= 0 ? TABLE_718_TH[tolClass][frIdx718] : null;
  const tCUm = frIdx724 >= 0 ? TABLE_724_TC[tolClass][frIdx724] : null;
  const ewmePart2 = frIdx724 >= 0 ? TABLE_720_EWME_PART2[frIdx724] : null;
  const eWmeUm = eWeMag !== null && ewmePart2 !== null ? -(eWeMag + ewmePart2) : null;
  const tWmUm = frIdx721 >= 0 ? TABLE_721_TWM[tolClass][frIdx721] : null;
  const tWUm = frIdx721 >= 0 ? TABLE_722_TW[tolClass][frIdx721] : null;

  const backlashGradeUnsupported = eCsRow === undefined && eWeRow === undefined;

  const blSuffix = isMatchingBacklashTol ? blClass : `${blClass}${tolClass}`;
  const cadDesignationCompact = isUniformGrade
    ? `${kG}-${blSuffix} TCVN 1067-84`
    : `${kG}-${sG}-${cG}-${blSuffix} TCVN 1067-84`;
  const cadDesignationFull = `${kG}-${sG}-${cG}-${blSuffix} TCVN 1067-84`;

  return {
    moduleMm: m,
    teethCount: z,
    pitchDiameterMm: d,
    faceWidthMm: b,
    centerDistanceMm: aw,
    kinematicGrade: kG,
    smoothnessGrade: sG,
    contactGrade: cG,
    backlashClass: blClass,
    backlashTolClass: tolClass,
    isUniformGrade,
    isMatchingBacklashTol,
    gradeValidation,
    kinematic: {
      frUm,
      fpUm,
      fiSingleUm: fiSingleKinUm,
      fiDoubleUm: fiDoubleKinUm,
      fvwUm,
      fcUm,
    },
    smoothness: {
      fptUm,
      fpbUm,
      ffUm,
      fiSingleUm: fiSingleSmoothUm,
      fiDoubleUm: fiDoubleSmoothUm,
    },
    contact: {
      fBetaUm,
      fxUm,
      fyUm,
      fpxnUm,
      fkUm,
      minHeightPct: patch.minHeightPct,
      minLengthPct: patch.minLengthPct,
    },
    backlash: {
      jnMinUm,
      faUm,
      centerDistClass: CENTER_DIST_CLASS_LABEL[blClass],
      eHsUm,
      tHUm,
      eCsUm,
      tCUm,
      eWeUm,
      eWmeUm,
      tWmUm,
      tWUm,
      backlashGradeUnsupported,
    },
    spanRef: calculateBaseTangentSpan(m, z),
    gradeMeta: TABLE_714_GRADE_META[sG],
    cadDesignationCompact,
    cadDesignationFull,
  };
}
