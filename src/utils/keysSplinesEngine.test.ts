import { describe, expect, it } from 'vitest';
import {
  calculateParallelKey,
  calculateStraightSpline,
  getKeyDepthToleranceMm,
  lookupParallelKeyRow,
  PARALLEL_KEY_TABLE,
  SPLINE_SIZES,
} from './keysSplinesEngine';

describe('Parallel Keys Engine (Bảng 4.1, 4.4, 4.5 — TCVN 4216–4218-86)', () => {
  it('contains all 26 textbook diameter steps covering 6 mm to 500 mm continuously', () => {
    expect(PARALLEL_KEY_TABLE.length).toBe(26);
    expect(PARALLEL_KEY_TABLE[0].dMin).toBe(6);
    expect(PARALLEL_KEY_TABLE[PARALLEL_KEY_TABLE.length - 1].dMax).toBe(500);
    for (let i = 1; i < PARALLEL_KEY_TABLE.length; i++) {
      expect(PARALLEL_KEY_TABLE[i].dMin).toBe(PARALLEL_KEY_TABLE[i - 1].dMax);
    }
  });

  it('looks up Ø30 mm parallel key accurately (b×h = 8×7, t1 = 4.0, t2 = 3.3, tol +0.2)', () => {
    const res = calculateParallelKey(30, 'normal');
    expect(res).not.toBeNull();
    expect(res!.row.b).toBe(8);
    expect(res!.row.h).toBe(7);
    expect(res!.row.t1).toBe(4.0);
    expect(res!.row.t2).toBe(3.3);
    expect(res!.t1.tolMm).toBe(0.2);
    expect(res!.t1.minMm).toBe(4.0);
    expect(res!.t1.maxMm).toBe(4.2);
    expect(res!.t1.drawingDimNominalMm).toBe(26.0);
    expect(res!.t1.drawingDimMinMm).toBe(25.8);
    expect(res!.t1.drawingDimMaxMm).toBe(26.0);
    expect(res!.t2.drawingDimNominalMm).toBe(33.3);
    expect(res!.t2.drawingDimMaxMm).toBe(33.5);
    expect(res!.keyHeightTolerance.designation).toBe('h11');

    // Width b = 8 mm (step >6–10 mm): IT9 = 36 µm
    // Key h9: 0 / -36 µm
    // Shaft N9: 0 / -36 µm -> Transition fit Smax = +36, Nmax = 36 µm
    // Hub JS9: +18 / -18 µm -> Transition fit Smax = +54, Nmax = 18 µm
    expect(res!.shaftKeyFit.shaft.upperUm).toBe(0);
    expect(res!.shaftKeyFit.shaft.lowerUm).toBe(-36);
    expect(res!.shaftKeyFit.hole.designation).toBe('N9');
    expect(res!.shaftKeyFit.hole.upperUm).toBe(0);
    expect(res!.shaftKeyFit.hole.lowerUm).toBe(-36);
    expect(res!.shaftKeyFit.clearanceMaxUm).toBe(36);
    expect(res!.shaftKeyFit.interferenceMaxUm).toBe(36);

    expect(res!.hubKeyFit.hole.designation).toBe('JS9');
    expect(res!.hubKeyFit.hole.upperUm).toBe(18);
    expect(res!.hubKeyFit.hole.lowerUm).toBe(-18);
    expect(res!.hubKeyFit.clearanceMaxUm).toBe(54);
    expect(res!.hubKeyFit.interferenceMaxUm).toBe(18);
  });

  it('looks up Ø50 mm parallel key accurately (b×h = 14×9, t1 = 5.5, t2 = 3.8) across free/tight modes', () => {
    const freeRes = calculateParallelKey(50, 'free');
    expect(freeRes).not.toBeNull();
    expect(freeRes!.row.b).toBe(14);
    expect(freeRes!.row.h).toBe(9);
    expect(freeRes!.row.t1).toBe(5.5);
    expect(freeRes!.row.t2).toBe(3.8);

    // b = 14 mm (>10–18 mm): IT9 = 43 µm, IT10 = 70 µm
    // Key h9: 0 / -43 µm
    // Free Shaft H9: +43 / 0 -> Clearance fit Smax = +86, Smin = 0
    expect(freeRes!.shaftKeyFit.hole.designation).toBe('H9');
    expect(freeRes!.shaftKeyFit.fitType).toBe('clearance');
    expect(freeRes!.shaftKeyFit.clearanceMaxUm).toBe(86);
    expect(freeRes!.shaftKeyFit.clearanceMinUm).toBe(0);

    // Free Hub D10: EI = +50, ES = +120 -> Clearance fit Smax = +163, Smin = +50
    expect(freeRes!.hubKeyFit.hole.designation).toBe('D10');
    expect(freeRes!.hubKeyFit.hole.lowerUm).toBe(50);
    expect(freeRes!.hubKeyFit.hole.upperUm).toBe(120);
    expect(freeRes!.hubKeyFit.fitType).toBe('clearance');
    expect(freeRes!.hubKeyFit.clearanceMaxUm).toBe(163);
    expect(freeRes!.hubKeyFit.clearanceMinUm).toBe(50);

    // Tight mode: Shaft P9 & Hub P9 (ES = -18, EI = -61 for >10–18 mm)
    const tightRes = calculateParallelKey(50, 'tight');
    expect(tightRes!.shaftKeyFit.hole.designation).toBe('P9');
    expect(tightRes!.hubKeyFit.hole.designation).toBe('P9');
    expect(tightRes!.shaftKeyFit.hole.upperUm).toBe(-18);
    expect(tightRes!.shaftKeyFit.hole.lowerUm).toBe(-61);
    expect(tightRes!.shaftKeyFit.interferenceMaxUm).toBe(61);
  });

  it('applies Bảng 4.5 depth tolerances (+0.1, +0.2, +0.3) and h9 for h <= 6 mm', () => {
    expect(getKeyDepthToleranceMm(6)).toBe(0.1);
    expect(getKeyDepthToleranceMm(7)).toBe(0.2);
    expect(getKeyDepthToleranceMm(18)).toBe(0.2);
    expect(getKeyDepthToleranceMm(20)).toBe(0.3);

    const small = calculateParallelKey(20, 'normal');
    expect(small!.row.b).toBe(6);
    expect(small!.row.h).toBe(6);
    expect(small!.keyHeightTolerance.designation).toBe('h9');
    expect(small!.t1.tolMm).toBe(0.1);

    expect(lookupParallelKeyRow(5.9)).toBeNull();
    expect(lookupParallelKeyRow(501)).toBeNull();
  });
});

describe('Straight-Sided Splines Engine (Bảng 4.6–4.14 — TCVN 2324-78)', () => {
  it('populates Light (15), Medium (20), and Heavy (18) series from Bảng 4.6', () => {
    expect(SPLINE_SIZES.light.length).toBe(15);
    expect(SPLINE_SIZES.medium.length).toBe(20);
    expect(SPLINE_SIZES.heavy.length).toBe(18);
  });

  it('matches Hình 4-6b exact textbook example: d - 8 × 36 H7/f7 × 40 H12/a11 × 7 D9/h9', () => {
    const size = SPLINE_SIZES.light.find((s) => s.z === 8 && s.d === 36 && s.D === 40);
    expect(size).toBeDefined();
    expect(size!.b).toBe(7);

    const calc = calculateStraightSpline(size!, 'd', 'sliding');
    expect(calc.cadDesignation).toBe('d - 8 × 36 H7/f7 × 40 H12/a11 × 7 D9/h9');

    // Verify exact ISO 286 µm limits for d = 36 mm (>30–50 mm) H7/f7:
    // H7: +25 / 0; f7: -25 / -50 -> Clearance fit Smax = +75, Smin = +25 µm
    expect(calc.minorD.fit!.hole.upperUm).toBe(25);
    expect(calc.minorD.fit!.hole.lowerUm).toBe(0);
    expect(calc.minorD.fit!.shaft.upperUm).toBe(-25);
    expect(calc.minorD.fit!.shaft.lowerUm).toBe(-50);
    expect(calc.minorD.fit!.clearanceMinUm).toBe(25);
    expect(calc.minorD.fit!.clearanceMaxUm).toBe(75);

    // Non-centering D = 40 mm H12/a11: H12 (+250/0), a11 (-310/-470)
    expect(calc.majorD.role).toBe('non_centering');
    expect(calc.majorD.fit!.hole.upperUm).toBe(250);
    expect(calc.majorD.fit!.shaft.upperUm).toBe(-310);

    // Width b = 7 mm (>6–10 mm) D9/h9: D9 (+76/+40), h9 (0/-36) -> Smin = +40, Smax = +112
    expect(calc.widthB.fit!.hole.lowerUm).toBe(40);
    expect(calc.widthB.fit!.hole.upperUm).toBe(76);
    expect(calc.widthB.fit!.shaft.upperUm).toBe(0);
    expect(calc.widthB.fit!.shaft.lowerUm).toBe(-36);
    expect(calc.widthB.fit!.clearanceMinUm).toBe(40);
    expect(calc.widthB.fit!.clearanceMaxUm).toBe(112);
  });

  it('computes Medium series 8 × 36 × 42 centered on D (fixed) and centered on b (sliding)', () => {
    const med = SPLINE_SIZES.medium.find((s) => s.z === 8 && s.d === 36 && s.D === 42);
    expect(med).toBeDefined();
    expect(med!.b).toBe(7);
    expect(med!.d1).toBe(33.5);

    const onDFixed = calculateStraightSpline(med!, 'D', 'fixed');
    expect(onDFixed.cadDesignation).toBe('D - 8 × 36 H11 × 42 H7/js6 × 7 F8/js7');
    expect(onDFixed.majorD.role).toBe('centering');
    expect(onDFixed.majorD.fit!.fitType).toBe('transition');
    expect(onDFixed.minorD.role).toBe('non_centering');
    expect(onDFixed.minorD.hubOnlyTolerance!.designation).toBe('H11');
    expect(onDFixed.minorD.shaftMinReliefMm).toBe(33.5);

    const onBSliding = calculateStraightSpline(med!, 'b', 'sliding');
    expect(onBSliding.cadDesignation).toBe('b - 8 × 36 H11 × 42 H12/a11 × 7 D9/f8');
    expect(onBSliding.widthB.role).toBe('centering');
    expect(onBSliding.widthB.fit!.fitType).toBe('clearance');
    expect(onBSliding.majorD.designation).toBe('H12/a11');
  });
});
