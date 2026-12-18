import { describe, expect, it } from 'vitest';
import {
  calculateFit,
  calculateHoleTolerance,
  calculateShaftTolerance,
  computeToleranceFactor,
  erf,
  evaluateActualFit,
  evaluateMeasuredPart,
  getMainStep,
  getStandardToleranceUm,
  HOLE_LETTERS,
  normalCdf,
  resolveFitSystem,
  SHAFT_LETTERS,
} from './iso286Engine';
import {
  lookupAngularTolerance,
  lookupChamferTolerance,
  lookupLinearTolerance,
} from './iso2768Engine';

describe('ISO 286-1 / ISO 286-2 Mandatory Benchmark Suite', () => {
  it('Benchmark 1: Ø50 H7/g6 → Clearance Fit (Smax = +50 µm, Smin = +9 µm)', () => {
    const res = calculateFit(50, 'H', 7, 'g', 6);
    expect(res.hole.upperUm).toBe(25);
    expect(res.hole.lowerUm).toBe(0);
    expect(res.hole.itUm).toBe(25);
    expect(res.hole.maxMm).toBe(50.025);
    expect(res.hole.minMm).toBe(50);

    expect(res.shaft.upperUm).toBe(-9);
    expect(res.shaft.lowerUm).toBe(-25);
    expect(res.shaft.itUm).toBe(16);
    expect(res.shaft.maxMm).toBe(49.991);
    expect(res.shaft.minMm).toBe(49.975);

    expect(res.fitType).toBe('clearance');
    expect(res.clearanceMaxUm).toBe(50);
    expect(res.clearanceMinUm).toBe(9);
    expect(res.interferenceMaxUm).toBeNull();
    expect(res.interferenceMinUm).toBeNull();
    expect(res.fitToleranceUm).toBe(41);
    expect(res.holeCalloutMm).toBe('Ø50 H7 (+0.025 / 0)');
    expect(res.shaftCalloutMm).toBe('Ø50 g6 (-0.009 / -0.025)');
  });

  it('Benchmark 2: Ø30 H7/k6 → Transition Fit (Smax = +19 µm, Nmax = 15 µm)', () => {
    const res = calculateFit(30, 'H', 7, 'k', 6);
    expect(res.hole.upperUm).toBe(21);
    expect(res.hole.lowerUm).toBe(0);
    expect(res.hole.itUm).toBe(21);

    expect(res.shaft.upperUm).toBe(15);
    expect(res.shaft.lowerUm).toBe(2);
    expect(res.shaft.itUm).toBe(13);

    expect(res.fitType).toBe('transition');
    expect(res.clearanceMaxUm).toBe(19);
    expect(res.interferenceMaxUm).toBe(15);
    expect(res.clearanceMinUm).toBeNull();
    expect(res.interferenceMinUm).toBeNull();
    expect(res.fitToleranceUm).toBe(34);
  });

  it('Benchmark 3: Ø40 H7/p6 → Interference Fit (Nmax = 42 µm, Nmin = 1 µm)', () => {
    const res = calculateFit(40, 'H', 7, 'p', 6);
    expect(res.hole.upperUm).toBe(25);
    expect(res.hole.lowerUm).toBe(0);

    expect(res.shaft.upperUm).toBe(42);
    expect(res.shaft.lowerUm).toBe(26);

    expect(res.fitType).toBe('interference');
    expect(res.interferenceMaxUm).toBe(42);
    expect(res.interferenceMinUm).toBe(1);
    expect(res.clearanceMaxUm).toBeNull();
    expect(res.clearanceMinUm).toBeNull();
    expect(res.fitToleranceUm).toBe(41);
  });

  it('Benchmark 4: Ø25 JS7 (±10.5 µm) & Ø100 h6 (0 / -22 µm)', () => {
    const js7 = calculateHoleTolerance(25, 'JS', 7);
    expect(js7.upperUm).toBe(10.5);
    expect(js7.lowerUm).toBe(-10.5);
    expect(js7.itUm).toBe(21);
    expect(js7.maxMm).toBe(25.0105);
    expect(js7.minMm).toBe(24.9895);

    const h6 = calculateShaftTolerance(100, 'h', 6);
    expect(h6.upperUm).toBe(0);
    expect(h6.lowerUm).toBe(-22);
    expect(h6.itUm).toBe(22);
    expect(h6.maxMm).toBe(100);
    expect(h6.minMm).toBe(99.978);
  });
});

describe('ISO 286-1 Delta (Δ) Rule, Tolerance Factors & Edge Cases', () => {
  it('Applies Δ = IT_n - IT_{n-1} correctly for K, M, N (<=IT8) and P-ZC (<=IT7)', () => {
    // Ø50 (30–50): IT6=16, IT7=25 (Δ7=9), IT8=39 (Δ8=14)
    // K7: ei(k)=+2 -> ES = -2 + 9 = +7, EI = 7 - 25 = -18
    const k7 = calculateHoleTolerance(50, 'K', 7);
    expect(k7.upperUm).toBe(7);
    expect(k7.lowerUm).toBe(-18);
    expect(k7.deltaAppliedUm).toBe(9);

    // K8: ei(k)=+2 -> ES = -2 + 14 = +12, EI = 12 - 39 = -27
    const k8 = calculateHoleTolerance(50, 'K', 8);
    expect(k8.upperUm).toBe(12);
    expect(k8.lowerUm).toBe(-27);

    // N7: ei(n)=+17 -> ES = -17 + 9 = -8, EI = -8 - 25 = -33
    const n7 = calculateHoleTolerance(50, 'N', 7);
    expect(n7.upperUm).toBe(-8);
    expect(n7.lowerUm).toBe(-33);

    // N9 (>IT8, D>3): ES = 0, EI = -62
    const n9 = calculateHoleTolerance(50, 'N', 9);
    expect(n9.upperUm).toBe(0);
    expect(n9.lowerUm).toBe(-62);

    // P7 (<=IT7): ei(p)=+26 -> ES = -26 + 9 = -17, EI = -17 - 25 = -42
    const p7 = calculateHoleTolerance(50, 'P', 7);
    expect(p7.upperUm).toBe(-17);
    expect(p7.lowerUm).toBe(-42);

    // P8 (>=IT8): NO Δ -> ES = -26, EI = -26 - 39 = -65
    const p8 = calculateHoleTolerance(50, 'P', 8);
    expect(p8.upperUm).toBe(-26);
    expect(p8.lowerUm).toBe(-65);
    expect(p8.deltaAppliedUm).toBe(0);
  });

  it('Computes Shaft Basis fits (e.g. Ø50 K7/h6, P7/h6) matching Hole Basis equivalence', () => {
    // Ø50 P7 (-17/-42) / h6 (0/-16) -> Nmax = 42, Nmin = 1 (identical to H7/p6!)
    const p7h6 = calculateFit(50, 'P', 7, 'h', 6);
    expect(p7h6.fitType).toBe('interference');
    expect(p7h6.interferenceMaxUm).toBe(42);
    expect(p7h6.interferenceMinUm).toBe(1);
  });

  it('Supports large diameters >500 mm up to 3150 mm with factor I', () => {
    const step = getMainStep(1000);
    expect(step.label).toBe('>800–1000 mm');
    expect(step.factorSymbol).toBe('I');
    expect(step.factorValue).toBeCloseTo(computeToleranceFactor(Math.sqrt(800 * 1000), true).value, 6);

    const fit = calculateFit(1000, 'H', 7, 'g', 6);
    expect(fit.hole.upperUm).toBe(90);
    expect(fit.hole.lowerUm).toBe(0);
    expect(fit.shaft.upperUm).toBe(-26);
    expect(fit.shaft.lowerUm).toBe(-82);
    expect(fit.fitType).toBe('clearance');
    expect(fit.clearanceMinUm).toBe(26);
    expect(fit.clearanceMaxUm).toBe(172);

    // Upper boundary 3150 mm
    const maxStep = getStandardToleranceUm(3150, 7);
    expect(maxStep.itUm).toBe(210);
    expect(maxStep.isStandardDefined).toBe(true);
  });

  it('Handles every single hole and shaft letter across boundary sizes without throwing', () => {
    for (const d of [1, 3, 10, 50, 250, 500, 1200, 3150]) {
      for (const h of HOLE_LETTERS) {
        const res = calculateHoleTolerance(d, h, 7);
        expect(res.upperUm).toBeGreaterThanOrEqual(res.lowerUm);
      }
      for (const s of SHAFT_LETTERS) {
        const res = calculateShaftTolerance(d, s, 6);
        expect(res.upperUm).toBeGreaterThanOrEqual(res.lowerUm);
      }
    }
  });
});

describe('ISO 2768-1 General Tolerances Engine', () => {
  it('Looks up linear, chamfer, and angular tolerances accurately', () => {
    expect(lookupLinearTolerance(50, 'm').deviationMm).toBe(0.3);
    expect(lookupLinearTolerance(50, 'f').deviationMm).toBe(0.15);
    expect(lookupLinearTolerance(2, 'v').deviationMm).toBeNull();
    expect(lookupLinearTolerance(2500, 'f').deviationMm).toBeNull();
    expect(lookupLinearTolerance(2500, 'c').deviationMm).toBe(4.0);

    expect(lookupChamferTolerance(2.5, 'm').deviationMm).toBe(0.2);
    expect(lookupChamferTolerance(5, 'c').deviationMm).toBe(1.0);
    expect(lookupChamferTolerance(10, 'f').deviationMm).toBe(1.0);

    expect(lookupAngularTolerance(25, 'm').deviationStr).toBe('±0°30′');
    expect(lookupAngularTolerance(100, 'c').deviationStr).toBe('±0°30′');
    expect(lookupAngularTolerance(500, 'v').deviationStr).toBe('±0°20′');
  });
});

describe('Transition Fit 6σ Statistical Probability Engine', () => {
  it('Evaluates Abramowitz & Stegun erf and normalCdf with high precision', () => {
    expect(erf(0)).toBeCloseTo(0, 7);
    expect(normalCdf(0)).toBeCloseTo(0.5, 7);
    expect(normalCdf(1.959964)).toBeCloseTo(0.975, 5);
    expect(normalCdf(-1.959964)).toBeCloseTo(0.025, 5);
  });

  it('Verifies Ø30 H7/k6: Sm = +2 µm, σS ≈ 4.116 µm, P_clearance ≈ 68.6%, P_interference ≈ 31.4%', () => {
    const res = calculateFit(30, 'H', 7, 'k', 6);
    expect(res.fitType).toBe('transition');
    expect(res.hole.itUm).toBe(21);
    expect(res.shaft.itUm).toBe(13);
    expect(res.clearanceMaxUm).toBe(19);
    expect(res.interferenceMaxUm).toBe(15);

    const prob = res.transitionProbability;
    expect(prob).not.toBeNull();
    expect(prob!.meanClearanceUm).toBeCloseTo(2, 6);
    expect(prob!.sigmaFitUm).toBeCloseTo(4.116363, 3);
    expect(prob!.clearanceProbabilityPct).toBeCloseTo(68.65, 1);
    expect(prob!.interferenceProbabilityPct).toBeCloseTo(31.35, 1);
    expect(prob!.probableMaxClearanceUm).toBeCloseTo(2 + 3 * 4.116363, 3);
    expect(prob!.probableMaxInterferenceUm).toBeCloseTo(3 * 4.116363 - 2, 3);
    expect(prob!.clearanceProbabilityPct + prob!.interferenceProbabilityPct).toBeCloseTo(100, 10);
  });

  it('Verifies Ø50 H7/m6: Sm = -4.5 µm and P_interference > P_clearance', () => {
    const res = calculateFit(50, 'H', 7, 'm', 6);
    expect(res.fitType).toBe('transition');
    expect(res.hole.itUm).toBe(25);
    expect(res.shaft.itUm).toBe(16);
    expect(res.clearanceMaxUm).toBe(16);
    expect(res.interferenceMaxUm).toBe(25);

    const prob = res.transitionProbability;
    expect(prob).not.toBeNull();
    expect(prob!.meanClearanceUm).toBeCloseTo(-4.5, 6);
    expect(prob!.interferenceProbabilityPct).toBeGreaterThan(prob!.clearanceProbabilityPct);
    expect(prob!.interferenceProbabilityPct).toBeCloseTo(81.85, 1);
    expect(prob!.clearanceProbabilityPct).toBeCloseTo(18.15, 1);
    expect(prob!.clearanceProbabilityPct + prob!.interferenceProbabilityPct).toBeCloseTo(100, 10);
  });

  it('Ensures P_clearance + P_interference = 100% across transition fits and null for non-transition fits', () => {
    const transitionCases: Array<[number, 'H' | 'K' | 'M', 7, 'js' | 'k' | 'm' | 'n' | 'h', 6]> = [
      [30, 'H', 7, 'js', 6],
      [30, 'H', 7, 'k', 6],
      [50, 'H', 7, 'm', 6],
      [50, 'H', 7, 'n', 6],
      [50, 'K', 7, 'h', 6],
      [50, 'M', 7, 'h', 6],
    ];

    for (const [d, hL, hG, sL, sG] of transitionCases) {
      const res = calculateFit(d, hL, hG, sL, sG);
      if (res.fitType === 'transition') {
        expect(res.transitionProbability).not.toBeNull();
        const sum =
          res.transitionProbability!.clearanceProbabilityPct +
          res.transitionProbability!.interferenceProbabilityPct;
        expect(sum).toBeCloseTo(100, 10);
      }
    }

    // Clearance & Interference fits must return null
    expect(calculateFit(50, 'H', 7, 'g', 6).transitionProbability).toBeNull();
    expect(calculateFit(40, 'H', 7, 'p', 6).transitionProbability).toBeNull();
  });
});

describe('Measured Part Go / No-Go Checker', () => {
  it('Verifies Ø50 H7/g6: Hole 50.012 & Shaft 49.985 → PASS & +27 µm actual clearance', () => {
    const fit = calculateFit(50, 'H', 7, 'g', 6);
    const holeEval = evaluateMeasuredPart(50.012, fit.hole);
    const shaftEval = evaluateMeasuredPart(49.985, fit.shaft);
    const actual = evaluateActualFit(50.012, 49.985);

    expect(holeEval).not.toBeNull();
    expect(holeEval!.status).toBe('pass');
    expect(holeEval!.deviationFromNominalUm).toBe(12);
    expect(holeEval!.limitOffsetUm).toBe(12); // min(25-12=13, 12-0=12)

    expect(shaftEval).not.toBeNull();
    expect(shaftEval!.status).toBe('pass');
    expect(shaftEval!.deviationFromNominalUm).toBe(-15);
    expect(shaftEval!.limitOffsetUm).toBe(6); // min(-9-(-15)=6, -15-(-25)=10)

    expect(actual).not.toBeNull();
    expect(actual!.kind).toBe('clearance');
    expect(actual!.actualClearanceUm).toBe(27);
    expect(actual!.actualClearanceMm).toBe(0.027);
  });

  it('Verifies Ø50 H7 oversize (50.030 → +5 µm) and undersize (49.995 → -5 µm) plus actual interference', () => {
    const fit = calculateFit(50, 'H', 7, 'g', 6);
    const over = evaluateMeasuredPart(50.03, fit.hole);
    expect(over!.status).toBe('oversize');
    expect(over!.limitOffsetUm).toBe(5);
    expect(over!.limitOffsetMm).toBe(0.005);

    const under = evaluateMeasuredPart(49.995, fit.hole);
    expect(under!.status).toBe('undersize');
    expect(under!.limitOffsetUm).toBe(-5);
    expect(under!.limitOffsetMm).toBe(-0.005);

    const actualInterf = evaluateActualFit(50.005, 50.018);
    expect(actualInterf!.kind).toBe('interference');
    expect(actualInterf!.actualClearanceUm).toBe(-13);
    expect(actualInterf!.actualClearanceMm).toBe(-0.013);
  });
});

describe('Assembly Tier & IT-Grade Manufacturing Feasibility', () => {
  it('Classifies assembly tiers and heavy shrink threshold (Nmax > 0.001 * D) accurately', () => {
    expect(calculateFit(50, 'H', 11, 'c', 11).manufacturingGuidance.assemblyTier).toBe('hand');
    expect(calculateFit(50, 'H', 7, 'g', 6).manufacturingGuidance.assemblyTier).toBe('hand');
    expect(calculateFit(50, 'H', 7, 'k', 6).manufacturingGuidance.assemblyTier).toBe('mallet');

    // Ø50 H7/p6: Nmax = 42 µm <= 50 µm (0.001 * 50 mm) -> Hydraulic Press
    const p6 = calculateFit(50, 'H', 7, 'p', 6).manufacturingGuidance;
    expect(p6.assemblyTier).toBe('press');
    expect(p6.isHeavyShrink).toBe(false);

    // Ø50 H7/s6: Nmax = 59 µm > 50 µm (0.001 * 50 mm) -> Heavy Shrink Fit
    const s6 = calculateFit(50, 'H', 7, 's', 6).manufacturingGuidance;
    expect(s6.assemblyTier).toBe('shrink');
    expect(s6.isHeavyShrink).toBe(true);
  });

  it('Maps tightest IT grade to machining process and beginner precision warning', () => {
    const g6 = calculateFit(50, 'H', 7, 'g', 6).manufacturingGuidance;
    expect(g6.tightestGrade).toBe(6);
    expect(g6.drivingElement).toBe('shaft');
    expect(g6.machiningTier).toBe('grinding');
    expect(g6.showPrecisionWarning).toBe(true);

    const f7 = calculateFit(50, 'H', 8, 'f', 7).manufacturingGuidance;
    expect(f7.tightestGrade).toBe(7);
    expect(f7.machiningTier).toBe('fine_cnc');
    expect(f7.showPrecisionWarning).toBe(false);

    const c11 = calculateFit(50, 'H', 11, 'c', 11).manufacturingGuidance;
    expect(c11.tightestGrade).toBe(11);
    expect(c11.drivingElement).toBe('both');
    expect(c11.machiningTier).toBe('standard');
    expect(c11.showPrecisionWarning).toBe(false);

    const c12 = calculateFit(50, 'H', 12, 'c', 12).manufacturingGuidance;
    expect(c12.tightestGrade).toBe(12);
    expect(c12.machiningTier).toBe('rough');
    expect(c12.showPrecisionWarning).toBe(false);
  });

  it('Resolves Fit System state accurately from Hole and Shaft letters', () => {
    expect(resolveFitSystem('H', 'g', 'shaft')).toBe('hole');
    expect(resolveFitSystem('K', 'h', 'hole')).toBe('shaft');
    expect(resolveFitSystem('H', 'h', 'hole')).toBe('hole');
    expect(resolveFitSystem('H', 'h', 'shaft')).toBe('shaft');
    expect(resolveFitSystem('K', 'g', 'hole')).toBe('custom');
    expect(resolveFitSystem('K', 'g', 'shaft')).toBe('custom');
  });
});
