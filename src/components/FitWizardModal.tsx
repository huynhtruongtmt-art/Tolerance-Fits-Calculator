import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Lock,
  RefreshCw,
  RotateCcw,
  Wrench,
  X,
} from 'lucide-react';
import {
  calculateFit,
  type FitType,
  type HoleLetter,
  type ITGrade,
  type ShaftLetter,
} from '../utils/iso286Engine';
import type { Translations } from '../i18n/translations';
import type { DisplayUnit } from './ToleranceZoneChart';

export interface WizardFitSelection {
  id: string;
  holeLetter: HoleLetter;
  holeGrade: ITGrade;
  shaftLetter: ShaftLetter;
  shaftGrade: ITGrade;
  category: FitType;
}

const MOTION_OPTIONS: WizardFitSelection[] = [
  { id: 'H11/c11', holeLetter: 'H', holeGrade: 11, shaftLetter: 'c', shaftGrade: 11, category: 'clearance' },
  { id: 'H9/d9', holeLetter: 'H', holeGrade: 9, shaftLetter: 'd', shaftGrade: 9, category: 'clearance' },
  { id: 'H8/f7', holeLetter: 'H', holeGrade: 8, shaftLetter: 'f', shaftGrade: 7, category: 'clearance' },
  { id: 'H7/g6', holeLetter: 'H', holeGrade: 7, shaftLetter: 'g', shaftGrade: 6, category: 'clearance' },
];

const STATIONARY_GROUPS: Array<{
  key: 'frequent' | 'occasional' | 'permanent';
  options: WizardFitSelection[];
}> = [
  {
    key: 'frequent',
    options: [
      { id: 'H7/h6', holeLetter: 'H', holeGrade: 7, shaftLetter: 'h', shaftGrade: 6, category: 'clearance' },
      { id: 'H7/js6', holeLetter: 'H', holeGrade: 7, shaftLetter: 'js', shaftGrade: 6, category: 'transition' },
    ],
  },
  {
    key: 'occasional',
    options: [
      { id: 'H7/k6', holeLetter: 'H', holeGrade: 7, shaftLetter: 'k', shaftGrade: 6, category: 'transition' },
      { id: 'H7/m6', holeLetter: 'H', holeGrade: 7, shaftLetter: 'm', shaftGrade: 6, category: 'transition' },
    ],
  },
  {
    key: 'permanent',
    options: [
      { id: 'H7/p6', holeLetter: 'H', holeGrade: 7, shaftLetter: 'p', shaftGrade: 6, category: 'interference' },
      { id: 'H7/s6', holeLetter: 'H', holeGrade: 7, shaftLetter: 's', shaftGrade: 6, category: 'interference' },
    ],
  },
];

interface FitWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (selection: WizardFitSelection) => void;
  nominalMm: number;
  unit: DisplayUnit;
  t: Translations;
}

function formatTolVal(valUm: number, unit: DisplayUnit): string {
  if (unit === 'mm') {
    const mm = valUm / 1000;
    const fixed4 = mm.toFixed(4);
    return `${fixed4.endsWith('0') ? mm.toFixed(3) : fixed4} mm`;
  }
  const str = Number.isInteger(valUm) ? valUm.toString() : valUm.toFixed(1);
  return `${str} µm`;
}

function getCategoryAccent(category: FitType) {
  if (category === 'clearance') {
    return {
      dot: 'bg-emerald-500',
      badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
      pill: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    };
  }
  if (category === 'transition') {
    return {
      dot: 'bg-amber-500',
      badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35',
      pill: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/30',
    };
  }
  return {
    dot: 'bg-rose-500',
    badge: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35',
    pill: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/30',
  };
}

export const FitWizardModal: React.FC<FitWizardModalProps> = ({
  isOpen,
  onClose,
  onApply,
  nominalMm,
  unit,
  t,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [branch, setBranch] = useState<'motion' | 'stationary' | null>(null);
  const [selectedFit, setSelectedFit] = useState<WizardFitSelection | null>(null);

  // Reset wizard whenever opened
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setBranch(null);
      setSelectedFit(null);
    }
  }, [isOpen]);

  // Escape key closes modal
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const previewResult = useMemo(() => {
    if (!selectedFit) return null;
    return calculateFit(
      nominalMm,
      selectedFit.holeLetter,
      selectedFit.holeGrade,
      selectedFit.shaftLetter,
      selectedFit.shaftGrade,
    );
  }, [nominalMm, selectedFit]);

  if (!isOpen) return null;

  const handleSelectBranch = (nextBranch: 'motion' | 'stationary') => {
    setBranch(nextBranch);
    setStep(2);
  };

  const handleSelectFit = (option: WizardFitSelection) => {
    setSelectedFit(option);
    setStep(3);
  };

  const handleBack = () => {
    if (step === 3) {
      setStep(2);
    } else if (step === 2) {
      setStep(1);
    }
  };

  const handleReset = () => {
    setStep(1);
    setBranch(null);
    setSelectedFit(null);
  };

  const handleApply = () => {
    if (!selectedFit) return;
    onApply(selectedFit);
    onClose();
  };

  const selectedCopy = selectedFit ? t.wizard.options[selectedFit.id] : null;
  const previewAccent = previewResult ? getCategoryAccent(previewResult.fitType) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fit-wizard-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-700/90 bg-white dark:bg-[#111722] shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#0d131c] flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-sky-600/15 border border-sky-500/35 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0 mt-0.5">
              <Compass className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="fit-wizard-title"
                className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100"
              >
                {t.wizard.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t.wizard.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.wizard.close}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3-Step Indicator Bar */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0f1520]">
          <ol className="grid grid-cols-3 gap-2">
            {([1, 2, 3] as const).map((idx) => {
              const isCurrent = step === idx;
              const isDone = step > idx;
              return (
                <li
                  key={idx}
                  className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    isCurrent
                      ? 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/35'
                      : isDone
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25'
                        : 'text-slate-400 dark:text-slate-500 border border-transparent'
                  }`}
                >
                  <span
                    className={`font-mono-tech w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                      isCurrent
                        ? 'bg-sky-600 text-white'
                        : isDone
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {idx}
                  </span>
                  <span className="truncate">{t.wizard.steps[idx - 1]}</span>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Scrollable Step Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
          {/* STEP 1 — RELATIVE MOTION */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                  {t.wizard.step1Question}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {t.wizard.step1Hint}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleSelectBranch('motion')}
                  className="group text-left rounded-xl border border-slate-200 dark:border-slate-700/90 bg-slate-50/70 dark:bg-[#0d131c] hover:border-emerald-500 dark:hover:border-emerald-400 hover:bg-emerald-500/5 p-4 transition-all cursor-pointer flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                        <RefreshCw className="w-4 h-4" />
                      </span>
                      <span className="font-mono-tech text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                        {t.wizard.motionYesBadge}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                      {t.wizard.motionYesTitle}
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {t.wizard.motionYesDesc}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold text-emerald-600 dark:text-emerald-400 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                    <span className="font-mono-tech text-[11px]">H11/c11 · H9/d9 · H8/f7 · H7/g6</span>
                    <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectBranch('stationary')}
                  className="group text-left rounded-xl border border-slate-200 dark:border-slate-700/90 bg-slate-50/70 dark:bg-[#0d131c] hover:border-sky-500 dark:hover:border-sky-400 hover:bg-sky-500/5 p-4 transition-all cursor-pointer flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-9 h-9 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-600 dark:text-sky-400">
                        <Lock className="w-4 h-4" />
                      </span>
                      <span className="font-mono-tech text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30">
                        {t.wizard.motionNoBadge}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors">
                      {t.wizard.motionNoTitle}
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {t.wizard.motionNoDesc}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold text-sky-600 dark:text-sky-400 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                    <span className="font-mono-tech text-[11px]">H7/h6 · js6 · k6 · m6 · p6 · s6</span>
                    <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2A — CLEARANCE / MOTION OPTIONS */}
          {step === 2 && branch === 'motion' && (
            <div className="space-y-3.5">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                  {t.wizard.step2MotionQuestion}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {t.wizard.step2MotionHint}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {MOTION_OPTIONS.map((opt) => {
                  const copy = t.wizard.options[opt.id];
                  const accent = getCategoryAccent(opt.category);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectFit(opt)}
                      className="group text-left rounded-xl border border-slate-200 dark:border-slate-700/90 bg-slate-50/70 dark:bg-[#0d131c] hover:border-emerald-500 dark:hover:border-emerald-400 p-3.5 transition-all cursor-pointer flex flex-col justify-between gap-2.5"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`font-mono-tech text-xs font-bold px-2 py-0.5 rounded border inline-flex items-center gap-1.5 ${accent.pill}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
                            {opt.id}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all" />
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {copy.name}
                        </div>
                        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {copy.shortDesc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2B — STATIONARY / ASSEMBLY & DISASSEMBLY FREQUENCY */}
          {step === 2 && branch === 'stationary' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                  {t.wizard.step2StationaryQuestion}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {t.wizard.step2StationaryHint}
                </p>
              </div>

              <div className="space-y-3">
                {STATIONARY_GROUPS.map((group) => {
                  const groupCopy = t.wizard.stationaryGroups[group.key];
                  return (
                    <div
                      key={group.key}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0c111a] p-3.5 space-y-2.5"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {groupCopy.title}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {groupCopy.desc}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {group.options.map((opt) => {
                          const copy = t.wizard.options[opt.id];
                          const accent = getCategoryAccent(opt.category);
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleSelectFit(opt)}
                              className="group text-left rounded-lg border border-slate-200 dark:border-slate-700/90 bg-white dark:bg-[#111722] hover:border-sky-500 dark:hover:border-sky-400 p-3 transition-all cursor-pointer space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className={`font-mono-tech text-xs font-bold px-2 py-0.5 rounded border inline-flex items-center gap-1.5 ${accent.pill}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
                                  {opt.id}
                                </span>
                                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-500 group-hover:translate-x-0.5 transition-all" />
                              </div>
                              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                {copy.name}
                              </div>
                              <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                                {copy.shortDesc}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3 — RESULT & ONE-CLICK APPLY */}
          {step === 3 && selectedFit && selectedCopy && previewResult && previewAccent && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                  {t.wizard.step3Title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t.wizard.step3Subtitle}
                </p>
              </div>

              {/* Hero Recommendation Banner */}
              <div className="rounded-xl border border-sky-500/35 bg-gradient-to-br from-sky-500/10 via-transparent to-transparent p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-mono-tech text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
                      {previewResult.fitDesignation}
                    </div>
                    <div className="text-sm font-semibold text-sky-700 dark:text-sky-300 mt-0.5">
                      {selectedCopy.name}
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${previewAccent.badge}`}
                  >
                    <span className={`w-2 h-2 rounded-full ${previewAccent.dot}`} />
                    {t.fitTypes[previewResult.fitType].label}
                  </span>
                </div>

                {/* Live Calculated Limits at Current Nominal Diameter */}
                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800/80">
                  <span className="block text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    {t.wizard.previewAtNominal} (Ø{nominalMm} mm)
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {previewResult.fitType === 'clearance' && (
                      <>
                        <div className="rounded-lg bg-white/80 dark:bg-[#0d131c] border border-slate-200 dark:border-slate-800 px-3 py-2">
                          <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">Smax</span>
                          <span className="font-mono-tech text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400">
                            +{formatTolVal(previewResult.clearanceMaxUm ?? 0, unit)}
                          </span>
                        </div>
                        <div className="rounded-lg bg-white/80 dark:bg-[#0d131c] border border-slate-200 dark:border-slate-800 px-3 py-2">
                          <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">Smin</span>
                          <span className="font-mono-tech text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400">
                            {(previewResult.clearanceMinUm ?? 0) === 0
                              ? formatTolVal(0, unit)
                              : `+${formatTolVal(previewResult.clearanceMinUm ?? 0, unit)}`}
                          </span>
                        </div>
                      </>
                    )}

                    {previewResult.fitType === 'transition' && (
                      <>
                        <div className="rounded-lg bg-white/80 dark:bg-[#0d131c] border border-slate-200 dark:border-slate-800 px-3 py-2">
                          <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">Smax</span>
                          <span className="font-mono-tech text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400">
                            +{formatTolVal(previewResult.clearanceMaxUm ?? 0, unit)}
                          </span>
                        </div>
                        <div className="rounded-lg bg-white/80 dark:bg-[#0d131c] border border-slate-200 dark:border-slate-800 px-3 py-2">
                          <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">Nmax</span>
                          <span className="font-mono-tech text-xs sm:text-sm font-bold text-rose-600 dark:text-rose-400">
                            {formatTolVal(previewResult.interferenceMaxUm ?? 0, unit)}
                          </span>
                        </div>
                      </>
                    )}

                    {previewResult.fitType === 'interference' && (
                      <>
                        <div className="rounded-lg bg-white/80 dark:bg-[#0d131c] border border-slate-200 dark:border-slate-800 px-3 py-2">
                          <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">Nmax</span>
                          <span className="font-mono-tech text-xs sm:text-sm font-bold text-rose-600 dark:text-rose-400">
                            {formatTolVal(previewResult.interferenceMaxUm ?? 0, unit)}
                          </span>
                        </div>
                        <div className="rounded-lg bg-white/80 dark:bg-[#0d131c] border border-slate-200 dark:border-slate-800 px-3 py-2">
                          <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">Nmin</span>
                          <span className="font-mono-tech text-xs sm:text-sm font-bold text-rose-600 dark:text-rose-400">
                            {formatTolVal(previewResult.interferenceMinUm ?? 0, unit)}
                          </span>
                        </div>
                      </>
                    )}

                    <div className="col-span-2 sm:col-span-1 rounded-lg bg-white/80 dark:bg-[#0d131c] border border-slate-200 dark:border-slate-800 px-3 py-2">
                      <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">
                        {previewResult.transitionProbability ? 'Ps / Pn (6σ)' : 'Tf'}
                      </span>
                      <span className="font-mono-tech text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                        {previewResult.transitionProbability
                          ? `${previewResult.transitionProbability.clearanceProbabilityPct.toFixed(0)}% / ${previewResult.transitionProbability.interferenceProbabilityPct.toFixed(0)}%`
                          : formatTolVal(previewResult.fitToleranceUm, unit)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Plain-Language Engineering Rationale */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0d131c] p-4 space-y-3">
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    {t.wizard.whyItFits}
                  </span>
                  <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {selectedCopy.reason}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    {t.wizard.examplesLabel}
                  </span>
                  <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {selectedCopy.examples}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex items-start gap-2">
                  <Wrench className="w-3.5 h-3.5 text-sky-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-0.5">
                      {t.wizard.assemblyTipLabel}
                    </span>
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {selectedCopy.assemblyTip}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#0d131c] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {step > 1 && (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111722] text-slate-700 dark:text-slate-200 hover:border-sky-500 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {t.wizard.back}
              </button>
            )}
            {step === 3 && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t.wizard.startOver}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
            >
              {t.wizard.close}
            </button>
            {step === 3 && selectedFit && (
              <button
                type="button"
                onClick={handleApply}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white shadow-sm transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                {t.wizard.applyFit} ({selectedFit.id})
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
