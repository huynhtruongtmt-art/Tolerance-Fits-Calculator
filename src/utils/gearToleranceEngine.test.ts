import { describe, expect, it } from 'vitest';
import {
  calculateBaseTangentSpan,
  calculateGearTolerances,
  validateGearGradeCombination,
} from './gearToleranceEngine';

describe('Cylindrical Gear Tolerance Engine (TCVN 1067-84 / GOST 1643-81)', () => {
  it('verifies benchmark case: m=3, z=40 (d=120 mm), b=40 mm, aw=120 mm, 7-7-7-B', () => {
    const res = calculateGearTolerances({
      moduleMm: 3,
      teethCount: 40,
      faceWidthMm: 40,
      centerDistanceMm: 120,
      kinematicGrade: 7,
      smoothnessGrade: 7,
      contactGrade: 7,
      backlashClass: 'B',
    });

    expect(res.pitchDiameterMm).toBe(120);
    expect(res.isUniformGrade).toBe(true);
    expect(res.gradeValidation.isValid).toBe(true);
    expect(res.cadDesignationCompact).toBe('7-B TCVN 1067-84');
    expect(res.cadDesignationFull).toBe('7-7-7-B TCVN 1067-84');

    // 1. Kinematic (Bảng 7.7 & 7.8 — Grade 7, m=3 in 1..3.5, d=120 in ≤125 / >101.8..200.5)
    expect(res.kinematic.frUm).toBe(36);
    expect(res.kinematic.fvwUm).toBe(22);
    expect(res.kinematic.fiDoubleUm).toBe(50);
    expect(res.kinematic.fcUm).toBe(22);
    expect(res.kinematic.fpUm).toBe(63);
    expect(res.kinematic.fiSingleUm).toBe(74); // Fp(63) + ff(11)

    // 2. Smoothness (Bảng 7.9 — Grade 7)
    expect(res.smoothness.fptUm).toBe(14);
    expect(res.smoothness.fpbUm).toBe(13);
    expect(res.smoothness.ffUm).toBe(11);
    expect(res.smoothness.fiSingleUm).toBe(25);
    expect(res.smoothness.fiDoubleUm).toBe(20);

    // 3. Contact (Bảng 7.12 & 7.13 — Grade 7, b=40 in ≤40)
    expect(res.contact.fBetaUm).toBe(11);
    expect(res.contact.fxUm).toBe(11);
    expect(res.contact.fyUm).toBe(5.6);
    expect(res.contact.fpxnUm).toBe(16);
    expect(res.contact.fkUm).toBe(22);
    expect(res.contact.minHeightPct).toBe(45);
    expect(res.contact.minLengthPct).toBe(60);

    // 4. Backlash (Bảng 7.16–7.24 — Class B/b, aw=120, d=120, Fr=36 in >32..40)
    expect(res.backlash.jnMinUm).toBe(140);
    expect(res.backlash.faUm).toBe(70);
    expect(res.backlash.centerDistClass).toBe('V');
    expect(res.backlash.eHsUm).toBe(-160);
    expect(res.backlash.tHUm).toBe(120);
    expect(res.backlash.eCsUm).toBe(-120);
    expect(res.backlash.tCUm).toBe(90);
    expect(res.backlash.eWeUm).toBe(-110);
    expect(res.backlash.eWmeUm).toBe(-119); // -(110 + 9)
    expect(res.backlash.tWmUm).toBe(60);
    expect(res.backlash.tWUm).toBe(80);
  });

  it('verifies mixed-grade benchmark: m=3, z=40 (d=120 mm), b=40 mm, 8-7-7-C', () => {
    const res = calculateGearTolerances({
      moduleMm: 3,
      teethCount: 40,
      faceWidthMm: 40,
      centerDistanceMm: 120,
      kinematicGrade: 8,
      smoothnessGrade: 7,
      contactGrade: 7,
      backlashClass: 'C',
    });

    expect(res.isUniformGrade).toBe(false);
    expect(res.gradeValidation.isValid).toBe(true);
    expect(res.cadDesignationCompact).toBe('8-7-7-C TCVN 1067-84');

    // Kinematic at Grade 8: Fr=45, Fvw=28, Fi''=63, Fp=90, Fi'=90+14=104
    expect(res.kinematic.frUm).toBe(45);
    expect(res.kinematic.fvwUm).toBe(28);
    expect(res.kinematic.fiDoubleUm).toBe(63);
    expect(res.kinematic.fpUm).toBe(90);
    expect(res.kinematic.fiSingleUm).toBe(104);

    // Smoothness at Grade 7
    expect(res.smoothness.fptUm).toBe(14);
    expect(res.smoothness.fpbUm).toBe(13);
    expect(res.smoothness.ffUm).toBe(11);

    // Contact at Grade 7
    expect(res.contact.fBetaUm).toBe(11);
    expect(res.contact.minHeightPct).toBe(45);
    expect(res.contact.minLengthPct).toBe(60);

    // Backlash Class C/c at Fr=45 (>40..50), aw=120, d=120
    expect(res.backlash.jnMinUm).toBe(87);
    expect(res.backlash.faUm).toBe(45);
    expect(res.backlash.eHsUm).toBe(-100);
    expect(res.backlash.tHUm).toBe(120);
    expect(res.backlash.eCsUm).toBe(-70);
    expect(res.backlash.tCUm).toBe(90);
    expect(res.backlash.eWeUm).toBe(-70);
    expect(res.backlash.eWmeUm).toBe(-81); // -(70 + 11)
  });

  it('matches exact textbook worked example on page 275 (Grade 8, d=300, m=5, Class C -> -EWme = -128 µm)', () => {
    const res = calculateGearTolerances({
      moduleMm: 5,
      teethCount: 60,
      faceWidthMm: 60,
      centerDistanceMm: 300,
      kinematicGrade: 8,
      smoothnessGrade: 8,
      contactGrade: 8,
      backlashClass: 'C',
    });

    expect(res.pitchDiameterMm).toBe(300);
    expect(res.kinematic.frUm).toBe(71); // Bảng 7.7 Grade 8, m=5 (>3.5..6.3), d=300 (>125..400)
    expect(res.backlash.eWeUm).toBe(-110); // Bảng 7.19 Part I
    expect(res.backlash.eWmeUm).toBe(-128); // Part I (-110) + Part II (-18 for Fr=71)
  });

  it('matches textbook non-matching backlash tolerance notation on page 251: 8-7-6-Ba TCVN 1067-84', () => {
    const res = calculateGearTolerances({
      moduleMm: 4,
      teethCount: 35,
      faceWidthMm: 50,
      kinematicGrade: 8,
      smoothnessGrade: 7,
      contactGrade: 6,
      backlashClass: 'B',
      backlashTolClass: 'a',
    });

    expect(res.gradeValidation.isValid).toBe(true);
    expect(res.isMatchingBacklashTol).toBe(false);
    expect(res.cadDesignationCompact).toBe('8-7-6-Ba TCVN 1067-84');
  });

  it('enforces TCVN 1067-84 grade-combination rules (p. 250)', () => {
    // K=9, S=6 is invalid (3 grades finer than K; max allowed is 2 grades finer)
    expect(validateGearGradeCombination(9, 6, 6).smoothnessOk).toBe(false);
    expect(validateGearGradeCombination(9, 6, 6).isValid).toBe(false);

    // K=6, S=8 is invalid (2 grades coarser than K; max allowed is 1 grade coarser)
    expect(validateGearGradeCombination(6, 8, 8).smoothnessOk).toBe(false);

    // K=7, S=7, C=9 is invalid (C cannot differ from S by more than 1 grade)
    expect(validateGearGradeCombination(7, 7, 9).contactOk).toBe(false);
    expect(validateGearGradeCombination(7, 7, 9).isValid).toBe(false);

    // Valid mixed: K=8, S=6 (2 finer), C=7 (1 coarser than S)
    expect(validateGearGradeCombination(8, 6, 7).isValid).toBe(true);
  });

  it('computes standard 20° spur gear base tangent span W over k teeth accurately', () => {
    const span = calculateBaseTangentSpan(3, 40);
    expect(span).not.toBeNull();
    expect(span!.kTeeth).toBe(5);
    // W = 3 * cos(20°) * (4.5 * pi + 40 * 0.01490438) ≈ 41.537 mm
    expect(span!.nominalSpanMm).toBeCloseTo(41.537, 2);
  });
});
