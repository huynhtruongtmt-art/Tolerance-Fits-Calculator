import React from 'react';
import { CheckCircle2, AlertCircle, XCircle, Gauge, RotateCcw } from 'lucide-react';
import {
  formatDeviationMm,
  formatDeviationUm,
  formatLimitMm,
  type ActualFitEvaluation,
  type FitCalculationResult,
  type MeasuredEvaluation,
} from '../utils/iso286Engine';
import type { Translations } from '../i18n/translations';

interface MeasurementCheckerCardProps {
  result: FitCalculationResult;
  holeInput: string;
  shaftInput: string;
  onHoleInputChange: (value: string) => void;
  onShaftInputChange: (value: string) => void;
  onClear: () => void;
  holeEval: MeasuredEvaluation | null;
  shaftEval: MeasuredEvaluation | null;
  actualFit: ActualFitEvaluation | null;
  t: Translations;
}

function formatUmWithMm(umVal: number, signed = true): string {
  const umStr = signed
    ? `${formatDeviationUm(umVal)} µm`
    : `${Number.isInteger(Math.abs(umVal)) ? Math.abs(umVal) : Math.abs(umVal).toFixed(1)} µm`;
  const mmStr = signed
    ? `${formatDeviationMm(umVal)} mm`
    : `${(Math.abs(umVal) / 1000).toFixed(Math.abs(umVal) % 10 === 0 ? 3 : 4)} mm`;
  return `${umStr} (${mmStr})`;
}

interface StatusFeedbackProps {
  evaluation: MeasuredEvaluation;
  limitMaxLabel: string;
  limitMinLabel: string;
  t: Translations;
}

const StatusFeedback: React.FC<StatusFeedbackProps> = ({
  evaluation,
  limitMaxLabel,
  limitMinLabel,
  t,
}) => {
  if (evaluation.status === 'pass') {
    return (
      <div className="mt-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-2 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            {t.checker.passBadge}
          </span>
          <span className="font-mono-tech text-[10.5px] font-semibold text-emerald-700/90 dark:text-emerald-300/90">
            {t.checker.devFromNominal}: {formatDeviationUm(evaluation.deviationFromNominalUm)} µm
          </span>
        </div>
        <div className="font-mono-tech text-[10.5px] text-slate-600 dark:text-slate-300">
          {t.checker.withinTolerance}: {formatUmWithMm(evaluation.limitOffsetUm, false)}
        </div>
      </div>
    );
  }

  const isOver = evaluation.status === 'oversize';
  return (
    <div
      className={`mt-2 rounded-lg border px-2.5 py-2 space-y-1 ${
        isOver
          ? 'border-rose-500/40 bg-rose-500/10'
          : 'border-amber-500/40 bg-amber-500/10'
      }`}
    >
      <div className="flex items-center justify-between gap-1.5 flex-wrap">
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-bold ${
            isOver
              ? 'text-rose-700 dark:text-rose-300'
              : 'text-amber-700 dark:text-amber-300'
          }`}
        >
          {isOver ? (
            <XCircle className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          )}
          {isOver ? t.checker.oversizeBadge : t.checker.undersizeBadge}
        </span>
      </div>
      <div
        className={`font-mono-tech text-[11px] font-semibold ${
          isOver
            ? 'text-rose-700 dark:text-rose-300'
            : 'text-amber-700 dark:text-amber-300'
        }`}
      >
        {formatUmWithMm(evaluation.limitOffsetUm, true)}{' '}
        <span className="font-sans font-normal opacity-90">
          ({isOver ? `${t.checker.overMaxLabel} ${limitMaxLabel}` : `${t.checker.underMinLabel} ${limitMinLabel}`})
        </span>
      </div>
    </div>
  );
};

export const MeasurementCheckerCard: React.FC<MeasurementCheckerCardProps> = ({
  result,
  holeInput,
  shaftInput,
  onHoleInputChange,
  onShaftInputChange,
  onClear,
  holeEval,
  shaftEval,
  actualFit,
  t,
}) => {
  const hasAnyInput = holeInput.trim() !== '' || shaftInput.trim() !== '';

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] overflow-hidden shadow-sm">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0d131c] flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-sky-500 shrink-0" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
              {t.checker.title}
            </h3>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {t.checker.subtitle}
          </p>
        </div>

        {hasAnyInput && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            {t.checker.clear}
          </button>
        )}
      </div>

      <div className="p-4 space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Measured Hole Input */}
          <div>
            <label
              htmlFor="measured-hole-input"
              className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300 mb-1"
            >
              <span className="w-2 h-2 rounded-full bg-sky-500 shrink-0" />
              {t.checker.holeInputLabel}
            </label>
            <div className="relative">
              <input
                id="measured-hole-input"
                type="number"
                step="0.001"
                placeholder={`${formatLimitMm(result.hole.minMm)}–${formatLimitMm(result.hole.maxMm)}`}
                value={holeInput}
                onChange={(e) => onHoleInputChange(e.target.value)}
                className="font-mono-tech w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0b1018] px-3 py-2 pr-10 text-sm font-semibold text-slate-900 dark:text-slate-100 placeholder:text-slate-400/70 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500"
              />
              <span className="font-mono-tech absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-slate-400">
                mm
              </span>
            </div>
            <div className="mt-1 font-mono-tech text-[10px] text-slate-500 dark:text-slate-400">
              {t.checker.limitsLabel}: {formatLimitMm(result.hole.minMm)} .. {formatLimitMm(result.hole.maxMm)} mm
            </div>
            {holeEval && (
              <StatusFeedback
                evaluation={holeEval}
                limitMaxLabel="Dmax"
                limitMinLabel="Dmin"
                t={t}
              />
            )}
          </div>

          {/* Measured Shaft Input */}
          <div>
            <label
              htmlFor="measured-shaft-input"
              className="flex items-center gap-1.5 text-[11px] font-semibold text-orange-700 dark:text-orange-300 mb-1"
            >
              <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" />
              {t.checker.shaftInputLabel}
            </label>
            <div className="relative">
              <input
                id="measured-shaft-input"
                type="number"
                step="0.001"
                placeholder={`${formatLimitMm(result.shaft.minMm)}–${formatLimitMm(result.shaft.maxMm)}`}
                value={shaftInput}
                onChange={(e) => onShaftInputChange(e.target.value)}
                className="font-mono-tech w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0b1018] px-3 py-2 pr-10 text-sm font-semibold text-slate-900 dark:text-slate-100 placeholder:text-slate-400/70 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
              />
              <span className="font-mono-tech absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-slate-400">
                mm
              </span>
            </div>
            <div className="mt-1 font-mono-tech text-[10px] text-slate-500 dark:text-slate-400">
              {t.checker.limitsLabel}: {formatLimitMm(result.shaft.minMm)} .. {formatLimitMm(result.shaft.maxMm)} mm
            </div>
            {shaftEval && (
              <StatusFeedback
                evaluation={shaftEval}
                limitMaxLabel="dmax"
                limitMinLabel="dmin"
                t={t}
              />
            )}
          </div>
        </div>

        {/* Actual Assembled Fit Readout when BOTH inputs are entered */}
        {actualFit ? (
          <div
            className={`rounded-lg border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 ${
              actualFit.kind === 'clearance'
                ? 'border-emerald-500/35 bg-emerald-500/10'
                : actualFit.kind === 'interference'
                  ? 'border-rose-500/35 bg-rose-500/10'
                  : 'border-sky-500/35 bg-sky-500/10'
            }`}
          >
            <div>
              <span className="block text-[10.5px] font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                {t.checker.actualFitTitle}
              </span>
              <span
                className={`text-xs font-bold ${
                  actualFit.kind === 'clearance'
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : actualFit.kind === 'interference'
                      ? 'text-rose-700 dark:text-rose-300'
                      : 'text-sky-700 dark:text-sky-300'
                }`}
              >
                {actualFit.kind === 'clearance'
                  ? t.checker.actualClearance
                  : actualFit.kind === 'interference'
                    ? t.checker.actualInterference
                    : t.checker.actualZeroFit}
              </span>
            </div>

            <div className="text-right">
              <span
                className={`font-mono-tech text-base sm:text-lg font-bold block ${
                  actualFit.kind === 'clearance'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : actualFit.kind === 'interference'
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-sky-600 dark:text-sky-400'
                }`}
              >
                {actualFit.kind === 'clearance'
                  ? `+${formatUmWithMm(actualFit.actualClearanceUm, false)}`
                  : actualFit.kind === 'interference'
                    ? formatUmWithMm(actualFit.actualClearanceUm, false)
                    : '0 µm (0.000 mm)'}
              </span>
            </div>
          </div>
        ) : (
          !holeEval &&
          !shaftEval && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-[#0d131c] border border-slate-200/70 dark:border-slate-800 rounded-lg px-3 py-2">
              {t.checker.enterPrompt}
            </p>
          )
        )}
      </div>
    </section>
  );
};
