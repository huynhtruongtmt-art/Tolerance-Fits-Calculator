import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Cog,
  Copy,
  KeyRound,
  Wrench,
} from 'lucide-react';
import type { Translations } from '../i18n/translations';
import {
  formatDeviationMm,
  formatDeviationUm,
  formatLimitMm,
  type FitCalculationResult,
} from '../utils/iso286Engine';
import {
  calculateParallelKey,
  calculateStraightSpline,
  SPLINE_SIZES,
  type ParallelKeyCalculation,
  type ParallelKeyFitMode,
  type SplineAssemblyClass,
  type SplineCalculation,
  type SplineCentering,
  type SplineDimensionAnalysis,
  type SplineSeries,
} from '../utils/keysSplinesEngine';
import type { DisplayUnit } from './ToleranceZoneChart';

interface KeysSplinesTabProps {
  isDark: boolean;
  unit: DisplayUnit;
  onUnitChange: (unit: DisplayUnit) => void;
  t: Translations;
}

type SubMode = 'key' | 'spline';

function fmtDev(valUm: number, unit: DisplayUnit): string {
  return unit === 'mm' ? `${formatDeviationMm(valUm)} mm` : `${formatDeviationUm(valUm)} µm`;
}

function fmtTol(valUm: number, unit: DisplayUnit): string {
  if (unit === 'mm') {
    const mm = valUm / 1000;
    const f4 = mm.toFixed(4);
    return `${f4.endsWith('0') ? mm.toFixed(3) : f4} mm`;
  }
  return `${Number.isInteger(valUm) ? valUm : valUm.toFixed(1)} µm`;
}

function fitBadgeStyle(fitType: FitCalculationResult['fitType']) {
  if (fitType === 'clearance') {
    return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35';
  }
  if (fitType === 'transition') {
    return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35';
  }
  return 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35';
}

// ============================================================================
// PURE-SVG DIAGRAM 1: PARALLEL KEY CROSS-SECTION
// ============================================================================

const ParallelKeyDiagram: React.FC<{
  calc: ParallelKeyCalculation;
  isDark: boolean;
  t: Translations;
}> = ({ calc, isDark, t }) => {
  const { row, shaftDiameterMm, shaftKeyFit, hubKeyFit } = calc;

  // Normalized visual geometry so both Ø8 and Ø450 render cleanly
  const cx = 215;
  const cy = 186;
  const rShaft = 78;
  const rHub = 126;

  // Visual key proportions loosely proportional to b/d and h/d but clamped for clarity
  const rawRatioB = row.b / Math.max(shaftDiameterMm, 6);
  const bPx = Math.max(30, Math.min(54, rawRatioB * rShaft * 1.9));
  const hPx = Math.max(24, Math.min(40, (row.h / row.b) * bPx * 1.15));
  const t1Ratio = row.t1 / (row.t1 + row.t2);
  const t1Px = hPx * Math.max(0.48, Math.min(0.64, t1Ratio));
  const t2Px = hPx - t1Px;

  const halfB = bPx / 2;
  // Intersection of vertical keyway wall x = cx ± halfB with shaft circle
  const chordDy = Math.sqrt(Math.max(100, rShaft * rShaft - halfB * halfB));
  const yShaftWallTop = cy - chordDy;
  const yShaftGrooveBottom = cy - rShaft + t1Px;
  const yHubGrooveTop = cy - rShaft - t2Px;
  const keyTopY = yHubGrooveTop + 2.5; // slight top clearance (non-mating h)
  const keyBottomY = yShaftGrooveBottom;

  // Hub annular cutout path (outer circle clockwise, inner bore + hub keyway counter-clockwise via evenodd)
  const hubOuterPath = `M ${cx - rHub} ${cy} A ${rHub} ${rHub} 0 1 0 ${cx + rHub} ${cy} A ${rHub} ${rHub} 0 1 0 ${cx - rHub} ${cy} Z`;
  const hubInnerPath = [
    `M ${cx - halfB} ${yShaftWallTop}`,
    `L ${cx - halfB} ${yHubGrooveTop}`,
    `L ${cx + halfB} ${yHubGrooveTop}`,
    `L ${cx + halfB} ${yShaftWallTop}`,
    `A ${rShaft} ${rShaft} 0 1 1 ${cx - halfB} ${yShaftWallTop}`,
    'Z',
  ].join(' ');

  // Shaft with recessed rectangular keyway
  const shaftPath = [
    `M ${cx - halfB} ${yShaftWallTop}`,
    `L ${cx - halfB} ${yShaftGrooveBottom}`,
    `L ${cx + halfB} ${yShaftGrooveBottom}`,
    `L ${cx + halfB} ${yShaftWallTop}`,
    `A ${rShaft} ${rShaft} 0 1 1 ${cx - halfB} ${yShaftWallTop}`,
    'Z',
  ].join(' ');

  const bgFill = isDark ? '#0b1018' : '#f8fafc';
  const strokeMain = isDark ? '#94a3b8' : '#334155';
  const shaftFill = isDark ? '#1e293b' : '#e2e8f0';
  const hubFill = isDark ? '#131c2b' : '#eef2f6';
  const hatchColor = isDark ? '#334155' : '#cbd5e1';
  const keyFill = isDark ? '#334155' : '#cbd5e1';
  const dimColor = isDark ? '#94a3b8' : '#475569';
  const labelColor = isDark ? '#e2e8f0' : '#0f172a';

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] overflow-hidden shadow-sm">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0d131c] flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
            {t.keysSplines.key.svgTitle}
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {t.keysSplines.key.svgSubtitle}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-mono-tech font-semibold px-2 py-0.5 rounded bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/30">
          <span className="w-2 h-2 rounded-full bg-sky-400" />
          {t.keysSplines.key.svgActiveFitLegend}
        </span>
      </div>

      <div className="p-3 sm:p-4">
        <svg
          viewBox="0 0 460 336"
          className="w-full h-auto max-h-[340px] select-none"
          role="img"
          aria-label={t.keysSplines.key.svgTitle}
        >
          <defs>
            <pattern
              id="keyHubHatch"
              width="9"
              height="9"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line x1="0" y1="0" x2="0" y2="9" stroke={hatchColor} strokeWidth="1.2" />
            </pattern>
            <marker id="ksArrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 8 4 L 0 7 z" fill={dimColor} />
            </marker>
            <marker id="ksArrowCyan" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 8 4 L 0 7 z" fill="#38bdf8" />
            </marker>
            <filter id="ksGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect x="0" y="0" width="460" height="336" rx="10" fill={bgFill} />

          {/* Subtle blueprint grid */}
          <g opacity={isDark ? 0.14 : 0.25} stroke={isDark ? '#334155' : '#cbd5e1'} strokeWidth="0.6">
            {[60, 120, 180, 240, 300, 360, 420].map((x) => (
              <line key={`vx-${x}`} x1={x} y1="10" x2={x} y2="326" />
            ))}
            {[50, 110, 170, 230, 290].map((y) => (
              <line key={`hy-${y}`} x1="10" y1={y} x2="450" y2={y} />
            ))}
          </g>

          {/* Hub Ring (Background + Hatch) */}
          <path d={`${hubOuterPath} ${hubInnerPath}`} fillRule="evenodd" fill={hubFill} />
          <path
            d={`${hubOuterPath} ${hubInnerPath}`}
            fillRule="evenodd"
            fill="url(#keyHubHatch)"
            stroke={strokeMain}
            strokeWidth="1.5"
          />

          {/* Shaft Cross-Section */}
          <path d={shaftPath} fill={shaftFill} stroke={strokeMain} strokeWidth="1.6" />

          {/* Centerlines */}
          <line
            x1={cx - rHub - 16}
            y1={cy}
            x2={cx + rHub + 16}
            y2={cy}
            stroke={dimColor}
            strokeWidth="0.9"
            strokeDasharray="10 4 2 4"
          />
          <line
            x1={cx}
            y1={cy - rHub - 14}
            x2={cx}
            y2={cy + rHub + 14}
            stroke={dimColor}
            strokeWidth="0.9"
            strokeDasharray="10 4 2 4"
          />

          {/* Rectangular Parallel Key */}
          <rect
            x={cx - halfB + 1}
            y={keyTopY}
            width={bPx - 2}
            height={keyBottomY - keyTopY}
            rx="2"
            fill={keyFill}
            stroke={isDark ? '#e2e8f0' : '#0f172a'}
            strokeWidth="1.5"
          />
          {/* Subtle diagonal cross on key end face */}
          <line
            x1={cx - halfB + 4}
            y1={keyTopY + 3}
            x2={cx + halfB - 4}
            y2={keyBottomY - 3}
            stroke={dimColor}
            strokeWidth="0.7"
            opacity="0.45"
          />
          <line
            x1={cx + halfB - 4}
            y1={keyTopY + 3}
            x2={cx - halfB + 4}
            y2={keyBottomY - 3}
            stroke={dimColor}
            strokeWidth="0.7"
            opacity="0.45"
          />

          {/* Highlighted Active Width b Mating Flanks */}
          {/* Hub–Key upper flanks (Sky Cyan) */}
          <g filter="url(#ksGlow)">
            <line
              x1={cx - halfB}
              y1={keyTopY}
              x2={cx - halfB}
              y2={yShaftWallTop}
              stroke="#38bdf8"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <line
              x1={cx + halfB}
              y1={keyTopY}
              x2={cx + halfB}
              y2={yShaftWallTop}
              stroke="#38bdf8"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {/* Shaft–Key lower flanks (Amber Orange) */}
            <line
              x1={cx - halfB}
              y1={yShaftWallTop}
              x2={cx - halfB}
              y2={keyBottomY}
              stroke="#f59e0b"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <line
              x1={cx + halfB}
              y1={yShaftWallTop}
              x2={cx + halfB}
              y2={keyBottomY}
              stroke="#f59e0b"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>

          {/* Dimension: Width b (top) */}
          <line x1={cx - halfB} y1={yHubGrooveTop - 2} x2={cx - halfB} y2={26} stroke="#38bdf8" strokeWidth="0.9" strokeDasharray="3 2" />
          <line x1={cx + halfB} y1={yHubGrooveTop - 2} x2={cx + halfB} y2={26} stroke="#38bdf8" strokeWidth="0.9" strokeDasharray="3 2" />
          <line
            x1={cx - halfB}
            y1={32}
            x2={cx + halfB}
            y2={32}
            stroke="#38bdf8"
            strokeWidth="1.4"
            markerStart="url(#ksArrowCyan)"
            markerEnd="url(#ksArrowCyan)"
          />
          <text x={cx} y={22} textAnchor="middle" fill="#38bdf8" fontSize="11.5" fontWeight="700" className="font-mono-tech">
            b = {row.b} mm (h9)
          </text>

          {/* Dimension: Shaft Diameter Ød */}
          <line
            x1={cx - rShaft + 6}
            y1={cy + 36}
            x2={cx + rShaft - 6}
            y2={cy + 36}
            stroke={dimColor}
            strokeWidth="1.2"
            markerStart="url(#ksArrow)"
            markerEnd="url(#ksArrow)"
          />
          <rect
            x={cx - 32}
            y={cy + 25}
            width="64"
            height="19"
            rx="4"
            fill={shaftFill}
          />
          <text x={cx} y={cy + 39} textAnchor="middle" fill={labelColor} fontSize="11.5" fontWeight="700" className="font-mono-tech">
            Ød = {shaftDiameterMm}
          </text>

          {/* Right-side Dimensions: t2 (Hub depth), t1 (Shaft depth), and h */}
          {/* Extension lines to right */}
          <line x1={cx + halfB + 3} y1={yHubGrooveTop} x2={366} y2={yHubGrooveTop} stroke={dimColor} strokeWidth="0.8" strokeDasharray="3 2" />
          <line x1={cx + halfB + 3} y1={cy - rShaft} x2={352} y2={cy - rShaft} stroke={dimColor} strokeWidth="0.8" strokeDasharray="3 2" />
          <line x1={cx + halfB + 3} y1={yShaftGrooveBottom} x2={366} y2={yShaftGrooveBottom} stroke={dimColor} strokeWidth="0.8" strokeDasharray="3 2" />

          {/* t2 bracket */}
          <line x1={346} y1={yHubGrooveTop} x2={346} y2={cy - rShaft} stroke="#38bdf8" strokeWidth="1.3" />
          <text x={354} y={(yHubGrooveTop + (cy - rShaft)) / 2 + 4} fill="#38bdf8" fontSize="10.5" fontWeight="700" className="font-mono-tech">
            t₂={row.t2.toFixed(1)}
          </text>

          {/* t1 bracket */}
          <line x1={346} y1={cy - rShaft} x2={346} y2={yShaftGrooveBottom} stroke="#f59e0b" strokeWidth="1.3" />
          <text x={354} y={((cy - rShaft) + yShaftGrooveBottom) / 2 + 4} fill="#f59e0b" fontSize="10.5" fontWeight="700" className="font-mono-tech">
            t₁={row.t1.toFixed(1)}
          </text>

          {/* Total height h indicator */}
          <line
            x1={418}
            y1={yHubGrooveTop}
            x2={418}
            y2={yShaftGrooveBottom}
            stroke={dimColor}
            strokeWidth="1.2"
            markerStart="url(#ksArrow)"
            markerEnd="url(#ksArrow)"
          />
          <text x={424} y={(yHubGrooveTop + yShaftGrooveBottom) / 2 + 4} fill={labelColor} fontSize="10.5" fontWeight="700" className="font-mono-tech">
            h={row.h}
          </text>

          {/* Left-side Flank Callout Badges */}
          <g>
            {/* Hub groove badge */}
            <line x1={cx - halfB - 3} y1={yHubGrooveTop + 6} x2={116} y2={yHubGrooveTop + 6} stroke="#38bdf8" strokeWidth="1" />
            <rect
              x="12"
              y={yHubGrooveTop - 8}
              width="104"
              height="26"
              rx="6"
              fill={isDark ? '#0f172a' : '#ffffff'}
              stroke="#38bdf8"
              strokeWidth="1.2"
            />
            <text x="64" y={yHubGrooveTop + 3} textAnchor="middle" fill="#38bdf8" fontSize="9.5" fontWeight="700" className="font-mono-tech">
              {t.keysSplines.key.svgHubLabel}: {hubKeyFit.hole.designation}
            </text>
            <text x="64" y={yHubGrooveTop + 14} textAnchor="middle" fill={dimColor} fontSize="9" className="font-mono-tech">
              {hubKeyFit.hole.designation}/h9
            </text>

            {/* Shaft groove badge */}
            <line x1={cx - halfB - 3} y1={yShaftGrooveBottom - 4} x2={116} y2={yShaftGrooveBottom + 14} stroke="#f59e0b" strokeWidth="1" />
            <rect
              x="12"
              y={yShaftGrooveBottom + 2}
              width="104"
              height="26"
              rx="6"
              fill={isDark ? '#0f172a' : '#ffffff'}
              stroke="#f59e0b"
              strokeWidth="1.2"
            />
            <text x="64" y={yShaftGrooveBottom + 13} textAnchor="middle" fill="#f59e0b" fontSize="9.5" fontWeight="700" className="font-mono-tech">
              {t.keysSplines.key.svgShaftLabel}: {shaftKeyFit.hole.designation}
            </text>
            <text x="64" y={yShaftGrooveBottom + 24} textAnchor="middle" fill={dimColor} fontSize="9" className="font-mono-tech">
              {shaftKeyFit.hole.designation}/h9
            </text>
          </g>

          {/* Bottom Drawing Dimension Callouts: d - t1 and d + t2 */}
          <g className="font-mono-tech" fontSize="10">
            <rect x="14" y="294" width="204" height="28" rx="6" fill={isDark ? '#111722' : '#ffffff'} stroke={isDark ? '#1e293b' : '#cbd5e1'} />
            <text x="24" y="312" fill="#f59e0b" fontWeight="700">
              d − t₁ = {calc.t1.drawingDimNominalMm.toFixed(1)} (0 / −{calc.t1.tolMm.toFixed(1)})
            </text>

            <rect x="242" y="294" width="204" height="28" rx="6" fill={isDark ? '#111722' : '#ffffff'} stroke={isDark ? '#1e293b' : '#cbd5e1'} />
            <text x="252" y="312" fill="#38bdf8" fontWeight="700">
              d + t₂ = {calc.t2.drawingDimNominalMm.toFixed(1)} (+{calc.t2.tolMm.toFixed(1)} / 0)
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
};

// ============================================================================
// PURE-SVG DIAGRAM 2: PROCEDURAL STRAIGHT-SIDED SPLINE CROSS-SECTION
// ============================================================================

const SplineCrossSectionDiagram: React.FC<{
  calc: SplineCalculation;
  isDark: boolean;
  t: Translations;
}> = ({ calc, isDark, t }) => {
  const { size, centering, majorD, minorD, widthB } = calc;
  const cx = 230;
  const cy = 166;
  const rHubOuter = 132;
  const rD = 100;

  // Keep tooth depth visually clear across Light, Medium, and Heavy series
  const rawInnerRatio = size.d / size.D;
  const rd = Math.min(rD - 18, Math.max(54, rD * rawInnerRatio * 0.94));
  const maxHalfB = ((2 * Math.PI * rd) / size.z) * 0.27;
  const halfB = Math.min(maxHalfB, Math.max(3.6, (size.b / size.D) * rD * 0.92));

  // Visual radial clearances emphasize WHICH surface is centering!
  const gapD = centering === 'D' ? 0.8 : 4.2;
  const gapd = centering === 'd' ? 0.8 : 4.2;
  const gapB = centering === 'b' ? 0.6 : 2.2;

  function buildSplinePath(outerR: number, innerR: number, halfW: number): string {
    const z = size.z;
    const cmds: string[] = [];
    const safeHalfW = Math.min(halfW, innerR * 0.85);
    const sIn = Math.sqrt(Math.max(1, innerR * innerR - safeHalfW * safeHalfW));
    const sOut = Math.sqrt(Math.max(1, outerR * outerR - safeHalfW * safeHalfW));

    for (let k = 0; k < z; k++) {
      const theta = -Math.PI / 2 + (2 * Math.PI * k) / z;
      const ux = Math.cos(theta);
      const uy = Math.sin(theta);
      const vx = -uy;
      const vy = ux;

      const rootLx = cx + sIn * ux - safeHalfW * vx;
      const rootLy = cy + sIn * uy - safeHalfW * vy;
      const tipLx = cx + sOut * ux - safeHalfW * vx;
      const tipLy = cy + sOut * uy - safeHalfW * vy;
      const tipRx = cx + sOut * ux + safeHalfW * vx;
      const tipRy = cy + sOut * uy + safeHalfW * vy;
      const rootRx = cx + sIn * ux + safeHalfW * vx;
      const rootRy = cy + sIn * uy + safeHalfW * vy;

      if (k === 0) {
        cmds.push(`M ${rootLx.toFixed(2)} ${rootLy.toFixed(2)}`);
      } else {
        cmds.push(`A ${innerR.toFixed(2)} ${innerR.toFixed(2)} 0 0 1 ${rootLx.toFixed(2)} ${rootLy.toFixed(2)}`);
      }
      cmds.push(`L ${tipLx.toFixed(2)} ${tipLy.toFixed(2)}`);
      cmds.push(`A ${outerR.toFixed(2)} ${outerR.toFixed(2)} 0 0 1 ${tipRx.toFixed(2)} ${tipRy.toFixed(2)}`);
      cmds.push(`L ${rootRx.toFixed(2)} ${rootRy.toFixed(2)}`);
    }
    // Close final root arc back to tooth 0 rootL
    const theta0 = -Math.PI / 2;
    const sIn0 = Math.sqrt(Math.max(1, innerR * innerR - safeHalfW * safeHalfW));
    const rootL0x = cx + sIn0 * Math.cos(theta0) - safeHalfW * -Math.sin(theta0);
    const rootL0y = cy + sIn0 * Math.sin(theta0) - safeHalfW * Math.cos(theta0);
    cmds.push(`A ${innerR.toFixed(2)} ${innerR.toFixed(2)} 0 0 1 ${rootL0x.toFixed(2)} ${rootL0y.toFixed(2)} Z`);
    return cmds.join(' ');
  }

  const shaftPath = buildSplinePath(rD, rd, halfB);
  const hubInnerPath = buildSplinePath(rD + gapD, rd + gapd, halfB + gapB);
  const hubOuterPath = `M ${cx - rHubOuter} ${cy} A ${rHubOuter} ${rHubOuter} 0 1 0 ${cx + rHubOuter} ${cy} A ${rHubOuter} ${rHubOuter} 0 1 0 ${cx - rHubOuter} ${cy} Z`;

  // Highlight primitives for active centering surfaces
  const highlightPaths = useMemo(() => {
    const z = size.z;
    const safeHalfW = Math.min(halfB, rd * 0.85);
    const sIn = Math.sqrt(Math.max(1, rd * rd - safeHalfW * safeHalfW));
    const sOut = Math.sqrt(Math.max(1, rD * rD - safeHalfW * safeHalfW));
    const paths: string[] = [];

    for (let k = 0; k < z; k++) {
      const theta = -Math.PI / 2 + (2 * Math.PI * k) / z;
      const ux = Math.cos(theta);
      const uy = Math.sin(theta);
      const vx = -uy;
      const vy = ux;

      const rootLx = cx + sIn * ux - safeHalfW * vx;
      const rootLy = cy + sIn * uy - safeHalfW * vy;
      const tipLx = cx + sOut * ux - safeHalfW * vx;
      const tipLy = cy + sOut * uy - safeHalfW * vy;
      const tipRx = cx + sOut * ux + safeHalfW * vx;
      const tipRy = cy + sOut * uy + safeHalfW * vy;
      const rootRx = cx + sIn * ux + safeHalfW * vx;
      const rootRy = cy + sIn * uy + safeHalfW * vy;

      if (centering === 'D') {
        paths.push(
          `M ${tipLx.toFixed(2)} ${tipLy.toFixed(2)} A ${rD.toFixed(2)} ${rD.toFixed(2)} 0 0 1 ${tipRx.toFixed(2)} ${tipRy.toFixed(2)}`,
        );
      } else if (centering === 'd') {
        const nextTheta = -Math.PI / 2 + (2 * Math.PI * ((k + 1) % z)) / z;
        const nux = Math.cos(nextTheta);
        const nuy = Math.sin(nextTheta);
        const nvx = -nuy;
        const nvy = nux;
        const nextRootLx = cx + sIn * nux - safeHalfW * nvx;
        const nextRootLy = cy + sIn * nuy - safeHalfW * nvy;
        paths.push(
          `M ${rootRx.toFixed(2)} ${rootRy.toFixed(2)} A ${rd.toFixed(2)} ${rd.toFixed(2)} 0 0 1 ${nextRootLx.toFixed(2)} ${nextRootLy.toFixed(2)}`,
        );
      } else {
        paths.push(`M ${rootLx.toFixed(2)} ${rootLy.toFixed(2)} L ${tipLx.toFixed(2)} ${tipLy.toFixed(2)}`);
        paths.push(`M ${rootRx.toFixed(2)} ${rootRy.toFixed(2)} L ${tipRx.toFixed(2)} ${tipRy.toFixed(2)}`);
      }
    }
    return paths;
  }, [size.z, halfB, rd, rD, centering]);

  const bgFill = isDark ? '#0b1018' : '#f8fafc';
  const strokeMain = isDark ? '#94a3b8' : '#334155';
  const shaftFill = isDark ? '#1e293b' : '#dce6f2';
  const hubFill = isDark ? '#131c2b' : '#eef2f6';
  const hatchColor = isDark ? '#334155' : '#cbd5e1';
  const dimColor = isDark ? '#94a3b8' : '#475569';
  const accentColor = centering === 'D' ? '#38bdf8' : centering === 'd' ? '#f59e0b' : '#10b981';

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] overflow-hidden shadow-sm">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0d131c] flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
            {t.keysSplines.spline.svgTitle} ({size.label})
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {t.keysSplines.spline.svgSubtitle}
          </p>
        </div>
        <span
          className="inline-flex items-center gap-1.5 text-[10.5px] font-mono-tech font-bold px-2.5 py-0.5 rounded border"
          style={{
            backgroundColor: `${accentColor}1f`,
            borderColor: `${accentColor}66`,
            color: accentColor,
          }}
        >
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accentColor }} />
          {t.keysSplines.spline.centeringNames[centering].short}
        </span>
      </div>

      <div className="p-3 sm:p-4">
        <svg
          viewBox="0 0 460 340"
          className="w-full h-auto max-h-[345px] select-none"
          role="img"
          aria-label={t.keysSplines.spline.svgTitle}
        >
          <defs>
            <pattern
              id="splineHubHatch"
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line x1="0" y1="0" x2="0" y2="8" stroke={hatchColor} strokeWidth="1.1" />
            </pattern>
            <filter id="splineGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="2.6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <marker id="spArrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 8 4 L 0 7 z" fill={dimColor} />
            </marker>
          </defs>

          <rect x="0" y="0" width="460" height="340" rx="10" fill={bgFill} />

          {/* Centerlines */}
          <line x1={cx - rHubOuter - 16} y1={cy} x2={cx + rHubOuter + 16} y2={cy} stroke={dimColor} strokeWidth="0.85" strokeDasharray="10 4 2 4" opacity="0.7" />
          <line x1={cx} y1={cy - rHubOuter - 10} x2={cx} y2={cy + rHubOuter + 14} stroke={dimColor} strokeWidth="0.85" strokeDasharray="10 4 2 4" opacity="0.7" />

          {/* Hub Ring with Splined Bore */}
          <path d={`${hubOuterPath} ${hubInnerPath}`} fillRule="evenodd" fill={hubFill} />
          <path
            d={`${hubOuterPath} ${hubInnerPath}`}
            fillRule="evenodd"
            fill="url(#splineHubHatch)"
            stroke={strokeMain}
            strokeWidth="1.4"
          />

          {/* Splined Shaft */}
          <path d={shaftPath} fill={shaftFill} stroke={strokeMain} strokeWidth="1.4" />

          {/* Dashed Reference Circles for D and d */}
          <circle cx={cx} cy={cy} r={rD} fill="none" stroke={centering === 'D' ? accentColor : dimColor} strokeWidth="0.85" strokeDasharray="4 3" opacity={centering === 'D' ? 0.85 : 0.45} />
          <circle cx={cx} cy={cy} r={rd} fill="none" stroke={centering === 'd' ? accentColor : dimColor} strokeWidth="0.85" strokeDasharray="4 3" opacity={centering === 'd' ? 0.85 : 0.45} />

          {/* Glowing Active Centering Surfaces */}
          <g filter="url(#splineGlow)" fill="none" stroke={accentColor} strokeWidth="4" strokeLinecap="round">
            {highlightPaths.map((dStr, i) => (
              <path key={i} d={dStr} />
            ))}
          </g>

          {/* Top Tooth Width b Callout */}
          <line x1={cx - halfB} y1={cy - rD - 4} x2={cx - halfB} y2={18} stroke={centering === 'b' ? accentColor : dimColor} strokeWidth="1" strokeDasharray="2 2" />
          <line x1={cx + halfB} y1={cy - rD - 4} x2={cx + halfB} y2={18} stroke={centering === 'b' ? accentColor : dimColor} strokeWidth="1" strokeDasharray="2 2" />
          <line
            x1={cx - halfB - 14}
            y1={24}
            x2={cx - halfB}
            y2={24}
            stroke={centering === 'b' ? accentColor : dimColor}
            strokeWidth="1.2"
            markerEnd="url(#spArrow)"
          />
          <line
            x1={cx + halfB + 14}
            y1={24}
            x2={cx + halfB}
            y2={24}
            stroke={centering === 'b' ? accentColor : dimColor}
            strokeWidth="1.2"
            markerEnd="url(#spArrow)"
          />
          <text
            x={cx + halfB + 20}
            y={28}
            fill={centering === 'b' ? accentColor : (isDark ? '#e2e8f0' : '#0f172a')}
            fontSize="11"
            fontWeight="700"
            className="font-mono-tech"
          >
            b = {size.b} ({widthB.designation})
          </text>

          {/* Major Diameter ØD Callout (Right) */}
          <line
            x1={cx + rD * Math.cos(-0.42)}
            y1={cy + rD * Math.sin(-0.42)}
            x2={360}
            y2={98}
            stroke={centering === 'D' ? accentColor : dimColor}
            strokeWidth="1.1"
          />
          <rect
            x="352"
            y="84"
            width="98"
            height="34"
            rx="6"
            fill={isDark ? '#0f172a' : '#ffffff'}
            stroke={centering === 'D' ? accentColor : (isDark ? '#334155' : '#cbd5e1')}
            strokeWidth={centering === 'D' ? '1.5' : '1'}
          />
          <text x="401" y="98" textAnchor="middle" fill={centering === 'D' ? accentColor : (isDark ? '#e2e8f0' : '#0f172a')} fontSize="10.5" fontWeight="700" className="font-mono-tech">
            ØD = {size.D}
          </text>
          <text x="401" y="111" textAnchor="middle" fill={dimColor} fontSize="9.5" className="font-mono-tech">
            {majorD.designation}
          </text>

          {/* Minor Diameter Ød Callout (Left) */}
          <line
            x1={cx - rd * Math.cos(0.45)}
            y1={cy + rd * Math.sin(0.45)}
            x2={108}
            y2={224}
            stroke={centering === 'd' ? accentColor : dimColor}
            strokeWidth="1.1"
          />
          <rect
            x="10"
            y="210"
            width="98"
            height="34"
            rx="6"
            fill={isDark ? '#0f172a' : '#ffffff'}
            stroke={centering === 'd' ? accentColor : (isDark ? '#334155' : '#cbd5e1')}
            strokeWidth={centering === 'd' ? '1.5' : '1'}
          />
          <text x="59" y="224" textAnchor="middle" fill={centering === 'd' ? accentColor : (isDark ? '#e2e8f0' : '#0f172a')} fontSize="10.5" fontWeight="700" className="font-mono-tech">
            Ød = {size.d}
          </text>
          <text x="59" y="237" textAnchor="middle" fill={dimColor} fontSize="9.5" className="font-mono-tech">
            {minorD.designation}
          </text>

          {/* Bottom Legend Strip */}
          <g className="font-mono-tech" fontSize="10">
            <rect x="14" y="304" width="432" height="26" rx="6" fill={isDark ? '#111722' : '#ffffff'} stroke={isDark ? '#1e293b' : '#cbd5e1'} />
            <circle cx="28" cy="317" r="4" fill={accentColor} />
            <text x="38" y="320.5" fill={isDark ? '#e2e8f0' : '#0f172a'} fontWeight="600">
              {t.keysSplines.spline.svgCenteringLegend}: {t.keysSplines.spline.centeringNames[centering].label} · z = {size.z}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
};

// ============================================================================
// REUSABLE FIT BREAKDOWN CARD
// ============================================================================

const FitSummaryBox: React.FC<{
  title: string;
  holeLabel: string;
  shaftLabel: string;
  fit: FitCalculationResult;
  unit: DisplayUnit;
  t: Translations;
}> = ({ title, holeLabel, shaftLabel, fit, unit, t }) => {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] overflow-hidden shadow-sm">
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0d131c] flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
          {title}
        </span>
        <span className={`font-mono-tech text-[10.5px] font-bold px-2 py-0.5 rounded-full border ${fitBadgeStyle(fit.fitType)}`}>
          {t.fitTypes[fit.fitType].short}
        </span>
      </div>

      <div className="p-3.5 space-y-3">
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-lg border border-sky-200/80 dark:border-sky-900/50 bg-sky-50/40 dark:bg-sky-950/20 p-2.5">
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-[10.5px] font-semibold text-sky-700 dark:text-sky-300">{holeLabel}</span>
              <span className="font-mono-tech text-[11px] font-bold px-1.5 py-0.5 rounded bg-sky-600 text-white">
                {fit.hole.designation}
              </span>
            </div>
            <div className="font-mono-tech text-xs font-bold text-slate-900 dark:text-slate-100">
              ES: {fmtDev(fit.hole.upperUm, unit)}
            </div>
            <div className="font-mono-tech text-xs font-bold text-slate-900 dark:text-slate-100">
              EI: {fmtDev(fit.hole.lowerUm, unit)}
            </div>
            <div className="font-mono-tech text-[10.5px] text-slate-500 dark:text-slate-400 mt-1">
              {formatLimitMm(fit.hole.minMm)} – {formatLimitMm(fit.hole.maxMm)} mm
            </div>
          </div>

          <div className="rounded-lg border border-orange-200/80 dark:border-orange-900/50 bg-orange-50/40 dark:bg-orange-950/20 p-2.5">
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-[10.5px] font-semibold text-orange-700 dark:text-orange-300">{shaftLabel}</span>
              <span className="font-mono-tech text-[11px] font-bold px-1.5 py-0.5 rounded bg-orange-600 text-white">
                {fit.shaft.designation}
              </span>
            </div>
            <div className="font-mono-tech text-xs font-bold text-slate-900 dark:text-slate-100">
              es: {fmtDev(fit.shaft.upperUm, unit)}
            </div>
            <div className="font-mono-tech text-xs font-bold text-slate-900 dark:text-slate-100">
              ei: {fmtDev(fit.shaft.lowerUm, unit)}
            </div>
            <div className="font-mono-tech text-[10.5px] text-slate-500 dark:text-slate-400 mt-1">
              {formatLimitMm(fit.shaft.minMm)} – {formatLimitMm(fit.shaft.maxMm)} mm
            </div>
          </div>
        </div>

        {/* Clearance / Interference Summary Row */}
        <div className="grid grid-cols-2 gap-2.5">
          {fit.fitType === 'clearance' && (
            <>
              <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/8 px-3 py-2">
                <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">{t.results.maxClearance}</span>
                <span className="font-mono-tech text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  +{fmtTol(fit.clearanceMaxUm ?? 0, unit)}
                </span>
              </div>
              <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/8 px-3 py-2">
                <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">{t.results.minClearance}</span>
                <span className="font-mono-tech text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  {(fit.clearanceMinUm ?? 0) === 0 ? fmtTol(0, unit) : `+${fmtTol(fit.clearanceMinUm ?? 0, unit)}`}
                </span>
              </div>
            </>
          )}
          {fit.fitType === 'transition' && (
            <>
              <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/8 px-3 py-2">
                <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">{t.results.maxClearance}</span>
                <span className="font-mono-tech text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  +{fmtTol(fit.clearanceMaxUm ?? 0, unit)}
                </span>
              </div>
              <div className="rounded-lg border border-rose-500/25 bg-rose-500/8 px-3 py-2">
                <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">{t.results.maxInterference}</span>
                <span className="font-mono-tech text-sm font-bold text-rose-600 dark:text-rose-400">
                  {fmtTol(fit.interferenceMaxUm ?? 0, unit)}
                </span>
              </div>
            </>
          )}
          {fit.fitType === 'interference' && (
            <>
              <div className="rounded-lg border border-rose-500/25 bg-rose-500/8 px-3 py-2">
                <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">{t.results.maxInterference}</span>
                <span className="font-mono-tech text-sm font-bold text-rose-600 dark:text-rose-400">
                  {fmtTol(fit.interferenceMaxUm ?? 0, unit)}
                </span>
              </div>
              <div className="rounded-lg border border-rose-500/25 bg-rose-500/8 px-3 py-2">
                <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">{t.results.minInterference}</span>
                <span className="font-mono-tech text-sm font-bold text-rose-600 dark:text-rose-400">
                  {fmtTol(fit.interferenceMinUm ?? 0, unit)}
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SPLINE DIMENSION ELEMENT CARD (D, d, or b)
// ============================================================================

const SplineElementCard: React.FC<{
  dim: SplineDimensionAnalysis;
  label: string;
  unit: DisplayUnit;
  t: Translations;
}> = ({ dim, label, unit, t }) => {
  const roleBadge =
    dim.role === 'centering'
      ? {
          text: t.keysSplines.spline.roleCentering,
          cls: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/35',
        }
      : dim.role === 'driving'
        ? {
            text: t.keysSplines.spline.roleDriving,
            cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35',
          }
        : {
            text: t.keysSplines.spline.roleNonCentering,
            cls: 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700',
          };

  return (
    <div
      className={`rounded-xl border bg-white dark:bg-[#111722] overflow-hidden shadow-sm ${
        dim.role === 'centering'
          ? 'border-sky-400/70 dark:border-sky-500/50'
          : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0d131c] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono-tech text-sm font-bold text-slate-900 dark:text-slate-100">
            {label} = {dim.nominalMm} mm
          </span>
          <span className="font-mono-tech text-xs font-bold px-2 py-0.5 rounded bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900">
            {dim.designation}
          </span>
        </div>
        <span className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full border ${roleBadge.cls}`}>
          {roleBadge.text}
        </span>
      </div>

      <div className="p-3.5">
        {dim.fit ? (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-lg border border-sky-200/70 dark:border-sky-900/50 bg-sky-50/40 dark:bg-sky-950/20 p-2.5">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10.5px] font-semibold text-sky-700 dark:text-sky-300">
                    {t.keysSplines.spline.hubTolLabel}
                  </span>
                  <span className="font-mono-tech text-[11px] font-bold text-sky-700 dark:text-sky-300">
                    {dim.fit.hole.designation}
                  </span>
                </div>
                <div className="font-mono-tech font-bold text-slate-900 dark:text-slate-100">
                  ES {fmtDev(dim.fit.hole.upperUm, unit)} / EI {fmtDev(dim.fit.hole.lowerUm, unit)}
                </div>
                <div className="font-mono-tech text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {formatLimitMm(dim.fit.hole.minMm)} – {formatLimitMm(dim.fit.hole.maxMm)} mm
                </div>
              </div>

              <div className="rounded-lg border border-orange-200/70 dark:border-orange-900/50 bg-orange-50/40 dark:bg-orange-950/20 p-2.5">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10.5px] font-semibold text-orange-700 dark:text-orange-300">
                    {t.keysSplines.spline.shaftTolLabel}
                  </span>
                  <span className="font-mono-tech text-[11px] font-bold text-orange-700 dark:text-orange-300">
                    {dim.fit.shaft.designation}
                  </span>
                </div>
                <div className="font-mono-tech font-bold text-slate-900 dark:text-slate-100">
                  es {fmtDev(dim.fit.shaft.upperUm, unit)} / ei {fmtDev(dim.fit.shaft.lowerUm, unit)}
                </div>
                <div className="font-mono-tech text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {formatLimitMm(dim.fit.shaft.minMm)} – {formatLimitMm(dim.fit.shaft.maxMm)} mm
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 dark:bg-[#0d131c] border border-slate-200/80 dark:border-slate-800 px-3 py-2 text-xs">
              <span className={`font-mono-tech text-[10.5px] font-bold px-2 py-0.5 rounded-full border ${fitBadgeStyle(dim.fit.fitType)}`}>
                {t.fitTypes[dim.fit.fitType].short}
              </span>
              <div className="font-mono-tech font-bold flex flex-wrap items-center gap-3">
                {dim.fit.fitType === 'clearance' && (
                  <>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Smax = +{fmtTol(dim.fit.clearanceMaxUm ?? 0, unit)}
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Smin = {(dim.fit.clearanceMinUm ?? 0) === 0 ? fmtTol(0, unit) : `+${fmtTol(dim.fit.clearanceMinUm ?? 0, unit)}`}
                    </span>
                  </>
                )}
                {dim.fit.fitType === 'transition' && (
                  <>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Smax = +{fmtTol(dim.fit.clearanceMaxUm ?? 0, unit)}
                    </span>
                    <span className="text-rose-600 dark:text-rose-400">
                      Nmax = {fmtTol(dim.fit.interferenceMaxUm ?? 0, unit)}
                    </span>
                  </>
                )}
                {dim.fit.fitType === 'interference' && (
                  <>
                    <span className="text-rose-600 dark:text-rose-400">
                      Nmax = {fmtTol(dim.fit.interferenceMaxUm ?? 0, unit)}
                    </span>
                    <span className="text-rose-600 dark:text-rose-400">
                      Nmin = {fmtTol(dim.fit.interferenceMinUm ?? 0, unit)}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            {dim.hubOnlyTolerance && (
              <div className="rounded-lg border border-sky-200/70 dark:border-sky-900/50 bg-sky-50/40 dark:bg-sky-950/20 p-2.5">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10.5px] font-semibold text-sky-700 dark:text-sky-300">
                    {t.keysSplines.spline.hubTolLabel}
                  </span>
                  <span className="font-mono-tech text-[11px] font-bold text-sky-700 dark:text-sky-300">
                    {dim.hubOnlyTolerance.designation}
                  </span>
                </div>
                <div className="font-mono-tech font-bold text-slate-900 dark:text-slate-100">
                  ES {fmtDev(dim.hubOnlyTolerance.upperUm, unit)} / EI {fmtDev(dim.hubOnlyTolerance.lowerUm, unit)}
                </div>
                <div className="font-mono-tech text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {formatLimitMm(dim.hubOnlyTolerance.minMm)} – {formatLimitMm(dim.hubOnlyTolerance.maxMm)} mm
                </div>
              </div>
            )}
            <div className="rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#0d131c] p-2.5 flex flex-col justify-center">
              <span className="text-[10.5px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                {t.keysSplines.spline.shaftTolLabel}
              </span>
              <div className="font-mono-tech font-bold text-slate-800 dark:text-slate-200">
                d₁ ≥ {dim.shaftMinReliefMm?.toFixed(1)} mm
              </div>
              <span className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                {t.keysSplines.spline.freeReliefNote}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// MAIN TAB COMPONENT
// ============================================================================

export const KeysSplinesTab: React.FC<KeysSplinesTabProps> = ({
  isDark,
  unit,
  onUnitChange,
  t,
}) => {
  const [subMode, setSubMode] = useState<SubMode>('key');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Sub-mode A: Parallel Key state
  const [shaftDiaInput, setShaftDiaInput] = useState<string>('50');
  const [keyFitMode, setKeyFitMode] = useState<ParallelKeyFitMode>('normal');

  // Sub-mode B: Straight-Sided Spline state
  const [series, setSeries] = useState<SplineSeries>('medium');
  const [selectedSizeId, setSelectedSizeId] = useState<string>('medium-8x36x42');
  const [centering, setCentering] = useState<SplineCentering>('d');
  const [assemblyClass, setAssemblyClass] = useState<SplineAssemblyClass>('sliding');
  const [diaFitOverride, setDiaFitOverride] = useState<string | undefined>(undefined);
  const [widthFitOverride, setWidthFitOverride] = useState<string | undefined>(undefined);

  const parsedDia = Number.parseFloat(shaftDiaInput);
  const keyCalc = useMemo(
    () => calculateParallelKey(parsedDia, keyFitMode),
    [parsedDia, keyFitMode],
  );

  const seriesSizes = SPLINE_SIZES[series];
  const activeSplineSize = useMemo(
    () => seriesSizes.find((s) => s.id === selectedSizeId) ?? seriesSizes[0],
    [seriesSizes, selectedSizeId],
  );

  const splineCalc = useMemo(
    () =>
      calculateStraightSpline(
        activeSplineSize,
        centering,
        assemblyClass,
        diaFitOverride,
        widthFitOverride,
      ),
    [activeSplineSize, centering, assemblyClass, diaFitOverride, widthFitOverride],
  );

  const handleSeriesChange = (nextSeries: SplineSeries) => {
    setSeries(nextSeries);
    const list = SPLINE_SIZES[nextSeries];
    // Pick a common mid-range size (~36 mm) by default for convenience
    const preferred = list.find((s) => s.d === 36) ?? list[Math.floor(list.length / 2)];
    setSelectedSizeId(preferred.id);
  };

  const handleCenteringChange = (nextCentering: SplineCentering) => {
    setCentering(nextCentering);
    setDiaFitOverride(undefined);
    setWidthFitOverride(undefined);
  };

  const handleAssemblyChange = (nextClass: SplineAssemblyClass) => {
    setAssemblyClass(nextClass);
    setDiaFitOverride(undefined);
    setWidthFitOverride(undefined);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1800);
  };

  return (
    <div className="space-y-5">
      {/* Header + Sub-Mode Switcher */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] p-4 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {t.keysSplines.title}
              </h2>
              <span className="font-mono-tech text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                {t.keysSplines.standardRef}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t.keysSplines.subtitle}
            </p>
          </div>

          {/* Unit toggle (µm / mm) synced with main app */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t.keysSplines.unitLabel}
            </span>
            <div className="inline-flex rounded-md border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#0b1018] p-0.5">
              {(['um', 'mm'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => onUnitChange(u)}
                  className={`font-mono-tech px-2.5 py-0.5 rounded text-[11px] font-bold transition-all cursor-pointer ${
                    unit === u
                      ? 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {u === 'um' ? 'µm' : 'mm'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sub-Mode Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            data-testid="submode-key"
            onClick={() => setSubMode('key')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
              subMode === 'key'
                ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                : 'bg-slate-50 dark:bg-[#0d131c] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-400'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5 shrink-0" />
            {t.keysSplines.subModeKey}
          </button>
          <button
            type="button"
            data-testid="submode-spline"
            onClick={() => setSubMode('spline')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
              subMode === 'spline'
                ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                : 'bg-slate-50 dark:bg-[#0d131c] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-400'
            }`}
          >
            <Cog className="w-3.5 h-3.5 shrink-0" />
            {t.keysSplines.subModeSpline}
          </button>
        </div>

        {/* ============================================================ */}
        {/* SUB-MODE A CONTROLS: PARALLEL KEY                             */}
        {/* ============================================================ */}
        {subMode === 'key' ? (
          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800/80 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            {/* Shaft diameter input */}
            <div className="md:col-span-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="key-shaft-diameter"
                  className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  {t.keysSplines.key.shaftDiameterLabel}
                </label>
                <span className="font-mono-tech text-[10px] text-slate-400">
                  {t.keysSplines.key.shaftDiameterHint}
                </span>
              </div>
              <div className="relative">
                <span className="font-mono-tech absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                  Ø
                </span>
                <input
                  id="key-shaft-diameter"
                  type="number"
                  min={6}
                  max={500}
                  step="any"
                  value={shaftDiaInput}
                  onChange={(e) => setShaftDiaInput(e.target.value)}
                  className={`font-mono-tech w-full rounded-lg border bg-slate-50 dark:bg-[#0b1018] pl-8 pr-11 py-2 text-base font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 ${
                    keyCalc
                      ? 'border-slate-300 dark:border-slate-700 focus:ring-sky-500/40 focus:border-sky-500'
                      : 'border-rose-500 focus:ring-rose-500/40'
                  }`}
                />
                <span className="font-mono-tech absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                  mm
                </span>
              </div>
              {/* Quick diameter chips */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {[20, 30, 40, 50, 65, 80, 100].map((dVal) => (
                  <button
                    key={dVal}
                    type="button"
                    onClick={() => setShaftDiaInput(String(dVal))}
                    className={`font-mono-tech px-2 py-0.5 rounded text-[11px] font-semibold border transition-colors cursor-pointer ${
                      parsedDia === dVal
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                    }`}
                  >
                    Ø{dVal}
                  </button>
                ))}
              </div>
              {!keyCalc && (
                <p className="text-xs text-rose-500 flex items-center gap-1 pt-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  {t.keysSplines.key.shaftDiameterError}
                </p>
              )}
            </div>

            {/* Fit mode selector (Free / Normal / Tight) */}
            <div className="md:col-span-8 space-y-1.5">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.keysSplines.key.fitModeLabel}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(['free', 'normal', 'tight'] as const).map((mode) => {
                  const active = keyFitMode === mode;
                  const meta = t.keysSplines.key.fitModes[mode];
                  return (
                    <button
                      key={mode}
                      type="button"
                      data-testid={`key-fit-${mode}`}
                      onClick={() => setKeyFitMode(mode)}
                      className={`text-left rounded-lg border p-2.5 transition-all cursor-pointer ${
                        active
                          ? 'border-sky-500 bg-sky-500/12 ring-1 ring-sky-500/40'
                          : 'border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#0d131c] hover:border-sky-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {meta.label}
                        </span>
                        <span className="font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {meta.short}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                        {meta.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* ============================================================ */
          /* SUB-MODE B CONTROLS: STRAIGHT-SIDED SPLINE                    */
          /* ============================================================ */
          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800/80 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
              {/* Series */}
              <div className="md:col-span-3 space-y-1.5">
                <label
                  htmlFor="spline-series"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  {t.keysSplines.spline.seriesLabel}
                </label>
                <select
                  id="spline-series"
                  value={series}
                  onChange={(e) => handleSeriesChange(e.target.value as SplineSeries)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                >
                  {(['light', 'medium', 'heavy'] as const).map((s) => (
                    <option key={s} value={s} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                      {t.keysSplines.spline.seriesNames[s]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Standard Size z × d × D */}
              <div className="md:col-span-3 space-y-1.5">
                <label
                  htmlFor="spline-size"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  {t.keysSplines.spline.sizeLabel}
                </label>
                <select
                  id="spline-size"
                  value={activeSplineSize.id}
                  onChange={(e) => setSelectedSizeId(e.target.value)}
                  className="font-mono-tech w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                >
                  {seriesSizes.map((row) => (
                    <option
                      key={row.id}
                      value={row.id}
                      className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                    >
                      {row.label} (b={row.b})
                    </option>
                  ))}
                </select>
              </div>

              {/* Centering Method (D / d / b) */}
              <div className="md:col-span-3 space-y-1.5">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.keysSplines.spline.centeringLabel}
                </span>
                <div className="grid grid-cols-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#0b1018] p-0.5">
                  {(['D', 'd', 'b'] as const).map((c) => {
                    const active = centering === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        data-testid={`spline-center-${c}`}
                        onClick={() => handleCenteringChange(c)}
                        className={`font-mono-tech py-1.5 px-2 rounded-md text-xs font-bold transition-all cursor-pointer ${
                          active
                            ? c === 'D'
                              ? 'bg-sky-600 text-white shadow-xs'
                              : c === 'd'
                                ? 'bg-amber-600 text-white shadow-xs'
                                : 'bg-emerald-600 text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Assembly Fit Class (Sliding / Fixed) */}
              <div className="md:col-span-3 space-y-1.5">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.keysSplines.spline.assemblyLabel}
                </span>
                <div className="grid grid-cols-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#0b1018] p-0.5">
                  {(['sliding', 'fixed'] as const).map((cls) => (
                    <button
                      key={cls}
                      type="button"
                      data-testid={`spline-class-${cls}`}
                      onClick={() => handleAssemblyChange(cls)}
                      className={`py-1.5 px-2 rounded-md text-[11px] font-bold transition-all cursor-pointer truncate ${
                        assemblyClass === cls
                          ? 'bg-sky-600 text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {cls === 'sliding'
                        ? t.keysSplines.spline.assemblyNames.sliding.split(' (')[0]
                        : t.keysSplines.spline.assemblyNames.fixed.split(' /')[0]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Optional Textbook Fit Variant Chips (Tables 4.9 – 4.13) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              {splineCalc.diameterFitOptions.length > 0 && (
                <div className="space-y-1.5">
                  <span className="block text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t.keysSplines.spline.diameterFitOverride} ({centering})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {splineCalc.diameterFitOptions.map((opt) => {
                      const active = splineCalc.selectedDiameterFitId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setDiaFitOverride(opt.id)}
                          className={`font-mono-tech inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border transition-all cursor-pointer ${
                            active
                              ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                              : 'bg-slate-50 dark:bg-[#0d131c] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-400'
                          }`}
                        >
                          {opt.label}
                          {opt.isPreferred && (
                            <span
                              className={`text-[9px] uppercase px-1 rounded ${
                                active ? 'bg-white/20 text-white' : 'bg-sky-500/15 text-sky-600 dark:text-sky-300'
                              }`}
                            >
                              ★
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className={splineCalc.diameterFitOptions.length === 0 ? 'md:col-span-2 space-y-1.5' : 'space-y-1.5'}>
                <span className="block text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.keysSplines.spline.widthFitOverride}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {splineCalc.widthFitOptions.map((opt) => {
                    const active = splineCalc.selectedWidthFitId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setWidthFitOverride(opt.id)}
                        className={`font-mono-tech inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border transition-all cursor-pointer ${
                          active
                            ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                            : 'bg-slate-50 dark:bg-[#0d131c] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-400'
                        }`}
                      >
                        {opt.label}
                        {opt.isPreferred && (
                          <span
                            className={`text-[9px] uppercase px-1 rounded ${
                              active ? 'bg-white/20 text-white' : 'bg-sky-500/15 text-sky-600 dark:text-sky-300'
                            }`}
                          >
                            ★
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ============================================================ */}
      {/* SUB-MODE A WORKSPACE: PARALLEL KEY RESULTS & SVG             */}
      {/* ============================================================ */}
      {subMode === 'key' && keyCalc && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Cross-Section Diagram + Geometry Table */}
          <div className="lg:col-span-6 space-y-5">
            <ParallelKeyDiagram calc={keyCalc} isDark={isDark} t={t} />

            {/* Nominal Geometry & Depth Limits Card */}
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] p-4 shadow-sm space-y-3.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                {t.keysSplines.key.depthLimitsTitle}
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d131c] p-2.5">
                  <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">
                    {t.keysSplines.key.diameterStepLabel}
                  </span>
                  <span className="font-mono-tech font-bold text-slate-900 dark:text-slate-100 mt-0.5 block">
                    {keyCalc.diameterRangeLabel}
                  </span>
                </div>
                <div className="rounded-lg border border-sky-200 dark:border-sky-900/50 bg-sky-50/40 dark:bg-sky-950/20 p-2.5">
                  <span className="block text-[10.5px] text-sky-700 dark:text-sky-300">
                    {t.keysSplines.key.crossSectionLabel}
                  </span>
                  <span className="font-mono-tech text-sm font-bold text-sky-700 dark:text-sky-300 mt-0.5 block">
                    {keyCalc.row.b} × {keyCalc.row.h} mm
                  </span>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d131c] p-2.5">
                  <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">
                    {t.keysSplines.key.lengthRangeLabel}
                  </span>
                  <span className="font-mono-tech font-bold text-slate-900 dark:text-slate-100 mt-0.5 block">
                    {keyCalc.row.lMin} – {keyCalc.row.lMax} mm
                  </span>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d131c] p-2.5">
                  <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">
                    {t.keysSplines.key.keyHeightLabel}
                  </span>
                  <span className="font-mono-tech font-bold text-slate-900 dark:text-slate-100 mt-0.5 block">
                    {keyCalc.row.h} {keyCalc.keyHeightTolerance.designation} ({fmtDev(keyCalc.keyHeightTolerance.lowerUm, unit)})
                  </span>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d131c] p-2.5">
                  <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">
                    {t.keysSplines.key.chamferLabel}
                  </span>
                  <span className="font-mono-tech font-bold text-slate-900 dark:text-slate-100 mt-0.5 block">
                    {keyCalc.row.sMin} – {keyCalc.row.sMax} mm
                  </span>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d131c] p-2.5">
                  <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">
                    {t.keysSplines.key.filletLabel}
                  </span>
                  <span className="font-mono-tech font-bold text-slate-900 dark:text-slate-100 mt-0.5 block">
                    {keyCalc.row.rMin} – {keyCalc.row.rMax} mm
                  </span>
                </div>
              </div>

              {/* Depth t1 & t2 Limits */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/8 p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-800 dark:text-amber-300">
                      {t.keysSplines.key.shaftDepthLabel}
                    </span>
                    <span className="font-mono-tech font-bold text-amber-700 dark:text-amber-300">
                      {keyCalc.t1.nominalMm.toFixed(1)} (+{keyCalc.t1.tolMm.toFixed(1)} / 0)
                    </span>
                  </div>
                  <div className="font-mono-tech text-[11px] text-slate-700 dark:text-slate-300">
                    min–max: {keyCalc.t1.minMm.toFixed(2)} – {keyCalc.t1.maxMm.toFixed(2)} mm
                  </div>
                  <div className="font-mono-tech text-[11px] text-slate-500 dark:text-slate-400">
                    {t.keysSplines.key.drawingDimLabel}: d−t₁ = {keyCalc.t1.drawingDimNominalMm.toFixed(1)} (0 / −{keyCalc.t1.tolMm.toFixed(1)}) → {keyCalc.t1.drawingDimMinMm.toFixed(2)}–{keyCalc.t1.drawingDimMaxMm.toFixed(2)} mm
                  </div>
                </div>

                <div className="rounded-lg border border-sky-500/30 bg-sky-500/8 p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sky-800 dark:text-sky-300">
                      {t.keysSplines.key.hubDepthLabel}
                    </span>
                    <span className="font-mono-tech font-bold text-sky-700 dark:text-sky-300">
                      {keyCalc.t2.nominalMm.toFixed(1)} (+{keyCalc.t2.tolMm.toFixed(1)} / 0)
                    </span>
                  </div>
                  <div className="font-mono-tech text-[11px] text-slate-700 dark:text-slate-300">
                    min–max: {keyCalc.t2.minMm.toFixed(2)} – {keyCalc.t2.maxMm.toFixed(2)} mm
                  </div>
                  <div className="font-mono-tech text-[11px] text-slate-500 dark:text-slate-400">
                    {t.keysSplines.key.drawingDimLabel}: d+t₂ = {keyCalc.t2.drawingDimNominalMm.toFixed(1)} (+{keyCalc.t2.tolMm.toFixed(1)} / 0) → {keyCalc.t2.drawingDimMinMm.toFixed(2)}–{keyCalc.t2.drawingDimMaxMm.toFixed(2)} mm
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Right: Shaft–Key Fit, Hub–Key Fit, CAD Callouts, Workshop Notes */}
          <div className="lg:col-span-6 space-y-5">
            <FitSummaryBox
              title={`${t.keysSplines.key.shaftKeyFitTitle} — ${keyCalc.row.b} ${keyCalc.shaftKeyFit.hole.designation}/h9`}
              holeLabel={t.keysSplines.key.shaftGrooveZone}
              shaftLabel={t.keysSplines.key.keyWidthZone}
              fit={keyCalc.shaftKeyFit}
              unit={unit}
              t={t}
            />

            <FitSummaryBox
              title={`${t.keysSplines.key.hubKeyFitTitle} — ${keyCalc.row.b} ${keyCalc.hubKeyFit.hole.designation}/h9`}
              holeLabel={t.keysSplines.key.hubGrooveZone}
              shaftLabel={t.keysSplines.key.keyWidthZone}
              fit={keyCalc.hubKeyFit}
              unit={unit}
              t={t}
            />

            {/* CAD Callouts Card */}
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] p-4 shadow-sm space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  {t.keysSplines.key.cadCalloutTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => handleCopy('key-all', keyCalc.combinedCallout)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors cursor-pointer"
                >
                  {copiedId === 'key-all' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId === 'key-all' ? t.keysSplines.copied : t.keysSplines.copyCallout}
                </button>
              </div>

              <div className="space-y-2 text-xs">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d131c] px-3 py-2">
                  <span className="block text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {t.keysSplines.key.keyPartLabel}
                  </span>
                  <code className="font-mono-tech font-bold text-slate-900 dark:text-slate-100 break-all">
                    {keyCalc.keyCallout}
                  </code>
                </div>
                <div className="rounded-lg border border-amber-500/25 bg-amber-500/8 px-3 py-2">
                  <span className="block text-[10px] font-semibold uppercase text-amber-700 dark:text-amber-300">
                    {t.keysSplines.key.shaftPartLabel}
                  </span>
                  <code className="font-mono-tech font-bold text-slate-900 dark:text-slate-100 break-all">
                    {keyCalc.shaftGrooveCallout}
                  </code>
                </div>
                <div className="rounded-lg border border-sky-500/25 bg-sky-500/8 px-3 py-2">
                  <span className="block text-[10px] font-semibold uppercase text-sky-700 dark:text-sky-300">
                    {t.keysSplines.key.hubPartLabel}
                  </span>
                  <code className="font-mono-tech font-bold text-slate-900 dark:text-slate-100 break-all">
                    {keyCalc.hubGrooveCallout}
                  </code>
                </div>
              </div>
            </section>

            {/* Workshop Notes Card */}
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] p-4 shadow-sm space-y-2.5">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-sky-500 shrink-0" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  {t.keysSplines.key.workshopTitle}
                </h3>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-[#0d131c] border border-slate-200/80 dark:border-slate-800 p-3 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                <p className="font-medium">{t.keysSplines.key.workshopNotes[keyFitMode].summary}</p>
                <p className="text-slate-600 dark:text-slate-400">{t.keysSplines.key.workshopNotes[keyFitMode].tip}</p>
                <p className="text-[11px] text-sky-700 dark:text-sky-300 pt-1.5 border-t border-slate-200/70 dark:border-slate-800">
                  {t.keysSplines.key.guideKeyNote}
                </p>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* SUB-MODE B WORKSPACE: STRAIGHT-SIDED SPLINE RESULTS & SVG    */}
      {/* ============================================================ */}
      {subMode === 'spline' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Procedural SVG Cross-Section + Nominal Geometry + Workshop Notes */}
          <div className="lg:col-span-6 space-y-5">
            <SplineCrossSectionDiagram calc={splineCalc} isDark={isDark} t={t} />

            {/* Nominal Geometry Table (Bảng 4.6) */}
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] p-4 shadow-sm space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                {t.keysSplines.spline.geometrySummary}
              </h3>
              <div className="grid grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d131c] p-2.5">
                  <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">
                    {t.keysSplines.spline.teethCount}
                  </span>
                  <span className="font-mono-tech text-sm font-bold text-slate-900 dark:text-slate-100">
                    {splineCalc.size.z}
                  </span>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d131c] p-2.5">
                  <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">
                    {t.keysSplines.spline.minorDia}
                  </span>
                  <span className="font-mono-tech text-sm font-bold text-slate-900 dark:text-slate-100">
                    Ø{splineCalc.size.d} mm
                  </span>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d131c] p-2.5">
                  <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">
                    {t.keysSplines.spline.majorDia}
                  </span>
                  <span className="font-mono-tech text-sm font-bold text-slate-900 dark:text-slate-100">
                    Ø{splineCalc.size.D} mm
                  </span>
                </div>
                <div className="rounded-lg border border-sky-200 dark:border-sky-900/50 bg-sky-50/40 dark:bg-sky-950/20 p-2.5">
                  <span className="block text-[10.5px] text-sky-700 dark:text-sky-300">
                    {t.keysSplines.spline.toothWidth}
                  </span>
                  <span className="font-mono-tech text-sm font-bold text-sky-700 dark:text-sky-300">
                    {splineCalc.size.b} mm
                  </span>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d131c] p-2.5">
                  <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">
                    {t.keysSplines.spline.rootRelief}
                  </span>
                  <span className="font-mono-tech text-sm font-bold text-slate-900 dark:text-slate-100">
                    {splineCalc.size.d1.toFixed(1)} mm
                  </span>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d131c] p-2.5">
                  <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">
                    {t.keysSplines.spline.chamferFillet}
                  </span>
                  <span className="font-mono-tech text-xs font-bold text-slate-900 dark:text-slate-100">
                    {splineCalc.size.f}(+{splineCalc.size.fTol}) / r≤{splineCalc.size.r}
                  </span>
                </div>
              </div>
            </section>

            {/* Centering & Heat-Treatment Workshop Notes */}
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] p-4 shadow-sm space-y-2.5">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-sky-500 shrink-0" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  {t.keysSplines.spline.workshopTitle}
                </h3>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-[#0d131c] border border-slate-200/80 dark:border-slate-800 p-3 space-y-2 text-xs leading-relaxed">
                <div className="font-bold text-sky-700 dark:text-sky-300">
                  {t.keysSplines.spline.centeringNotes[centering].heading}
                </div>
                <p className="text-slate-700 dark:text-slate-300">
                  {t.keysSplines.spline.centeringNotes[centering].whenToUse}
                </p>
                <p className="text-slate-600 dark:text-slate-400 pt-1.5 border-t border-slate-200/70 dark:border-slate-800">
                  {t.keysSplines.spline.centeringNotes[centering].heatTreatment}
                </p>
              </div>
            </section>
          </div>

          {/* Right: CAD Designation + 3 Tolerance Element Cards (D, d, b) */}
          <div className="lg:col-span-6 space-y-4">
            {/* CAD Drawing Designation Card */}
            <section className="rounded-xl border border-sky-300/70 dark:border-sky-800/70 bg-white dark:bg-[#111722] p-4 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  {t.keysSplines.spline.cadDesignationTitle}
                </h3>
                <button
                  type="button"
                  data-testid="copy-spline-callout"
                  onClick={() => handleCopy('spline-cad', splineCalc.cadDesignation)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white transition-colors shadow-xs cursor-pointer"
                >
                  {copiedId === 'spline-cad' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId === 'spline-cad' ? t.keysSplines.copied : t.keysSplines.copyCallout}
                </button>
              </div>

              <div className="rounded-lg border border-sky-500/35 bg-sky-500/8 px-3.5 py-2.5">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300 mb-0.5">
                  {t.keysSplines.spline.assemblyCalloutLabel}
                </span>
                <code
                  data-testid="spline-cad-designation"
                  className="font-mono-tech text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50 break-all"
                >
                  {splineCalc.cadDesignation}
                </code>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-md bg-slate-50 dark:bg-[#0d131c] border border-slate-200 dark:border-slate-800 px-2.5 py-1.5">
                  <span className="block text-[10px] text-slate-500 dark:text-slate-400">
                    {t.keysSplines.spline.hubCalloutLabel}
                  </span>
                  <code className="font-mono-tech font-semibold text-slate-800 dark:text-slate-200 break-all">
                    {splineCalc.hubDesignation}
                  </code>
                </div>
                <div className="rounded-md bg-slate-50 dark:bg-[#0d131c] border border-slate-200 dark:border-slate-800 px-2.5 py-1.5">
                  <span className="block text-[10px] text-slate-500 dark:text-slate-400">
                    {t.keysSplines.spline.shaftCalloutLabel}
                  </span>
                  <code className="font-mono-tech font-semibold text-slate-800 dark:text-slate-200 break-all">
                    {splineCalc.shaftDesignation}
                  </code>
                </div>
              </div>
            </section>

            {/* 3 Tolerance Cards: Major D, Minor d, Tooth Width b */}
            <SplineElementCard dim={splineCalc.majorD} label="D" unit={unit} t={t} />
            <SplineElementCard dim={splineCalc.minorD} label="d" unit={unit} t={t} />
            <SplineElementCard dim={splineCalc.widthB} label="b" unit={unit} t={t} />
          </div>
        </div>
      )}
    </div>
  );
};
