import React, { useState } from 'react';
import {
  Box,
  CheckCircle2,
  Eye,
  Gauge,
  Info,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Wrench,
  XCircle,
} from 'lucide-react';
import {
  ALL_GDT_SYMBOLS,
  GDT_FORM_SYMBOLS,
  GDT_LOCATION_SYMBOLS,
  GDT_ORIENTATION_SYMBOLS,
  GDT_PROFILE_SYMBOLS,
  GDT_RUNOUT_SYMBOLS,
  isGdtFormPass,
  isPointOutOfZone,
  type GdtCategory,
  type GdtFormType,
} from '../utils/gdtFormMath';
import type { Translations } from '../i18n/translations';
import { GdtCanvas3D, type RunoutLiveReading } from './GdtCanvas3D';

interface GdtVisualizerTabProps {
  isDark: boolean;
  t: Translations;
}

export const GdtVisualizerTab: React.FC<GdtVisualizerTabProps> = ({
  isDark,
  t,
}) => {
  const [category, setCategory] = useState<GdtCategory>('form');
  const [formType, setFormType] = useState<GdtFormType>('flatness');
  const [useDatumA, setUseDatumA] = useState<boolean>(false);
  const [toleranceMm, setToleranceMm] = useState<number>(0.25);
  const [errorMm, setErrorMm] = useState<number>(0.18);
  const [spinActive, setSpinActive] = useState<boolean>(true);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [resetSignal, setResetSignal] = useState<number>(0);
  const [runoutReading, setRunoutReading] = useState<RunoutLiveReading>({
    instantMm: 0,
    angleDeg: 0,
    axialNorm: 0,
  });

  const isPass = isGdtFormPass(errorMm, toleranceMm);
  const activeMeta = ALL_GDT_SYMBOLS.find((m) => m.id === formType)!;
  const activeCopy = t.gdt3d.tolerances[formType];
  const isRunout = category === 'runout';
  const visibleSymbols =
    category === 'form'
      ? GDT_FORM_SYMBOLS
      : category === 'profile'
        ? GDT_PROFILE_SYMBOLS
        : category === 'orientation'
          ? GDT_ORIENTATION_SYMBOLS
          : category === 'location'
            ? GDT_LOCATION_SYMBOLS
            : GDT_RUNOUT_SYMBOLS;

  const isDatumRequired = activeMeta.datumMode === 'required';
  const isDatumOptional = activeMeta.datumMode === 'optional';
  const effectiveDatumA = isDatumRequired || (isDatumOptional && useDatumA);
  const activeDatums = effectiveDatumA ? activeMeta.datums : [];

  const datumBadgeText = isRunout
    ? t.gdt3d.datumAxisRequiredBadge
    : isDatumRequired
      ? activeMeta.datums.length > 1
        ? `${t.gdt3d.datumRequiredGenericBadge} (${activeMeta.datums.join('|')})`
        : t.gdt3d.datumRequiredBadge
      : effectiveDatumA
        ? t.gdt3d.datumActiveBadge
        : t.gdt3d.noDatumBadge;

  const formattedT = toleranceMm.toFixed(2);
  const fcfTolDisplay = activeMeta.hasDiameterZone ? `∅${formattedT}` : formattedT;
  const formattedHalfT = (toleranceMm / 2).toFixed(3).replace(/0$/, '');
  const formattedE = errorMm.toFixed(2);
  const ruleText = activeCopy.ruleTemplate
    .replace('{t}', formattedT)
    .replace('{halfT}', formattedHalfT);
  const overshootMm = Math.max(0, errorMm - toleranceMm);

  const handleCategoryChange = (nextCategory: GdtCategory) => {
    if (nextCategory === category) return;
    setCategory(nextCategory);
    if (nextCategory === 'form') {
      setFormType('flatness');
    } else if (nextCategory === 'profile') {
      setFormType('profileLine');
    } else if (nextCategory === 'orientation') {
      setFormType('parallelism');
    } else if (nextCategory === 'location') {
      setFormType('position');
    } else {
      setFormType('circularRunout');
      setSpinActive(true);
      setAutoRotate(false); // keep camera steady so dial indicator + 360° shaft spin read clearly!
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Form Symbol Selector Card */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <Box className="w-4 h-4 text-sky-500 shrink-0" />
              <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {t.gdt3d.title}
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.gdt3d.subtitle}
            </p>
          </div>
          <span className="font-mono-tech text-[11px] font-semibold px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {t.gdt3d.standardRef}
          </span>
        </div>

        {/* Extensible GD&T Category Switcher (Form | Profile | Orientation | Location) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-flex flex-wrap items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#0b1018] p-1 gap-1"
            role="tablist"
            aria-label="GD&T Category"
          >
            {(
              [
                { id: 'form' as const, label: t.gdt3d.categoryForm, count: 4 },
                { id: 'profile' as const, label: t.gdt3d.categoryProfile, count: 2 },
                { id: 'orientation' as const, label: t.gdt3d.categoryOrientation, count: 3 },
                { id: 'location' as const, label: t.gdt3d.categoryLocation, count: 3 },
                { id: 'runout' as const, label: t.gdt3d.categoryRunout, count: 2 },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={category === cat.id}
                onClick={() => handleCategoryChange(cat.id)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                  category === cat.id
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`font-mono-tech text-[10px] px-1.5 py-0.2 rounded ${
                    category === cat.id
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            ))}
          </div>

          {/* Optional Datum Reference Toggle (Profile) OR Datum Required Badge (Orientation & Location) */}
          {isDatumOptional && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.gdt3d.referenceLabel}:
              </span>
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#0b1018] p-0.5">
                <button
                  type="button"
                  aria-pressed={!useDatumA}
                  onClick={() => setUseDatumA(false)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                    !useDatumA
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {t.gdt3d.refFree}
                </button>
                <button
                  type="button"
                  aria-pressed={useDatumA}
                  onClick={() => setUseDatumA(true)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                    useDatumA
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {t.gdt3d.refDatumA}
                </button>
              </div>
            </div>
          )}

          {isDatumRequired && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border border-amber-500/45 bg-amber-500/12 text-amber-800 dark:text-amber-300">
              <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
              {datumBadgeText}
            </span>
          )}
        </div>

        {/* 1-Line Datum Reference Explanation for Profile, Orientation & Location Tolerances */}
        {(isDatumOptional || isDatumRequired) && (
          <div
            className={`rounded-lg border px-3 py-2 text-xs flex items-center gap-2 ${
              effectiveDatumA
                ? 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d131c] text-slate-600 dark:text-slate-300'
            }`}
          >
            <Info
              className={`w-3.5 h-3.5 shrink-0 ${
                effectiveDatumA ? 'text-amber-500' : 'text-sky-500'
              }`}
            />
            <span>
              {category === 'runout'
                ? t.gdt3d.runoutDatumNote
                : category === 'location'
                  ? t.gdt3d.locationDatumNote
                  : isDatumRequired
                    ? t.gdt3d.orientationDatumNote
                    : effectiveDatumA
                      ? t.gdt3d.datumExplanationA
                      : t.gdt3d.datumExplanationFree}
            </span>
          </div>
        )}

        {/* Active Category Tolerance Symbol Selector Buttons */}
        <div
          className={`grid gap-2.5 ${
            category === 'form'
              ? 'grid-cols-2 lg:grid-cols-4'
              : category === 'profile' || category === 'runout'
                ? 'grid-cols-1 sm:grid-cols-2'
                : 'grid-cols-1 sm:grid-cols-3'
          }`}
        >
          {visibleSymbols.map((item) => {
            const copy = t.gdt3d.tolerances[item.id];
            const isSelected = formType === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setFormType(item.id)}
                className={`rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer flex items-center gap-3 ${
                  isSelected
                    ? 'bg-sky-50 dark:bg-sky-600/15 border-sky-500 text-sky-950 dark:text-sky-100 ring-1 ring-sky-500/40 shadow-xs'
                    : 'bg-white dark:bg-[#0d131c] border-slate-300 dark:border-slate-700/90 text-slate-800 dark:text-slate-200 hover:border-sky-400'
                }`}
              >
                <span
                  className={`font-mono-tech w-9 h-9 rounded-lg flex items-center justify-center text-xl font-bold shrink-0 border ${
                    isSelected
                      ? 'bg-sky-600 text-white border-sky-500'
                      : 'bg-slate-100 dark:bg-slate-800 text-sky-600 dark:text-sky-400 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {item.symbol}
                </span>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold truncate">
                    {copy.shortName}
                  </div>
                  <div className="font-mono-tech text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {item.isoCode}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main 3D Viewport + Controls Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Interactive Three.js WebGL Viewport */}
        <section className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] overflow-hidden shadow-sm">
          <div className="relative w-full h-[350px] sm:h-[460px] lg:h-[510px] bg-[#0b1120] select-none">
            <GdtCanvas3D
              formType={formType}
              toleranceMm={toleranceMm}
              errorMm={errorMm}
              useDatumA={effectiveDatumA}
              spinActive={spinActive}
              autoRotate={autoRotate}
              resetSignal={resetSignal}
              isDark={isDark}
              webglFallbackText={t.gdt3d.webglFallback}
              onRunoutReading={setRunoutReading}
            />

            {/* Top-Left HUD: Dynamic CAD Feature Control Frame (FCF) */}
            <div className="pointer-events-none absolute top-3 left-3 flex flex-col gap-1.5 items-start">
              <div
                data-testid="gdt-fcf-frame"
                className="inline-flex items-stretch rounded-md overflow-hidden border-2 border-slate-200/90 bg-slate-950/85 backdrop-blur-xs shadow-lg font-mono-tech text-slate-100"
              >
                <span className="px-2.5 py-1 text-lg font-bold text-cyan-300 border-r-2 border-slate-200/80 flex items-center justify-center">
                  {activeMeta.symbol}
                </span>
                <span className="px-3 py-1 text-sm font-bold flex items-center justify-center tracking-wide">
                  {fcfTolDisplay}
                </span>
                {activeDatums.map((d) => (
                  <span
                    key={d}
                    className="px-2.5 py-1 text-sm font-bold text-amber-300 border-l-2 border-slate-200/80 bg-amber-500/20 flex items-center justify-center"
                  >
                    {d}
                  </span>
                ))}
              </div>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded border backdrop-blur-xs ${
                  effectiveDatumA
                    ? 'bg-amber-950/85 text-amber-300 border-amber-400/60'
                    : 'bg-slate-950/75 text-slate-300 border-slate-700/80'
                }`}
              >
                {datumBadgeText}
              </span>
            </div>

            {/* Top-Right HUD: Live PASS / FAIL Status Badge */}
            <div className="pointer-events-none absolute top-3 right-3 flex flex-col items-end gap-1">
              <div
                data-testid="gdt-status-badge"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border shadow-lg backdrop-blur-xs ${
                  isPass
                    ? 'bg-emerald-950/85 text-emerald-300 border-emerald-400/60'
                    : 'bg-rose-950/90 text-rose-300 border-rose-400/70'
                }`}
              >
                {isPass ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                )}
                <span>{isPass ? t.gdt3d.statusPass : t.gdt3d.statusFail}</span>
                <span className="font-mono-tech opacity-90 ml-1">
                  ({formattedE} {isPass ? '≤' : '>'} {formattedT})
                </span>
              </div>

              {/* Compact Live Dial Indicator Readout (FIM / TIR) HUD for Runout */}
              {isRunout && (() => {
                const maxScale = 0.32;
                const clampedPct = Math.max(-1, Math.min(1, runoutReading.instantMm / maxScale));
                const needleLeftPct = 50 + clampedPct * 46;
                const zoneHalfPct = Math.min(48, ((toleranceMm / 2) / maxScale) * 46);
                const instantOut = isPointOutOfZone(runoutReading.instantMm, toleranceMm);
                const signedStr = `${runoutReading.instantMm >= 0 ? '+' : ''}${runoutReading.instantMm.toFixed(3)}`;
                return (
                  <div
                    data-testid="gdt-dial-hud"
                    className="w-48 sm:w-56 rounded-lg bg-slate-950/88 border border-slate-700/90 backdrop-blur-xs px-2.5 py-2 shadow-lg text-slate-100 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-1 text-[10px] font-semibold text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <Gauge className="w-3 h-3 text-cyan-400" />
                        {t.gdt3d.dialHudTitle}
                      </span>
                      <span className="font-mono-tech text-slate-400">
                        {Math.round(runoutReading.angleDeg)}°
                      </span>
                    </div>

                    {/* Live Oscillating Gauge Bar with ±t/2 Cyan Pass Brackets */}
                    <div className="relative h-3.5 rounded bg-slate-900 border border-slate-700/80 overflow-hidden">
                      {/* Cyan ±t/2 pass zone band */}
                      <div
                        className="absolute top-0 bottom-0 bg-cyan-400/25 border-x border-cyan-400/80"
                        style={{
                          left: `${50 - zoneHalfPct}%`,
                          width: `${zoneHalfPct * 2}%`,
                        }}
                      />
                      {/* Zero center tick */}
                      <div className="absolute top-0 bottom-0 left-1/2 w-px bg-slate-500/70" />
                      {/* Live oscillating needle */}
                      <div
                        className={`absolute top-0.5 bottom-0.5 w-1.5 -ml-[3px] rounded-full transition-[left] duration-75 ${
                          instantOut ? 'bg-rose-500 shadow-[0_0_6px_#ef4444]' : 'bg-emerald-400'
                        }`}
                        style={{ left: `${needleLeftPct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between font-mono-tech text-[10px]">
                      <span className={instantOut ? 'text-rose-400 font-bold' : 'text-emerald-400 font-semibold'}>
                        {t.gdt3d.dialInstantLabel}: {signedStr}
                      </span>
                      <span className={isPass ? 'text-cyan-300 font-bold' : 'text-rose-400 font-bold'}>
                        {t.gdt3d.dialTirLabel}: {formattedE}
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Bottom-Left HUD: Color Legend */}
            <div className="pointer-events-none absolute bottom-3 left-3 hidden sm:flex flex-wrap items-center gap-2.5 px-2.5 py-1.5 rounded-lg bg-slate-950/75 border border-slate-700/80 backdrop-blur-xs text-[10.5px] font-medium text-slate-200">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-cyan-400/40 border border-cyan-300" />
                {t.gdt3d.legendZone}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                {t.gdt3d.legendPass}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                {t.gdt3d.legendFail}
              </span>
              {effectiveDatumA && (
                <span className="inline-flex items-center gap-1.5 text-amber-300">
                  <span className="w-2.5 h-2.5 rounded-xs bg-amber-400/50 border border-amber-300" />
                  {t.gdt3d.legendDatumA}
                </span>
              )}
            </div>

            {/* Bottom-Right HUD: Interactive Viewport Controls */}
            <div className="absolute bottom-3 right-3 flex flex-wrap items-center justify-end gap-1.5">
              {isRunout && (
                <button
                  type="button"
                  aria-pressed={spinActive}
                  onClick={() => setSpinActive((s) => !s)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border backdrop-blur-xs transition-colors cursor-pointer ${
                    spinActive
                      ? 'bg-amber-500/90 text-slate-950 border-amber-300 font-bold'
                      : 'bg-slate-950/80 text-slate-200 border-slate-700 hover:border-amber-400'
                  }`}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${spinActive ? 'animate-spin' : ''}`} style={spinActive ? { animationDuration: '4s' } : undefined} />
                  <span>{spinActive ? t.gdt3d.spinPause : t.gdt3d.spinPlay}</span>
                </button>
              )}
              <button
                type="button"
                aria-pressed={autoRotate}
                onClick={() => setAutoRotate((r) => !r)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border backdrop-blur-xs transition-colors cursor-pointer ${
                  autoRotate
                    ? 'bg-sky-600/85 text-white border-sky-400/70'
                    : 'bg-slate-950/80 text-slate-200 border-slate-700 hover:border-sky-400'
                }`}
              >
                {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{t.gdt3d.autoRotate}</span>
              </button>
              <button
                type="button"
                onClick={() => setResetSignal((n) => n + 1)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-950/80 text-slate-200 border border-slate-700 hover:border-sky-400 backdrop-blur-xs transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.gdt3d.resetView}</span>
              </button>
            </div>
          </div>

          {/* Viewport Footer Bar */}
          <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0d131c] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-sky-500 shrink-0" />
              {t.gdt3d.dragHint}
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-300/90">
              <Info className="w-3.5 h-3.5 shrink-0" />
              {t.gdt3d.exaggerationNote}
            </span>
          </div>
        </section>

        {/* Right: Sliders, FCF Details & Workshop Guide */}
        <div className="lg:col-span-4 space-y-4">
          {/* Interactive Tolerance & Error Sliders */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] p-4 shadow-sm space-y-4">
            {/* Tolerance (t) Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="gdt-tolerance-slider"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {t.gdt3d.toleranceSlider}
                </label>
                <span className="font-mono-tech text-sm font-bold text-sky-600 dark:text-cyan-400">
                  {formattedT} mm
                </span>
              </div>
              <input
                id="gdt-tolerance-slider"
                type="range"
                min={0.05}
                max={0.5}
                step={0.05}
                value={toleranceMm}
                onChange={(e) => setToleranceMm(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
              <div className="flex justify-between font-mono-tech text-[10px] text-slate-400">
                <span>0.05 mm</span>
                <span>0.25 mm</span>
                <span>0.50 mm</span>
              </div>
            </div>

            {/* Actual Surface Error (e) Slider */}
            <div className="space-y-1.5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="gdt-error-slider"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {t.gdt3d.errorSlider}
                </label>
                <span
                  className={`font-mono-tech text-sm font-bold ${
                    isPass
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {formattedE} mm
                </span>
              </div>
              <input
                id="gdt-error-slider"
                type="range"
                min={0}
                max={0.6}
                step={0.01}
                value={errorMm}
                onChange={(e) => setErrorMm(Number(e.target.value))}
                className={`w-full cursor-pointer ${isPass ? 'accent-emerald-500' : 'accent-rose-500'}`}
              />
              <div className="flex justify-between font-mono-tech text-[10px] text-slate-400">
                <span>0.00 mm</span>
                <span>0.30 mm</span>
                <span>0.60 mm</span>
              </div>

              {/* Quick Demo Presets */}
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setErrorMm(Math.max(0.05, Number((toleranceMm * 0.72).toFixed(2))))}
                  className="px-2 py-1 rounded-md text-[11px] font-semibold border border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer"
                >
                  {t.gdt3d.presetPass}
                </button>
                <button
                  type="button"
                  onClick={() => setErrorMm(toleranceMm)}
                  className="px-2 py-1 rounded-md text-[11px] font-semibold border border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 transition-colors cursor-pointer"
                >
                  {t.gdt3d.presetLimit}
                </button>
                <button
                  type="button"
                  onClick={() => setErrorMm(Math.min(0.6, Number((toleranceMm + 0.17).toFixed(2))))}
                  className="px-2 py-1 rounded-md text-[11px] font-semibold border border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 transition-colors cursor-pointer"
                >
                  {t.gdt3d.presetFail}
                </button>
              </div>
            </div>

            {/* Pass/Fail Telemetry Readout */}
            <div
              className={`rounded-lg border px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                isPass
                  ? 'border-emerald-500/35 bg-emerald-500/10'
                  : 'border-rose-500/40 bg-rose-500/10'
              }`}
            >
              <div className="flex items-center gap-2">
                {isPass ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                )}
                <span
                  className={`text-xs font-bold ${
                    isPass
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {isPass ? t.gdt3d.statusPass : t.gdt3d.statusFail}
                </span>
              </div>
              <span
                className={`font-mono-tech text-xs font-bold ${
                  isPass
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-rose-700 dark:text-rose-300'
                }`}
              >
                {isPass
                  ? `${t.gdt3d.marginLabel}: ${(toleranceMm - errorMm).toFixed(2)} mm`
                  : `+${overshootMm.toFixed(2)} mm ${t.gdt3d.overLabel}`}
              </span>
            </div>
          </section>

          {/* Feature Control Frame & Engineering Rule Card */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                {activeCopy.name}
              </span>
              <span
                className={`font-mono-tech text-[10.5px] font-semibold px-2 py-0.5 rounded border ${
                  effectiveDatumA
                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {datumBadgeText}
              </span>
            </div>

            {/* Crisp Technical CAD Feature Control Frame Card */}
            <div className="rounded-lg bg-slate-50 dark:bg-[#0d131c] border border-slate-200/80 dark:border-slate-800 p-3 flex items-center justify-between gap-3">
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.gdt3d.fcfLabel}
                </span>
                <span className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 block">
                  {activeCopy.zoneSummary}
                </span>
              </div>
              <div className="inline-flex items-stretch rounded border-2 border-slate-800 dark:border-slate-200 bg-white dark:bg-slate-950 font-mono-tech shrink-0">
                <span className="px-2.5 py-1 text-lg font-bold text-sky-600 dark:text-cyan-400 border-r-2 border-slate-800 dark:border-slate-200 flex items-center">
                  {activeMeta.symbol}
                </span>
                <span className="px-2.5 py-1 text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center">
                  {fcfTolDisplay}
                </span>
                {activeDatums.map((d) => (
                  <span
                    key={d}
                    className="px-2 py-1 text-sm font-bold text-amber-600 dark:text-amber-300 border-l-2 border-slate-800 dark:border-slate-200 bg-amber-500/15 flex items-center"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>

            {/* Plain-Language Engineering Rule */}
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                {t.gdt3d.ruleTitle}
              </span>
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {ruleText}
              </p>
            </div>

            {/* Workshop Inspection Tip */}
            <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex items-start gap-2">
              <Wrench className="w-3.5 h-3.5 text-sky-500 shrink-0 mt-0.5" />
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-0.5">
                  {t.gdt3d.inspectionTitle}
                </span>
                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {activeCopy.inspectionTip}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default GdtVisualizerTab;
