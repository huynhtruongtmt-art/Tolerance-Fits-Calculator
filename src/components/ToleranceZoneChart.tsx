import React, { useMemo } from 'react';
import {
  formatDeviationMm,
  formatDeviationUm,
  type FitCalculationResult,
  type MeasuredEvaluation,
} from '../utils/iso286Engine';
import type { Translations } from '../i18n/translations';

export type DisplayUnit = 'um' | 'mm';

interface ToleranceZoneChartProps {
  result: FitCalculationResult;
  unit: DisplayUnit;
  isDark: boolean;
  t: Translations;
  measuredHole?: MeasuredEvaluation | null;
  measuredShaft?: MeasuredEvaluation | null;
}

function formatVal(valUm: number, unit: DisplayUnit): string {
  if (unit === 'mm') return formatDeviationMm(valUm);
  return formatDeviationUm(valUm);
}

function formatMag(valUm: number, unit: DisplayUnit): string {
  if (unit === 'mm') {
    const mm = Math.abs(valUm) / 1000;
    const fixed4 = mm.toFixed(4);
    return `${fixed4.endsWith('0') ? mm.toFixed(3) : fixed4} mm`;
  }
  const abs = Math.abs(valUm);
  const str = Number.isInteger(abs) ? abs.toString() : abs.toFixed(1);
  return `${str} µm`;
}

function niceStep(range: number, targetTicks: number): number {
  if (range <= 0) return 10;
  const rough = range / targetTicks;
  const pow10 = Math.pow(10, Math.floor(Math.log10(rough)));
  const norm = rough / pow10;
  let step: number;
  if (norm <= 1) step = 1;
  else if (norm <= 2) step = 2;
  else if (norm <= 2.5) step = 2.5;
  else if (norm <= 5) step = 5;
  else step = 10;
  return step * pow10;
}

interface DimensionArrowSpec {
  id: string;
  x: number;
  y1: number;
  y2: number;
  fromX1: number;
  fromX2: number;
  label: string;
  valueText: string;
  color: string;
  bgColor: string;
  isZero?: boolean;
}

const DimensionExtensionLines: React.FC<{ spec: DimensionArrowSpec }> = ({ spec }) => (
  <g>
    <line
      x1={spec.fromX1}
      y1={spec.y1}
      x2={spec.x + 6}
      y2={spec.y1}
      stroke={spec.color}
      strokeWidth={1}
      strokeDasharray="3 3"
      opacity={0.55}
    />
    <line
      x1={spec.fromX2}
      y1={spec.y2}
      x2={spec.x + 6}
      y2={spec.y2}
      stroke={spec.color}
      strokeWidth={1}
      strokeDasharray="3 3"
      opacity={0.55}
    />
  </g>
);

const DimensionArrowBody: React.FC<{ spec: DimensionArrowSpec }> = ({ spec }) => {
  const { x, y1, y2, label, valueText, color, bgColor, isZero = false } = spec;
  const top = Math.min(y1, y2);
  const bottom = Math.max(y1, y2);
  const span = bottom - top;
  const midY = (top + bottom) / 2;
  const arrowSize = Math.min(5, span / 2.5);

  return (
    <g>
      {isZero || span < 2 ? (
        <>
          <circle cx={x} cy={midY} r={3.5} fill={color} />
          <line x1={x - 6} y1={midY} x2={x + 6} y2={midY} stroke={color} strokeWidth={1.5} />
        </>
      ) : (
        <>
          <line x1={x} y1={top + 1} x2={x} y2={bottom - 1} stroke={color} strokeWidth={1.75} />
          {/* Top arrowhead */}
          <polygon
            points={`${x},${top} ${x - 3.5},${top + arrowSize + 1} ${x + 3.5},${top + arrowSize + 1}`}
            fill={color}
          />
          {/* Bottom arrowhead */}
          <polygon
            points={`${x},${bottom} ${x - 3.5},${bottom - arrowSize - 1} ${x + 3.5},${bottom - arrowSize - 1}`}
            fill={color}
          />
        </>
      )}

      {/* Label pill positioned neatly to avoid collision */}
      <g transform={`translate(${x}, ${midY})`}>
        <rect
          x={-36}
          y={-15}
          width={72}
          height={30}
          rx={4}
          fill={bgColor}
          stroke={color}
          strokeWidth={1}
        />
        <text
          x={0}
          y={-3}
          textAnchor="middle"
          fontSize={9.5}
          fontWeight={700}
          fill={color}
          className="font-mono-tech"
        >
          {label}
        </text>
        <text
          x={0}
          y={10}
          textAnchor="middle"
          fontSize={9.5}
          fontWeight={600}
          fill={color}
          className="font-mono-tech"
        >
          {valueText}
        </text>
      </g>
    </g>
  );
};

interface EdgeLabelProps {
  tickX1: number;
  tickX2: number;
  edgeY: number;
  labelX: number;
  labelY: number;
  anchor: 'start' | 'end';
  text: string;
  strokeColor: string;
  textColor: string;
  bgColor: string;
}

const EdgeLabelCallout: React.FC<EdgeLabelProps> = ({
  tickX1,
  tickX2,
  edgeY,
  labelX,
  labelY,
  anchor,
  text,
  strokeColor,
  textColor,
  bgColor,
}) => {
  // Tight opaque pill behind monospace text so grid/zero/dashed lines break cleanly around every glyph
  const pillW = Math.max(36, text.length * 6.3 + 8);
  const pillH = 14;
  const pillX = anchor === 'end' ? labelX - pillW + 4 : labelX - 4;
  const pillY = labelY - 10;

  return (
    <g>
      <line x1={tickX1} y1={edgeY} x2={tickX2} y2={edgeY} stroke={strokeColor} strokeWidth={1.25} />
      <rect x={pillX} y={pillY} width={pillW} height={pillH} rx={3} fill={bgColor} />
      <text
        x={labelX}
        y={labelY}
        textAnchor={anchor}
        fontSize={10}
        fontWeight={600}
        fill={textColor}
        stroke={bgColor}
        strokeWidth={6}
        paintOrder="stroke"
        strokeLinejoin="round"
        className="font-mono-tech"
      >
        {text}
      </text>
    </g>
  );
};

export const ToleranceZoneChart: React.FC<ToleranceZoneChartProps> = ({
  result,
  unit,
  isDark,
  t,
  measuredHole,
  measuredShaft,
}) => {
  const width = 660;
  const height = 370;
  const padTop = 44;
  const padBottom = 38;
  const plotLeft = 82;
  const plotRight = 640;
  const plotHeight = height - padTop - padBottom;

  const { hole, shaft, fitType } = result;

  const scale = useMemo(() => {
    const rawValues = [0, hole.upperUm, hole.lowerUm, shaft.upperUm, shaft.lowerUm];
    const dataMin = Math.min(...rawValues);
    const dataMax = Math.max(...rawValues);
    const rawSpan = Math.max(dataMax - dataMin, 10);
    const padding = rawSpan * 0.22;

    const minVal = dataMin - padding;
    const maxVal = dataMax + padding;
    const step = niceStep(maxVal - minVal, 6);

    const domainMin = Math.floor(minVal / step) * step;
    const domainMax = Math.ceil(maxVal / step) * step;

    const ticks: number[] = [];
    for (let v = domainMin; v <= domainMax + step * 0.01; v += step) {
      const clean = Math.round(v * 100) / 100;
      if (ticks.length < 14) ticks.push(clean);
    }
    if (!ticks.includes(0)) {
      ticks.push(0);
      ticks.sort((a, b) => a - b);
    }

    const toY = (valUm: number) => {
      const ratio = (domainMax - valUm) / (domainMax - domainMin);
      return padTop + ratio * plotHeight;
    };

    return { domainMin, domainMax, ticks, toY };
  }, [hole.upperUm, hole.lowerUm, shaft.upperUm, shaft.lowerUm, plotHeight]);

  const yZero = scale.toY(0);
  const yES = scale.toY(hole.upperUm);
  const yEI = scale.toY(hole.lowerUm);
  const yEs = scale.toY(shaft.upperUm);
  const yEi = scale.toY(shaft.lowerUm);

  // Horizontal layout
  const holeX = 160;
  const barW = 84;
  const shaftX = 310;

  // Theme colors
  const colors = isDark
    ? {
        bg: '#0d131c',
        grid: '#1e293b',
        axisText: '#94a3b8',
        zeroLine: '#e2e8f0',
        zeroBadgeBg: '#1e293b',
        zeroBadgeText: '#f8fafc',
        holeFill: 'rgba(14, 165, 233, 0.22)',
        holeLabelBg: '#0e354d',
        holeStroke: '#38bdf8',
        holeText: '#7dd3fc',
        shaftFill: 'rgba(249, 115, 22, 0.22)',
        shaftLabelBg: '#41281b',
        shaftStroke: '#fb923c',
        shaftText: '#fdba74',
        clearance: '#34d399',
        interference: '#fb7185',
        pillBg: '#0f172a',
        divider: '#334155',
      }
    : {
        bg: '#f8fafc',
        grid: '#e2e8f0',
        axisText: '#475569',
        zeroLine: '#0f172a',
        zeroBadgeBg: '#0f172a',
        zeroBadgeText: '#ffffff',
        holeFill: 'rgba(2, 132, 199, 0.16)',
        holeLabelBg: '#d1e7f4',
        holeStroke: '#0284c7',
        holeText: '#0369a1',
        shaftFill: 'rgba(234, 88, 12, 0.16)',
        shaftLabelBg: '#f6e0d6',
        shaftStroke: '#ea580c',
        shaftText: '#c2410c',
        clearance: '#059669',
        interference: '#e11d48',
        pillBg: '#ffffff',
        divider: '#cbd5e1',
      };

  // Prevent ES/EI text overlap on thin bars
  const holeBarH = Math.max(2, yEI - yES);
  const holeLabelTight = holeBarH < 20;
  const holeEsLabelY = holeLabelTight ? yES - 5 : yES + 3;
  const holeEiLabelY = holeLabelTight ? yEI + 11 : yEI + 3;

  const shaftBarH = Math.max(2, yEi - yEs);
  const shaftLabelTight = shaftBarH < 20;
  const shaftEsLabelY = shaftLabelTight ? yEs - 5 : yEs + 3;
  const shaftEiLabelY = shaftLabelTight ? yEi + 11 : yEi + 3;

  const unitSuffix = unit === 'mm' ? 'mm' : 'µm';

  const arrowSpecs: DimensionArrowSpec[] =
    fitType === 'clearance'
      ? [
          {
            id: 'smax',
            x: 505,
            y1: yES,
            y2: yEi,
            fromX1: holeX + barW,
            fromX2: shaftX + barW,
            label: 'Smax',
            valueText: `+${formatMag(result.clearanceMaxUm ?? 0, unit)}`,
            color: colors.clearance,
            bgColor: colors.pillBg,
          },
          {
            id: 'smin',
            x: 590,
            y1: yEI,
            y2: yEs,
            fromX1: holeX + barW,
            fromX2: shaftX + barW,
            label: 'Smin',
            valueText:
              (result.clearanceMinUm ?? 0) === 0
                ? `0 ${unitSuffix}`
                : `+${formatMag(result.clearanceMinUm ?? 0, unit)}`,
            color: colors.clearance,
            bgColor: colors.pillBg,
            isZero: (result.clearanceMinUm ?? 0) === 0,
          },
        ]
      : fitType === 'interference'
        ? [
            {
              id: 'nmax',
              x: 505,
              y1: yEs,
              y2: yEI,
              fromX1: shaftX + barW,
              fromX2: holeX + barW,
              label: 'Nmax',
              valueText: formatMag(result.interferenceMaxUm ?? 0, unit),
              color: colors.interference,
              bgColor: colors.pillBg,
            },
            {
              id: 'nmin',
              x: 590,
              y1: yEi,
              y2: yES,
              fromX1: shaftX + barW,
              fromX2: holeX + barW,
              label: 'Nmin',
              valueText: formatMag(result.interferenceMinUm ?? 0, unit),
              color: colors.interference,
              bgColor: colors.pillBg,
              isZero: (result.interferenceMinUm ?? 0) === 0,
            },
          ]
        : [
            {
              id: 'smax',
              x: 505,
              y1: yES,
              y2: yEi,
              fromX1: holeX + barW,
              fromX2: shaftX + barW,
              label: 'Smax',
              valueText: `+${formatMag(result.clearanceMaxUm ?? 0, unit)}`,
              color: colors.clearance,
              bgColor: colors.pillBg,
            },
            {
              id: 'nmax',
              x: 590,
              y1: yEs,
              y2: yEI,
              fromX1: shaftX + barW,
              fromX2: holeX + barW,
              label: 'Nmax',
              valueText: formatMag(result.interferenceMaxUm ?? 0, unit),
              color: colors.interference,
              bgColor: colors.pillBg,
            },
          ];

  const renderMeasuredMarker = (
    evaluation: MeasuredEvaluation,
    barX: number,
    labelPrefix: string,
  ) => {
    const isPass = evaluation.status === 'pass';
    const markerColor = isPass ? colors.clearance : colors.interference;
    const devUm = evaluation.deviationFromNominalUm;

    const isAbove = devUm > scale.domainMax;
    const isBelow = devUm < scale.domainMin;
    const isOffScale = isAbove || isBelow;

    const clampedY = isAbove
      ? padTop + 6
      : isBelow
        ? height - padBottom - 6
        : scale.toY(devUm);

    const centerX = barX + barW / 2;
    const valLabel = formatVal(devUm, unit);
    const pillText = isAbove
      ? `▲ ${labelPrefix} ${valLabel}`
      : isBelow
        ? `▼ ${labelPrefix} ${valLabel}`
        : `${labelPrefix} ${valLabel}`;

    const pillW = Math.max(74, pillText.length * 6.2 + 12);
    const pillY = isAbove ? clampedY + 13 : isBelow ? clampedY - 13 : clampedY - 14;

    return (
      <g>
        {/* Horizontal inspection line across the tolerance bar */}
        <line
          x1={barX - 6}
          y1={clampedY}
          x2={barX + barW + 6}
          y2={clampedY}
          stroke={markerColor}
          strokeWidth={2}
          strokeDasharray={isOffScale ? '4 2' : undefined}
        />

        {/* Target dot (in-scale) or off-scale directional arrow */}
        {isOffScale ? (
          <polygon
            points={
              isAbove
                ? `${centerX},${clampedY - 8} ${centerX - 5.5},${clampedY + 1} ${centerX + 5.5},${clampedY + 1}`
                : `${centerX},${clampedY + 8} ${centerX - 5.5},${clampedY - 1} ${centerX + 5.5},${clampedY - 1}`
            }
            fill={markerColor}
          />
        ) : (
          <>
            <circle
              cx={centerX}
              cy={clampedY}
              r={5.5}
              fill={colors.pillBg}
              stroke={markerColor}
              strokeWidth={2.2}
            />
            <circle cx={centerX} cy={clampedY} r={2.2} fill={markerColor} />
          </>
        )}

        {/* Crisp pill readout */}
        <g transform={`translate(${centerX}, ${pillY})`}>
          <rect
            x={-pillW / 2}
            y={-9}
            width={pillW}
            height={17}
            rx={3.5}
            fill={colors.pillBg}
            stroke={markerColor}
            strokeWidth={1.2}
          />
          <text
            x={0}
            y={2.5}
            textAnchor="middle"
            fontSize={9}
            fontWeight={700}
            fill={markerColor}
            className="font-mono-tech"
          >
            {pillText}
          </text>
        </g>
      </g>
    );
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] overflow-hidden shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0d131c]">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {t.chart.title}
            </h2>
            <span className="font-mono-tech text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              {result.fitDesignation}
            </span>
            {hole.deltaAppliedUm !== 0 && (
              <span className="font-mono-tech text-[10px] font-semibold px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30">
                {t.chart.deltaRuleBadge} (+{hole.deltaAppliedUm} µm)
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.chart.subtitle}</p>
        </div>

        <div className="flex items-center gap-3 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-300">
            <span className="w-2.5 h-2.5 rounded-xs bg-sky-500/40 border border-sky-500" />
            {t.chart.holeZone} ({hole.designation})
          </span>
          <span className="inline-flex items-center gap-1.5 text-orange-700 dark:text-orange-300">
            <span className="w-2.5 h-2.5 rounded-xs bg-orange-500/40 border border-orange-500" />
            {t.chart.shaftZone} ({shaft.designation})
          </span>
        </div>
      </div>

      <div className="p-2 sm:p-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`${t.chart.title} ${result.fitDesignation}`}
        >
          <defs>
            <pattern id="holeHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke={colors.holeStroke} strokeWidth="1.2" opacity="0.28" />
            </pattern>
            <pattern id="shaftHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke={colors.shaftStroke} strokeWidth="1.2" opacity="0.28" />
            </pattern>
          </defs>

          {/* Chart canvas */}
          <rect x={0} y={0} width={width} height={height} rx={6} fill={colors.bg} />

          {/* Column headers */}
          <text
            x={holeX + barW / 2}
            y={22}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            fill={colors.holeText}
            className="font-mono-tech"
          >
            {hole.designation} (TD={formatMag(hole.itUm, unit)})
          </text>
          <text
            x={shaftX + barW / 2}
            y={22}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            fill={colors.shaftText}
            className="font-mono-tech"
          >
            {shaft.designation} (Td={formatMag(shaft.itUm, unit)})
          </text>
          <text
            x={530}
            y={22}
            textAnchor="middle"
            fontSize={10.5}
            fontWeight={700}
            fill={colors.axisText}
            className="font-mono-tech"
          >
            {t.fitTypes[fitType].short}
          </text>

          {/* Y-axis unit header */}
          <text
            x={plotLeft - 10}
            y={22}
            textAnchor="end"
            fontSize={10}
            fontWeight={600}
            fill={colors.axisText}
            className="font-mono-tech"
          >
            [{unitSuffix}]
          </text>

          {/* Horizontal Gridlines & Y-axis ticks */}
          {scale.ticks.map((tick) => {
            const y = scale.toY(tick);
            const isZero = tick === 0;
            return (
              <g key={tick}>
                <line
                  x1={plotLeft}
                  y1={y}
                  x2={plotRight}
                  y2={y}
                  stroke={isZero ? colors.zeroLine : colors.grid}
                  strokeWidth={isZero ? 1.75 : 1}
                  strokeDasharray={isZero ? '6 4' : undefined}
                  opacity={isZero ? 0.9 : 0.75}
                />
                {!isZero && (
                  <text
                    x={plotLeft - 10}
                    y={y + 3.5}
                    textAnchor="end"
                    fontSize={10}
                    fill={colors.axisText}
                    className="font-mono-tech"
                  >
                    {formatVal(tick, unit)}
                  </text>
                )}
              </g>
            );
          })}

          {/* Vertical axis spine */}
          <line
            x1={plotLeft}
            y1={padTop - 6}
            x2={plotLeft}
            y2={height - padBottom + 6}
            stroke={colors.divider}
            strokeWidth={1.25}
          />

          {/* Zero Line Emphasis Badge */}
          <g transform={`translate(6, ${yZero - 10})`}>
            <rect width={plotLeft - 12} height={20} rx={3} fill={colors.zeroBadgeBg} />
            <text
              x={(plotLeft - 12) / 2}
              y={13.5}
              textAnchor="middle"
              fontSize={9.5}
              fontWeight={700}
              fill={colors.zeroBadgeText}
              className="font-mono-tech"
            >
              0 ({t.chart.nominal.split(' ')[0]})
            </text>
          </g>

          {/* Nominal diameter footer label under zero line */}
          <text
            x={plotLeft + 8}
            y={height - 12}
            fontSize={10}
            fill={colors.axisText}
            className="font-mono-tech"
          >
            {t.chart.zeroLine} = Ø{result.nominalMm} mm · {result.mainStep.label}
          </text>

          {/* LAYER 2 (BOTTOM): DASHED EXTENSION LINES FOR FIT ARROWS */}
          <g data-layer="extension-lines">
            {arrowSpecs.map((spec) => (
              <DimensionExtensionLines key={`ext-${spec.id}`} spec={spec} />
            ))}
          </g>

          {/* LAYER 3: TRANSLUCENT HOLE & SHAFT TOLERANCE BLOCKS */}
          <g data-layer="tolerance-zones">
            {/* HOLE TOLERANCE BLOCK (BLUE) */}
            <rect
              x={holeX}
              y={yES}
              width={barW}
              height={holeBarH}
              fill={colors.holeFill}
              stroke={colors.holeStroke}
              strokeWidth={2}
              rx={2}
            />
            <rect
              x={holeX}
              y={yES}
              width={barW}
              height={holeBarH}
              fill="url(#holeHatch)"
              rx={2}
            />

            {/* SHAFT TOLERANCE BLOCK (ORANGE) */}
            <rect
              x={shaftX}
              y={yEs}
              width={barW}
              height={shaftBarH}
              fill={colors.shaftFill}
              stroke={colors.shaftStroke}
              strokeWidth={2}
              rx={2}
            />
            <rect
              x={shaftX}
              y={yEs}
              width={barW}
              height={shaftBarH}
              fill="url(#shaftHatch)"
              rx={2}
            />
          </g>

          {/* LAYER 4: VERTICAL DIMENSION ARROWS & PILLS */}
          <g data-layer="dimension-arrows">
            {arrowSpecs.map((spec) => (
              <DimensionArrowBody key={`arr-${spec.id}`} spec={spec} />
            ))}
          </g>

          {/* LAYER 5: LIVE MEASURED PART MARKERS (Go / No-Go) */}
          <g data-layer="measured-markers">
            {measuredHole &&
              renderMeasuredMarker(measuredHole, holeX, t.chart.measuredHoleMarker)}
            {measuredShaft &&
              renderMeasuredMarker(measuredShaft, shaftX, t.chart.measuredShaftMarker)}
          </g>

          {/* LAYER 6 (TOP): CENTERED BLOCK LABELS & ES / EI / es / ei EDGE LABELS */}
          <g data-layer="edge-labels">
            {/* Centered Hole designation with tint-matched opaque halo so dashed lines break cleanly */}
            {holeBarH >= 24 &&
              (!measuredHole ||
                Math.abs(scale.toY(measuredHole.deviationFromNominalUm) - (yES + yEI) / 2) > 28) && (() => {
                const cx = holeX + barW / 2;
                const cy = (yES + yEI) / 2;
                const pillW = Math.min(barW - 8, Math.max(26, hole.designation.length * 7.6 + 12));
                return (
                  <g data-label="hole-center">
                    <rect
                      x={cx - pillW / 2}
                      y={cy - 9}
                      width={pillW}
                      height={18}
                      rx={4}
                      fill={colors.holeLabelBg}
                    />
                    <text
                      x={cx}
                      y={cy + 4}
                      textAnchor="middle"
                      fontSize={12}
                      fontWeight={700}
                      fill={colors.holeText}
                      stroke={colors.holeLabelBg}
                      strokeWidth={8}
                      paintOrder="stroke"
                      strokeLinejoin="round"
                      className="font-mono-tech"
                    >
                      {hole.designation}
                    </text>
                  </g>
                );
              })()}

            {/* Centered Shaft designation with tint-matched opaque halo so dashed lines break cleanly */}
            {shaftBarH >= 24 &&
              (!measuredShaft ||
                Math.abs(scale.toY(measuredShaft.deviationFromNominalUm) - (yEs + yEi) / 2) > 28) && (() => {
                const cx = shaftX + barW / 2;
                const cy = (yEs + yEi) / 2;
                const pillW = Math.min(barW - 8, Math.max(26, shaft.designation.length * 7.6 + 12));
                return (
                  <g data-label="shaft-center">
                    <rect
                      x={cx - pillW / 2}
                      y={cy - 9}
                      width={pillW}
                      height={18}
                      rx={4}
                      fill={colors.shaftLabelBg}
                    />
                    <text
                      x={cx}
                      y={cy + 4}
                      textAnchor="middle"
                      fontSize={12}
                      fontWeight={700}
                      fill={colors.shaftText}
                      stroke={colors.shaftLabelBg}
                      strokeWidth={8}
                      paintOrder="stroke"
                      strokeLinejoin="round"
                      className="font-mono-tech"
                    >
                      {shaft.designation}
                    </text>
                  </g>
                );
              })()}

            <EdgeLabelCallout
              tickX1={holeX - 8}
              tickX2={holeX}
              edgeY={yES}
              labelX={holeX - 11}
              labelY={holeEsLabelY}
              anchor="end"
              text={`ES ${formatVal(hole.upperUm, unit)}`}
              strokeColor={colors.holeStroke}
              textColor={colors.holeText}
              bgColor={colors.bg}
            />
            <EdgeLabelCallout
              tickX1={holeX - 8}
              tickX2={holeX}
              edgeY={yEI}
              labelX={holeX - 11}
              labelY={holeEiLabelY}
              anchor="end"
              text={`EI ${formatVal(hole.lowerUm, unit)}`}
              strokeColor={colors.holeStroke}
              textColor={colors.holeText}
              bgColor={colors.bg}
            />
            <EdgeLabelCallout
              tickX1={shaftX + barW}
              tickX2={shaftX + barW + 8}
              edgeY={yEs}
              labelX={shaftX + barW + 11}
              labelY={shaftEsLabelY}
              anchor="start"
              text={`es ${formatVal(shaft.upperUm, unit)}`}
              strokeColor={colors.shaftStroke}
              textColor={colors.shaftText}
              bgColor={colors.bg}
            />
            <EdgeLabelCallout
              tickX1={shaftX + barW}
              tickX2={shaftX + barW + 8}
              edgeY={yEi}
              labelX={shaftX + barW + 11}
              labelY={shaftEiLabelY}
              anchor="start"
              text={`ei ${formatVal(shaft.lowerUm, unit)}`}
              strokeColor={colors.shaftStroke}
              textColor={colors.shaftText}
              bgColor={colors.bg}
            />
          </g>
        </svg>
      </div>
    </div>
  );
};
