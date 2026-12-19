import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  Layers,
  Sparkles,
} from 'lucide-react';
import {
  calculateGaugeBlockStack,
  formatGaugeMm,
  GAUGE_BLOCK_SETS,
  type GaugeBlock,
  type GaugeBlockSeriesKey,
  type GaugeBlockSetId,
} from '../utils/gaugeBlockEngine';
import { formatLimitMm, type FitCalculationResult } from '../utils/iso286Engine';
import type { Translations } from '../i18n/translations';

interface GaugeBlockTabProps {
  activeFit: FitCalculationResult;
  isDark: boolean;
  t: Translations;
}

const SERIES_COLORS: Record<
  GaugeBlockSeriesKey,
  { accent: string; badge: string }
> = {
  half_micron: {
    accent: '#a855f7',
    badge: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30',
  },
  thousandth: {
    accent: '#0ea5e9',
    badge: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  },
  hundredth: {
    accent: '#14b8a6',
    badge: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30',
  },
  half_mm: {
    accent: '#f59e0b',
    badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  },
  tens_mm: {
    accent: '#3b82f6',
    badge: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
  },
};

const EXAMPLE_VALUES = ['47.3855', '38.675', '125.5'];

interface VisualBlockStackProps {
  blocks: GaugeBlock[];
  totalLabel: string;
  isDark: boolean;
  t: Translations;
}

const VisualBlockStackSvg: React.FC<VisualBlockStackProps> = ({
  blocks,
  totalLabel,
  isDark,
  t,
}) => {
  const width = 680;
  const height = 215;
  const padX = 44;
  const innerW = width - padX * 2;
  const blockTop = 64;
  const blockH = 92;

  const layout = useMemo(() => {
    if (blocks.length === 0) return [];
    // Soft power-law proportional widths so thin 1.0005 mm blocks remain legible beside 100 mm blocks
    const minW = Math.min(62, Math.floor(innerW / blocks.length) - 2);
    const weights = blocks.map((b) => Math.pow(Math.max(b.mm, 0.5), 0.42));
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    const remainingW = Math.max(0, innerW - minW * blocks.length);

    let cursorX = padX;
    return blocks.map((block, idx) => {
      const w = minW + (remainingW * weights[idx]) / totalWeight;
      const item = { block, x: cursorX, w, index: idx + 1 };
      cursorX += w;
      return item;
    });
  }, [blocks, innerW]);

  const colors = isDark
    ? {
        bg: '#0d131c',
        steelTop: '#334155',
        steelMid: '#1e293b',
        steelBot: '#0f172a',
        steelStroke: '#64748b',
        seam: '#94a3b8',
        textMain: '#f8fafc',
        textSub: '#94a3b8',
        dimLine: '#38bdf8',
        pillBg: '#0f172a',
        anvil: '#475569',
      }
    : {
        bg: '#f8fafc',
        steelTop: '#e2e8f0',
        steelMid: '#cbd5e1',
        steelBot: '#94a3b8',
        steelStroke: '#475569',
        seam: '#334155',
        textMain: '#0f172a',
        textSub: '#475569',
        dimLine: '#0284c7',
        pillBg: '#ffffff',
        anvil: '#64748b',
      };

  const stackStartX = padX;
  const stackEndX = padX + innerW;
  const dimY = 32;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto block select-none"
      role="img"
      aria-label={`${t.gaugeBlocks.visualStackTitle}: ${totalLabel} mm`}
    >
      <defs>
        <linearGradient id="steelBlockGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={colors.steelTop} />
          <stop offset="48%" stopColor={colors.steelMid} />
          <stop offset="100%" stopColor={colors.steelBot} />
        </linearGradient>
      </defs>

      {/* Canvas */}
      <rect x={0} y={0} width={width} height={height} rx={6} fill={colors.bg} />

      {/* Left & Right Reference Datum Anvil Lines */}
      <line
        x1={stackStartX}
        y1={dimY - 8}
        x2={stackStartX}
        y2={blockTop + blockH + 14}
        stroke={colors.anvil}
        strokeWidth={1.25}
        strokeDasharray="4 3"
      />
      <line
        x1={stackEndX}
        y1={dimY - 8}
        x2={stackEndX}
        y2={blockTop + blockH + 14}
        stroke={colors.anvil}
        strokeWidth={1.25}
        strokeDasharray="4 3"
      />

      {/* Overall Stack Dimension Arrow */}
      <line
        x1={stackStartX + 2}
        y1={dimY}
        x2={stackEndX - 2}
        y2={dimY}
        stroke={colors.dimLine}
        strokeWidth={1.75}
      />
      <polygon
        points={`${stackStartX},${dimY} ${stackStartX + 7},${dimY - 3.5} ${stackStartX + 7},${dimY + 3.5}`}
        fill={colors.dimLine}
      />
      <polygon
        points={`${stackEndX},${dimY} ${stackEndX - 7},${dimY - 3.5} ${stackEndX - 7},${dimY + 3.5}`}
        fill={colors.dimLine}
      />
      <g transform={`translate(${width / 2}, ${dimY})`}>
        <rect
          x={-110}
          y={-12}
          width={220}
          height={24}
          rx={5}
          fill={colors.pillBg}
          stroke={colors.dimLine}
          strokeWidth={1.2}
        />
        <text
          x={0}
          y={4}
          textAnchor="middle"
          fontSize={11}
          fontWeight={700}
          fill={colors.dimLine}
          className="font-mono-tech"
        >
          {t.gaugeBlocks.totalLength}: {totalLabel} mm ({blocks.length} {t.gaugeBlocks.piecesUnit})
        </text>
      </g>

      {/* Wrung Gauge Blocks */}
      {layout.map(({ block, x, w, index }) => {
        const seriesAccent = SERIES_COLORS[block.series].accent;
        const cx = x + w / 2;
        const compactText = w < 66 || block.label.length >= 6;
        return (
          <g key={`${block.units}-${index}`}>
            {/* Metallic Block Body */}
            <rect
              x={x + 0.5}
              y={blockTop}
              width={Math.max(4, w - 1)}
              height={blockH}
              rx={2}
              fill="url(#steelBlockGrad)"
              stroke={colors.steelStroke}
              strokeWidth={1.4}
            />
            {/* Top Color-Coded Series Stripe */}
            <rect
              x={x + 1.5}
              y={blockTop + 1}
              width={Math.max(2, w - 3)}
              height={5}
              rx={1}
              fill={seriesAccent}
            />
            {/* Brushed Sheen Line */}
            <line
              x1={x + 4}
              y1={blockTop + 12}
              x2={x + w - 4}
              y2={blockTop + 12}
              stroke="#ffffff"
              strokeWidth={1}
              opacity={isDark ? 0.14 : 0.45}
            />
            {/* Nominal Value Stamped on Block Face */}
            <text
              x={cx}
              y={blockTop + blockH / 2 + 2}
              textAnchor="middle"
              fontSize={compactText ? 10 : 12.5}
              fontWeight={700}
              fill={colors.textMain}
              className="font-mono-tech"
            >
              {block.label}
            </text>
            <text
              x={cx}
              y={blockTop + blockH / 2 + 16}
              textAnchor="middle"
              fontSize={8.5}
              fontWeight={600}
              fill={colors.textSub}
              className="font-mono-tech"
            >
              mm
            </text>
            {/* Bottom Step Order Pill */}
            <text
              x={cx}
              y={blockTop + blockH + 18}
              textAnchor="middle"
              fontSize={9.5}
              fontWeight={700}
              fill={seriesAccent}
              className="font-mono-tech"
            >
              #{index}
            </text>
          </g>
        );
      })}

      {/* Bottom Sum Formula */}
      <text
        x={width / 2}
        y={height - 10}
        textAnchor="middle"
        fontSize={10}
        fontWeight={600}
        fill={colors.textSub}
        className="font-mono-tech"
      >
        {blocks.map((b) => b.label).join(' + ')} = {totalLabel} mm
      </text>
    </svg>
  );
};

export const GaugeBlockTab: React.FC<GaugeBlockTabProps> = ({
  activeFit,
  isDark,
  t,
}) => {
  const [setId, setSetId] = useState<GaugeBlockSetId>('M88/1');
  const [targetInput, setTargetInput] = useState<string>('47.3855');
  const [showComposition, setShowComposition] = useState<boolean>(false);

  const parsedTarget = Number.parseFloat(targetInput);
  const result = useMemo(
    () => calculateGaugeBlockStack(parsedTarget, setId),
    [parsedTarget, setId],
  );

  const activeSet = GAUGE_BLOCK_SETS[setId];

  const fitQuickChips = [
    {
      id: 'Dmax',
      label: 'Dmax',
      value: formatLimitMm(activeFit.hole.maxMm),
      tone: 'hole' as const,
    },
    {
      id: 'Dmin',
      label: 'Dmin',
      value: formatLimitMm(activeFit.hole.minMm),
      tone: 'hole' as const,
    },
    {
      id: 'dmax',
      label: 'dmax',
      value: formatLimitMm(activeFit.shaft.maxMm),
      tone: 'shaft' as const,
    },
    {
      id: 'dmin',
      label: 'dmin',
      value: formatLimitMm(activeFit.shaft.minMm),
      tone: 'shaft' as const,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Top Controls & Set Selector Card */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-500 shrink-0" />
              <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {t.gaugeBlocks.title}
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.gaugeBlocks.subtitle}
            </p>
          </div>
          <span className="font-mono-tech text-[11px] font-semibold px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {t.gaugeBlocks.standardRef}
          </span>
        </div>

        {/* Input & Set Toggle Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          {/* Target Dimension Input */}
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="gauge-target-input"
                className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                {t.gaugeBlocks.targetDimension}
              </label>
              <span className="font-mono-tech text-[10px] text-slate-400">
                {t.gaugeBlocks.precisionHint}
              </span>
            </div>
            <div className="relative">
              <input
                id="gauge-target-input"
                type="number"
                step="0.0005"
                min={0.5}
                max={700}
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                className="font-mono-tech w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0b1018] px-3.5 py-2.5 pr-12 text-lg font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/45 focus:border-sky-500"
              />
              <span className="font-mono-tech absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                mm
              </span>
            </div>
            {/* Quick Example Chips */}
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              <span className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                {t.gaugeBlocks.examplesLabel}:
              </span>
              {EXAMPLE_VALUES.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setTargetInput(val)}
                  className={`font-mono-tech px-2 py-0.5 rounded text-[11px] font-semibold border transition-colors cursor-pointer ${
                    targetInput === val
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-slate-50 dark:bg-[#0d131c] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-sky-400'
                  }`}
                >
                  {val} mm
                </button>
              ))}
            </div>
          </div>

          {/* M88/1 vs M88/2 Set Toggle + Composition Drawer Button */}
          <div className="lg:col-span-7 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.gaugeBlocks.setSelectorLabel}
              </span>
              <button
                type="button"
                onClick={() => setShowComposition((s) => !s)}
                aria-expanded={showComposition}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                {showComposition ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" />
                    {t.gaugeBlocks.hideComposition}
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    {t.gaugeBlocks.toggleComposition}
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(['M88/1', 'M88/2'] as const).map((id) => {
                const isSelected = setId === id;
                const label = id === 'M88/1' ? t.gaugeBlocks.setM1Label : t.gaugeBlocks.setM2Label;
                const fineNote = id === 'M88/1' ? '1.001–1.49 mm' : '2.001–2.49 mm';
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSetId(id)}
                    className={`rounded-lg border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-sky-50 dark:bg-sky-600/15 border-sky-500 text-sky-950 dark:text-sky-100 ring-1 ring-sky-500/40'
                        : 'bg-white dark:bg-[#0d131c] border-slate-300 dark:border-slate-700/90 text-slate-800 dark:text-slate-200 hover:border-sky-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-bold">{label}</span>
                      <span className="font-mono-tech text-[10.5px] font-bold px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        88 {t.gaugeBlocks.piecesUnit}
                      </span>
                    </div>
                    <div className="font-mono-tech text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                      1.0005 · {fineNote} · 0.5–9.5 · 10–100
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Collapsible 88-Piece Set Composition Table */}
        {showComposition && (
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0c111a] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[10.5px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-2 px-3.5 font-semibold">{t.gaugeBlocks.colSeries}</th>
                    <th className="py-2 px-3.5 font-semibold">{t.gaugeBlocks.compositionRange}</th>
                    <th className="py-2 px-3.5 font-semibold">{t.gaugeBlocks.compositionStep}</th>
                    <th className="py-2 px-3.5 font-semibold text-right">{t.gaugeBlocks.compositionQty}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                  {activeSet.seriesInfo.map((row) => (
                    <tr key={row.series}>
                      <td className="py-2 px-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded border ${SERIES_COLORS[row.series].badge}`}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: SERIES_COLORS[row.series].accent }}
                          />
                          {t.gaugeBlocks.seriesNames[row.series]}
                        </span>
                      </td>
                      <td className="py-2 px-3.5 font-mono-tech font-semibold text-slate-800 dark:text-slate-200">
                        {row.rangeLabel}
                      </td>
                      <td className="py-2 px-3.5 font-mono-tech text-slate-600 dark:text-slate-400">
                        {row.stepLabel}
                      </td>
                      <td className="py-2 px-3.5 font-mono-tech font-bold text-right text-slate-900 dark:text-slate-100">
                        {row.count}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-100/80 dark:bg-slate-800/40 font-bold">
                    <td colSpan={3} className="py-2 px-3.5 text-slate-700 dark:text-slate-200">
                      {t.gaugeBlocks.compositionTotal} ({activeSet.id})
                    </td>
                    <td className="py-2 px-3.5 font-mono-tech text-right text-sky-600 dark:text-sky-400">
                      {activeSet.totalPieces} {t.gaugeBlocks.piecesUnit}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Quick-Fill Chips from Active ISO 286 Fit */}
        <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            <Sparkles className="w-3.5 h-3.5 text-sky-500" />
            {t.gaugeBlocks.quickFillFromFit} ({activeFit.fitDesignation}):
          </span>
          {fitQuickChips.map((chip) => {
            const isHole = chip.tone === 'hole';
            const isActive = targetInput === chip.value;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setTargetInput(chip.value)}
                className={`font-mono-tech inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border transition-all cursor-pointer ${
                  isActive
                    ? isHole
                      ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                      : 'bg-orange-600 text-white border-orange-600 shadow-xs'
                    : isHole
                      ? 'bg-sky-500/8 border-sky-500/35 text-sky-700 dark:text-sky-300 hover:bg-sky-500/15'
                      : 'bg-orange-500/8 border-orange-500/35 text-orange-700 dark:text-orange-300 hover:bg-orange-500/15'
                }`}
              >
                <span className="font-bold">{chip.label}</span>
                <span>{chip.value} mm</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Error State or Results Display */}
      {!result.ok ? (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                {result.errorCode ? t.gaugeBlocks.errors[result.errorCode] : ''}
              </p>
              <p className="text-xs text-amber-800/90 dark:text-amber-300/90">
                {t.gaugeBlocks.metrologyTip}
              </p>
            </div>
          </div>

          {result.suggestedSetId && (
            <button
              type="button"
              onClick={() => setSetId(result.suggestedSetId!)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white shadow-xs transition-colors cursor-pointer shrink-0"
            >
              {t.gaugeBlocks.switchSetSuggestion} {result.suggestedSetId}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Pure-SVG Visual Block Stack Card */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] overflow-hidden shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0d131c]">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                    {t.gaugeBlocks.visualStackTitle}
                  </h3>
                  <span className="font-mono-tech text-[11px] font-bold px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {result.setId}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t.gaugeBlocks.visualStackSubtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${
                    result.isOptimalCount
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35'
                      : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  {result.blockCount} {t.gaugeBlocks.piecesUnit} ·{' '}
                  {result.isOptimalCount ? t.gaugeBlocks.optimalBadge : t.gaugeBlocks.highCountBadge}
                </span>
              </div>
            </div>

            <div className="p-2.5 sm:p-4">
              <VisualBlockStackSvg
                blocks={result.blocks}
                totalLabel={formatGaugeMm(result.sumUnits)}
                isDark={isDark}
                t={t}
              />
            </div>
          </section>

          {/* Step-by-Step Subtraction Trace Table */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] overflow-hidden shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0d131c]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                {t.gaugeBlocks.traceTitle}
              </h3>
              <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {t.gaugeBlocks.exactSumVerified}: {formatGaugeMm(result.sumUnits)} mm
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0c111a] text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-4 font-semibold w-12">{t.gaugeBlocks.colStep}</th>
                    <th className="py-2.5 px-4 font-semibold">{t.gaugeBlocks.colRemaining}</th>
                    <th className="py-2.5 px-4 font-semibold">{t.gaugeBlocks.colSelectedBlock}</th>
                    <th className="py-2.5 px-4 font-semibold">{t.gaugeBlocks.colNewRemainder}</th>
                    <th className="py-2.5 px-4 font-semibold">{t.gaugeBlocks.colSeries}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80 text-xs">
                  {result.steps.map((step) => (
                    <tr
                      key={step.stepNumber}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30"
                    >
                      <td className="py-2.5 px-4 font-mono-tech font-bold text-slate-400">
                        #{step.stepNumber}
                      </td>
                      <td className="py-2.5 px-4 font-mono-tech font-semibold text-slate-700 dark:text-slate-300">
                        {formatGaugeMm(step.remainingBeforeUnits)} mm
                      </td>
                      <td className="py-2.5 px-4 font-mono-tech font-bold text-sky-700 dark:text-sky-300">
                        − {step.block.label} mm
                      </td>
                      <td className="py-2.5 px-4 font-mono-tech font-semibold text-slate-900 dark:text-slate-100">
                        = {formatGaugeMm(step.remainingAfterUnits)} mm
                      </td>
                      <td className="py-2.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded border whitespace-nowrap ${SERIES_COLORS[step.block.series].badge}`}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: SERIES_COLORS[step.block.series].accent }}
                          />
                          {t.gaugeBlocks.seriesNames[step.block.series]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0d131c] flex items-start gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <Info className="w-3.5 h-3.5 text-sky-500 shrink-0 mt-0.5" />
              <span>{t.gaugeBlocks.metrologyTip}</span>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
