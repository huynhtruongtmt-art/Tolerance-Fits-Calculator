import React, { useMemo } from 'react';
import { Activity, Info } from 'lucide-react';
import type { TransitionProbabilityResult } from '../utils/iso286Engine';
import type { Translations } from '../i18n/translations';
import type { DisplayUnit } from './ToleranceZoneChart';

interface TransitionProbabilityCardProps {
  probability: TransitionProbabilityResult;
  fitDesignation: string;
  unit: DisplayUnit;
  isDark: boolean;
  t: Translations;
}

function formatSignedStat(valUm: number, unit: DisplayUnit): string {
  const absUm = Math.abs(valUm);
  if (absUm < 0.005) return unit === 'mm' ? '0.000 mm' : '0.0 µm';
  const sign = valUm > 0 ? '+' : '-';
  if (unit === 'mm') {
    return `${sign}${(absUm / 1000).toFixed(4)} mm`;
  }
  return `${sign}${absUm.toFixed(1)} µm`;
}

function formatUnsignedStat(valUm: number, unit: DisplayUnit): string {
  if (unit === 'mm') {
    return `${(valUm / 1000).toFixed(4)} mm`;
  }
  return `${valUm.toFixed(2)} µm`;
}

function formatAxisTick(valUm: number, unit: DisplayUnit): string {
  if (Math.abs(valUm) < 0.005) return '0';
  const sign = valUm > 0 ? '+' : '-';
  const abs = Math.abs(valUm);
  if (unit === 'mm') {
    const fixed4 = (abs / 1000).toFixed(4);
    return `${sign}${fixed4.endsWith('0') ? (abs / 1000).toFixed(3) : fixed4}`;
  }
  return `${sign}${abs.toFixed(1)}`;
}

export const TransitionProbabilityCard: React.FC<TransitionProbabilityCardProps> = ({
  probability,
  fitDesignation,
  unit,
  isDark,
  t,
}) => {
  const {
    meanClearanceUm: sm,
    sigmaFitUm: sigma,
    clearanceProbabilityPct: pClear,
    interferenceProbabilityPct: pInterf,
    probableMaxClearanceUm: sMaxP,
    probableMaxInterferenceUm: nMaxP,
  } = probability;

  const width = 660;
  const height = 240;
  const padLeft = 36;
  const padRight = 36;
  const padTop = 44;
  const padBottom = 42;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const baseY = padTop + plotH;

  const geometry = useMemo(() => {
    const xMin = sm - 3.5 * sigma;
    const xMax = sm + 3.5 * sigma;
    const span = xMax - xMin;

    const toX = (s: number) => padLeft + ((s - xMin) / span) * plotW;
    const pdfNorm = (s: number) => {
      const z = (s - sm) / sigma;
      return Math.exp(-0.5 * z * z);
    };
    const toY = (s: number) => baseY - pdfNorm(s) * (plotH - 6);

    const steps = 140;
    const sampleXs: number[] = [];
    for (let i = 0; i <= steps; i++) {
      sampleXs.push(xMin + (span * i) / steps);
    }

    // Full Gaussian curve path
    const curvePoints = sampleXs.map((s) => `${toX(s).toFixed(2)},${toY(s).toFixed(2)}`);
    const curvePath = `M ${curvePoints.join(' L ')}`;

    // Build area path for S < 0 (Interference, left of 0)
    let leftAreaPath = '';
    if (xMin < 0) {
      const rightBound = Math.min(0, xMax);
      const pts = sampleXs.filter((s) => s < rightBound);
      pts.push(rightBound);
      const firstX = toX(pts[0]).toFixed(2);
      const lastX = toX(pts[pts.length - 1]).toFixed(2);
      const topLine = pts.map((s) => `L ${toX(s).toFixed(2)},${toY(s).toFixed(2)}`).join(' ');
      leftAreaPath = `M ${firstX},${baseY} ${topLine} L ${lastX},${baseY} Z`;
    }

    // Build area path for S > 0 (Clearance, right of 0)
    let rightAreaPath = '';
    if (xMax > 0) {
      const leftBound = Math.max(0, xMin);
      const pts = [leftBound, ...sampleXs.filter((s) => s > leftBound)];
      const firstX = toX(pts[0]).toFixed(2);
      const lastX = toX(pts[pts.length - 1]).toFixed(2);
      const topLine = pts.map((s) => `L ${toX(s).toFixed(2)},${toY(s).toFixed(2)}`).join(' ');
      rightAreaPath = `M ${firstX},${baseY} ${topLine} L ${lastX},${baseY} Z`;
    }

    const zeroInDomain = 0 >= xMin && 0 <= xMax;
    const xZero = toX(0);
    const xMean = toX(sm);
    const yMeanTop = toY(sm);

    // Sigma ticks: -3σ, -2σ, -1σ, 0(Sm), +1σ, +2σ, +3σ
    const sigmaTicks = [-3, -2, -1, 0, 1, 2, 3].map((k) => {
      const val = sm + k * sigma;
      return {
        k,
        val,
        x: toX(val),
        label: k === 0 ? 'Sm' : `${k > 0 ? '+' : ''}${k}σ`,
      };
    });

    return {
      xMin,
      xMax,
      curvePath,
      leftAreaPath,
      rightAreaPath,
      zeroInDomain,
      xZero,
      xMean,
      yMeanTop,
      sigmaTicks,
    };
  }, [sm, sigma, plotW, plotH, baseY]);

  const colors = isDark
    ? {
        bg: '#0d131c',
        grid: '#1e293b',
        axis: '#334155',
        axisText: '#94a3b8',
        curveStroke: '#e2e8f0',
        zeroLine: '#f8fafc',
        zeroBadgeBg: '#1e293b',
        zeroBadgeText: '#f8fafc',
        meanLine: '#38bdf8',
        meanBadgeBg: '#0c2740',
        meanBadgeText: '#7dd3fc',
        interfFillTop: 'rgba(249, 115, 22, 0.42)',
        interfFillBottom: 'rgba(244, 63, 94, 0.08)',
        interfText: '#fb923c',
        clearFillTop: 'rgba(16, 185, 129, 0.42)',
        clearFillBottom: 'rgba(14, 165, 233, 0.08)',
        clearText: '#34d399',
      }
    : {
        bg: '#f8fafc',
        grid: '#e2e8f0',
        axis: '#cbd5e1',
        axisText: '#475569',
        curveStroke: '#0f172a',
        zeroLine: '#0f172a',
        zeroBadgeBg: '#0f172a',
        zeroBadgeText: '#ffffff',
        meanLine: '#0284c7',
        meanBadgeBg: '#e0f2fe',
        meanBadgeText: '#0369a1',
        interfFillTop: 'rgba(234, 88, 12, 0.34)',
        interfFillBottom: 'rgba(225, 29, 72, 0.07)',
        interfText: '#c2410c',
        clearFillTop: 'rgba(5, 150, 105, 0.34)',
        clearFillBottom: 'rgba(2, 132, 199, 0.07)',
        clearText: '#047857',
      };

  const unitSuffix = unit === 'mm' ? 'mm' : 'µm';

  // Smart horizontal alignment for Sm badge if close to xZero
  const meanZeroDist = geometry.zeroInDomain ? Math.abs(geometry.xMean - geometry.xZero) : 999;
  const meanBadgeShiftX =
    meanZeroDist < 54 ? (geometry.xMean >= geometry.xZero ? 38 : -38) : 0;

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] overflow-hidden shadow-sm">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0d131c]">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <Activity className="w-4 h-4 text-amber-500" />
            <h2 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {t.probability.title}
            </h2>
            <span className="font-mono-tech text-[10.5px] font-semibold px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
              {t.probability.badge6Sigma}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t.probability.subtitle}
          </p>
        </div>

        <span className="font-mono-tech text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
          {fitDesignation}
        </span>
      </div>

      <div className="p-4 space-y-4">
        {/* Prominent Dual Probability Badges + Progress Bar */}
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-3">
            {/* Interference Probability (Left, matches S < 0 on chart) */}
            <div className="rounded-lg border border-orange-500/30 bg-orange-500/8 dark:bg-orange-500/10 px-3.5 py-2.5">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-orange-700 dark:text-orange-300">
                <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" />
                {t.probability.interferenceProb}
              </span>
              <span className="font-mono-tech text-2xl sm:text-[26px] font-bold text-orange-600 dark:text-orange-400 mt-0.5 block">
                {pInterf.toFixed(1)}%
              </span>
            </div>

            {/* Clearance Probability (Right, matches S > 0 on chart) */}
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/8 dark:bg-emerald-500/10 px-3.5 py-2.5 text-right">
              <span className="inline-flex items-center justify-end gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                {t.probability.clearanceProb}
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              </span>
              <span className="font-mono-tech text-2xl sm:text-[26px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                {pClear.toFixed(1)}%
              </span>
            </div>
          </div>

          {/* Segmented Split Progress Bar (Interference Left | Clearance Right) */}
          <div
            className="h-2.5 w-full rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-800 border border-slate-300/60 dark:border-slate-700/80"
            role="meter"
            aria-label={`${t.probability.interferenceProb} ${pInterf.toFixed(1)}%, ${t.probability.clearanceProb} ${pClear.toFixed(1)}%`}
            aria-valuenow={Math.round(pClear)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full bg-gradient-to-r from-rose-500 to-orange-500 transition-all duration-300"
              style={{ width: `${pInterf}%` }}
            />
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-sky-500 transition-all duration-300"
              style={{ width: `${pClear}%` }}
            />
          </div>
        </div>

        {/* Pure-SVG Normal Distribution Bell Curve */}
        <div className="rounded-lg border border-slate-200/90 dark:border-slate-800 overflow-hidden">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label={`${t.probability.title} ${fitDesignation}`}
          >
            <defs>
              <linearGradient id="interfBellGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colors.interfFillTop} />
                <stop offset="100%" stopColor={colors.interfFillBottom} />
              </linearGradient>
              <linearGradient id="clearBellGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colors.clearFillTop} />
                <stop offset="100%" stopColor={colors.clearFillBottom} />
              </linearGradient>
            </defs>

            {/* Chart Background */}
            <rect x={0} y={0} width={width} height={height} fill={colors.bg} />

            {/* Subtle Vertical Sigma Gridlines */}
            {geometry.sigmaTicks.map((tick) => (
              <line
                key={tick.k}
                x1={tick.x}
                y1={padTop - 4}
                x2={tick.x}
                y2={baseY}
                stroke={colors.grid}
                strokeWidth={1}
                opacity={tick.k === 0 ? 0.35 : 0.65}
              />
            ))}

            {/* Region Corner Labels */}
            <text
              x={padLeft + 4}
              y={20}
              textAnchor="start"
              fontSize={9.5}
              fontWeight={700}
              fill={colors.interfText}
              className="font-mono-tech"
            >
              ← {t.probability.interferenceRegion}
            </text>
            <text
              x={width - padRight - 4}
              y={20}
              textAnchor="end"
              fontSize={9.5}
              fontWeight={700}
              fill={colors.clearText}
              className="font-mono-tech"
            >
              {t.probability.clearanceRegion} →
            </text>

            {/* Shaded Interference Region (S < 0) */}
            {geometry.leftAreaPath && (
              <path d={geometry.leftAreaPath} fill="url(#interfBellGrad)" />
            )}

            {/* Shaded Clearance Region (S > 0) */}
            {geometry.rightAreaPath && (
              <path d={geometry.rightAreaPath} fill="url(#clearBellGrad)" />
            )}

            {/* Gaussian Bell Curve Outline */}
            <path
              d={geometry.curvePath}
              fill="none"
              stroke={colors.curveStroke}
              strokeWidth={2}
              strokeLinecap="round"
            />

            {/* Baseline Axis */}
            <line
              x1={padLeft - 6}
              y1={baseY}
              x2={width - padRight + 6}
              y2={baseY}
              stroke={colors.axis}
              strokeWidth={1.5}
            />

            {/* Mean Sm Marker Line + Peak Dot */}
            <line
              x1={geometry.xMean}
              y1={geometry.yMeanTop}
              x2={geometry.xMean}
              y2={baseY}
              stroke={colors.meanLine}
              strokeWidth={1.5}
              strokeDasharray="2 3"
            />
            <circle
              cx={geometry.xMean}
              cy={geometry.yMeanTop}
              r={3.5}
              fill={colors.meanLine}
            />
            <g transform={`translate(${geometry.xMean + meanBadgeShiftX}, ${padTop - 13})`}>
              <rect
                x={-48}
                y={-10}
                width={96}
                height={18}
                rx={4}
                fill={colors.meanBadgeBg}
                stroke={colors.meanLine}
                strokeWidth={1}
              />
              <text
                x={0}
                y={2.5}
                textAnchor="middle"
                fontSize={9.5}
                fontWeight={700}
                fill={colors.meanBadgeText}
                className="font-mono-tech"
              >
                {t.probability.meanMarker} {formatSignedStat(sm, unit)}
              </text>
            </g>

            {/* Vertical Dashed Boundary Line at 0 µm */}
            {geometry.zeroInDomain && (
              <g>
                <line
                  x1={geometry.xZero}
                  y1={padTop - 8}
                  x2={geometry.xZero}
                  y2={baseY + 4}
                  stroke={colors.zeroLine}
                  strokeWidth={1.75}
                  strokeDasharray="5 4"
                />
                <g transform={`translate(${geometry.xZero}, ${baseY - 12})`}>
                  <rect
                    x={-24}
                    y={-10}
                    width={48}
                    height={17}
                    rx={3}
                    fill={colors.zeroBadgeBg}
                  />
                  <text
                    x={0}
                    y={2}
                    textAnchor="middle"
                    fontSize={9.5}
                    fontWeight={700}
                    fill={colors.zeroBadgeText}
                    className="font-mono-tech"
                  >
                    0 {unitSuffix}
                  </text>
                </g>
              </g>
            )}

            {/* X-Axis Sigma Ticks & Dimensional Values */}
            {geometry.sigmaTicks.map((tick) => (
              <g key={tick.k} transform={`translate(${tick.x}, ${baseY})`}>
                <line x1={0} y1={0} x2={0} y2={4} stroke={colors.axis} strokeWidth={1.2} />
                <text
                  x={0}
                  y={16}
                  textAnchor="middle"
                  fontSize={9.5}
                  fontWeight={tick.k === 0 || Math.abs(tick.k) === 3 ? 700 : 500}
                  fill={colors.axisText}
                  className="font-mono-tech"
                >
                  {formatAxisTick(tick.val, unit)}
                </text>
                <text
                  x={0}
                  y={28}
                  textAnchor="middle"
                  fontSize={8.5}
                  fill={colors.axisText}
                  opacity={0.75}
                  className="font-mono-tech"
                >
                  {tick.label}
                </text>
              </g>
            ))}

            {/* Axis Unit Tag */}
            <text
              x={width - padRight + 2}
              y={baseY + 16}
              textAnchor="start"
              fontSize={9}
              fontWeight={600}
              fill={colors.axisText}
              className="font-mono-tech"
            >
              [{unitSuffix}]
            </text>
          </svg>
        </div>

        {/* Compact Technical Statistical Telemetry */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d131c] px-3 py-2">
            <span className="block text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
              {t.probability.meanClearance}
            </span>
            <span className="font-mono-tech text-xs sm:text-sm font-bold text-sky-700 dark:text-sky-300 mt-0.5 block">
              {formatSignedStat(sm, unit)}
            </span>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d131c] px-3 py-2">
            <span className="block text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
              {t.probability.combinedSigma}
            </span>
            <span className="font-mono-tech text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5 block">
              {formatUnsignedStat(sigma, unit)}
            </span>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d131c] px-3 py-2">
            <span className="block text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
              {t.probability.probableMaxClearance}
            </span>
            <span className="font-mono-tech text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
              {formatSignedStat(sMaxP, unit)}
            </span>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d131c] px-3 py-2">
            <span className="block text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
              {t.probability.probableMaxInterference}
            </span>
            <span className="font-mono-tech text-xs sm:text-sm font-bold text-orange-600 dark:text-orange-400 mt-0.5 block">
              {formatUnsignedStat(nMaxP, unit)}
            </span>
          </div>
        </div>

        {/* 6σ Assumption Footnote */}
        <div className="flex items-start gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800/80 text-[11px] text-slate-500 dark:text-slate-400">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-sky-500" />
          <span>{t.probability.assumptionFootnote}</span>
        </div>
      </div>
    </section>
  );
};
