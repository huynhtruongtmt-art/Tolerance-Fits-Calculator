import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Moon,
  Sun,
  Wrench,
  AlertTriangle,
  SlidersHorizontal,
  Table2,
  Languages,
  ArrowLeftRight,
  Compass,
  Hand,
  Hammer,
  ArrowDownToLine,
  Flame,
  Cog,
  Layers,
  Box,
  HelpCircle,
  KeyRound,
} from 'lucide-react';
import {
  calculateFit,
  evaluateActualFit,
  evaluateMeasuredPart,
  formatDeviationMm,
  formatDeviationUm,
  formatLimitMm,
  HOLE_BASIS_PRESETS,
  HOLE_LETTERS,
  IT_GRADES,
  resolveFitSystem,
  SHAFT_BASIS_PRESETS,
  SHAFT_LETTERS,
  type FitBasis,
  type HoleLetter,
  type ITGrade,
  type PreferredFitPreset,
  type ShaftLetter,
} from './utils/iso286Engine';
import { TRANSLATIONS, type Language } from './i18n/translations';
import { ToleranceZoneChart, type DisplayUnit } from './components/ToleranceZoneChart';
import { TransitionProbabilityCard } from './components/TransitionProbabilityCard';
import { MeasurementCheckerCard } from './components/MeasurementCheckerCard';
import { FitWizardModal, type WizardFitSelection } from './components/FitWizardModal';
import { Iso2768Tab } from './components/Iso2768Tab';
import { GaugeBlockTab } from './components/GaugeBlockTab';
import { KeysSplinesTab } from './components/KeysSplinesTab';
import { GearToleranceTab } from './components/GearToleranceTab';
import {
  UserGuideModal,
  USER_GUIDE_STORAGE_KEY,
  type GuideTargetTab,
} from './components/UserGuideModal';

const GdtVisualizerTab = lazy(() => import('./components/GdtVisualizerTab'));

type ActiveTab = 'iso286' | 'iso2768' | 'gaugeBlocks' | 'gdt3d' | 'keysSplines' | 'gears';

function formatDev(valUm: number, unit: DisplayUnit): string {
  return unit === 'mm' ? `${formatDeviationMm(valUm)} mm` : `${formatDeviationUm(valUm)} µm`;
}

function formatTol(valUm: number, unit: DisplayUnit): string {
  if (unit === 'mm') {
    const mm = valUm / 1000;
    const fixed4 = mm.toFixed(4);
    return `${fixed4.endsWith('0') ? mm.toFixed(3) : fixed4} mm`;
  }
  const str = Number.isInteger(valUm) ? valUm.toString() : valUm.toFixed(1);
  return `${str} µm`;
}

export function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('iso286-lang');
    return saved === 'vi' ? 'vi' : 'en';
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('iso286-theme');
    return saved ? saved === 'dark' : true;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('iso286');
  const [unit, setUnit] = useState<DisplayUnit>('um');
  const [basis, setBasis] = useState<FitBasis>('hole');

  const [nominalInput, setNominalInput] = useState<string>('50');
  const [holeLetter, setHoleLetter] = useState<HoleLetter>('H');
  const [holeGrade, setHoleGrade] = useState<ITGrade>(7);
  const [shaftLetter, setShaftLetter] = useState<ShaftLetter>('g');
  const [shaftGrade, setShaftGrade] = useState<ITGrade>(6);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isWizardOpen, setIsWizardOpen] = useState<boolean>(false);
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem(USER_GUIDE_STORAGE_KEY) !== 'true';
    } catch {
      return true;
    }
  });
  const [guideInitialDontShow, setGuideInitialDontShow] = useState<boolean>(true);
  const [measuredHoleInput, setMeasuredHoleInput] = useState<string>('');
  const [measuredShaftInput, setMeasuredShaftInput] = useState<string>('');

  useEffect(() => {
    localStorage.setItem('iso286-lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('iso286-theme', isDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const t = TRANSLATIONS[lang];

  const parsedNominal = Number.parseFloat(nominalInput);
  const isNominalValid =
    Number.isFinite(parsedNominal) && parsedNominal >= 1 && parsedNominal <= 3150;
  const safeNominal = isNominalValid ? parsedNominal : 50;

  const result = useMemo(
    () => calculateFit(safeNominal, holeLetter, holeGrade, shaftLetter, shaftGrade),
    [safeNominal, holeLetter, holeGrade, shaftLetter, shaftGrade],
  );

  const measuredHoleEval = useMemo(() => {
    if (measuredHoleInput.trim() === '') return null;
    const val = Number.parseFloat(measuredHoleInput);
    return evaluateMeasuredPart(val, result.hole);
  }, [measuredHoleInput, result.hole]);

  const measuredShaftEval = useMemo(() => {
    if (measuredShaftInput.trim() === '') return null;
    const val = Number.parseFloat(measuredShaftInput);
    return evaluateMeasuredPart(val, result.shaft);
  }, [measuredShaftInput, result.shaft]);

  const actualFitEval = useMemo(() => {
    if (!measuredHoleEval || !measuredShaftEval) return null;
    return evaluateActualFit(measuredHoleEval.measuredMm, measuredShaftEval.measuredMm);
  }, [measuredHoleEval, measuredShaftEval]);

  const activeFitSystem = resolveFitSystem(holeLetter, shaftLetter, basis);

  const handleHoleLetterChange = (nextHole: HoleLetter) => {
    setHoleLetter(nextHole);
    const nextSystem = resolveFitSystem(nextHole, shaftLetter, basis);
    if (nextSystem === 'hole' || nextSystem === 'shaft') {
      setBasis(nextSystem);
    }
  };

  const handleShaftLetterChange = (nextShaft: ShaftLetter) => {
    setShaftLetter(nextShaft);
    const nextSystem = resolveFitSystem(holeLetter, nextShaft, basis);
    if (nextSystem === 'hole' || nextSystem === 'shaft') {
      setBasis(nextSystem);
    }
  };

  const handleBasisToggle = (nextBasis: FitBasis) => {
    if (nextBasis === activeFitSystem) return;
    setBasis(nextBasis);
    if (nextBasis === 'shaft') {
      if (activeFitSystem === 'hole') {
        // Mirror hole-basis fit cleanly into shaft basis (e.g. H7/g6 -> G7/h6)
        const upperFromShaft = shaftLetter.toUpperCase() as HoleLetter;
        if ((HOLE_LETTERS as readonly string[]).includes(upperFromShaft)) {
          setHoleLetter(upperFromShaft);
        }
      }
      // From custom (e.g. K7/g6) or hole basis, set shaft to 'h' (K7/h6)
      setShaftLetter('h');
    } else {
      if (activeFitSystem === 'shaft') {
        // Mirror shaft-basis fit back to hole basis (e.g. G7/h6 -> H7/g6)
        const lowerFromHole = holeLetter.toLowerCase() as ShaftLetter;
        if ((SHAFT_LETTERS as readonly string[]).includes(lowerFromHole)) {
          setShaftLetter(lowerFromHole);
        }
      }
      // From custom (e.g. K7/g6) or shaft basis, set hole to 'H' (H7/g6)
      setHoleLetter('H');
    }
  };

  const applyPreset = (preset: PreferredFitPreset) => {
    setBasis(preset.basis);
    setHoleLetter(preset.holeLetter);
    setHoleGrade(preset.holeGrade);
    setShaftLetter(preset.shaftLetter);
    setShaftGrade(preset.shaftGrade);
  };

  const handleApplyWizardFit = (selection: WizardFitSelection) => {
    setBasis('hole');
    setHoleLetter(selection.holeLetter);
    setHoleGrade(selection.holeGrade);
    setShaftLetter(selection.shaftLetter);
    setShaftGrade(selection.shaftGrade);
  };

  const handleOpenGuide = () => {
    try {
      setGuideInitialDontShow(localStorage.getItem(USER_GUIDE_STORAGE_KEY) === 'true');
    } catch {
      setGuideInitialDontShow(false);
    }
    setIsGuideOpen(true);
  };

  const handleCloseGuide = (dontShowAgain: boolean) => {
    try {
      if (dontShowAgain) {
        localStorage.setItem(USER_GUIDE_STORAGE_KEY, 'true');
      } else {
        localStorage.removeItem(USER_GUIDE_STORAGE_KEY);
      }
    } catch {
      // Ignore storage restrictions
    }
    setIsGuideOpen(false);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for non-secure contexts
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1800);
  };

  const presets = activeFitSystem === 'shaft' ? SHAFT_BASIS_PRESETS : HOLE_BASIS_PRESETS;
  const activePresetLabel = `${holeLetter}${holeGrade}/${shaftLetter}${shaftGrade}`;

  const fitStyle = {
    clearance: {
      badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
      dot: 'bg-emerald-500',
      accent: 'text-emerald-600 dark:text-emerald-400',
    },
    transition: {
      badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35',
      dot: 'bg-amber-500',
      accent: 'text-amber-600 dark:text-amber-400',
    },
    interference: {
      badge: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35',
      dot: 'bg-rose-500',
      accent: 'text-rose-600 dark:text-rose-400',
    },
  }[result.fitType];

  const workshopNote = t.workshopNotes[result.workshopNoteKey];
  const warnings = [result.hole.warningKey, result.shaft.warningKey].filter(
    (w, i, arr): w is string => Boolean(w) && arr.indexOf(w) === i,
  );

  const holeCalloutDisplay = unit === 'mm' ? result.holeCalloutMm : result.holeCalloutUm;
  const shaftCalloutDisplay = unit === 'mm' ? result.shaftCalloutMm : result.shaftCalloutUm;

  return (
    <div className="min-h-screen flex flex-col blueprint-bg text-slate-900 dark:text-slate-100">
      {/* Top Precision Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800/90 bg-white/90 dark:bg-[#0c1118]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-sky-500 to-blue-700 flex items-center justify-center text-white shadow-sm shrink-0">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="7" />
                <line x1="2" y1="12" x2="22" y2="12" strokeDasharray="2 2" />
                <line x1="17" y1="5" x2="7" y2="19" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-sm sm:text-base font-bold tracking-tight truncate">
                  {t.appTitle}
                </h1>
                <span className="hidden md:inline-block font-mono-tech text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {t.standardBadge}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          {/* Right Controls: Tabs (desktop) + Lang + Theme */}
          <div className="flex items-center gap-2 ml-auto">
            {/* Bilingual Toggle */}
            <div
              className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700/90 bg-slate-100 dark:bg-[#111722] p-0.5"
              role="group"
              aria-label="Language"
            >
              <Languages className="w-3.5 h-3.5 text-slate-400 mx-1.5 hidden sm:block" />
              {(['en', 'vi'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`font-mono-tech px-2 py-1 rounded-md text-[11px] font-bold uppercase transition-all cursor-pointer ${
                    lang === code
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            {/* Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/90 bg-slate-100 dark:bg-[#111722] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500/60 transition-colors cursor-pointer"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-slate-600" />}
              <span className="hidden sm:inline">{isDark ? t.theme.light : t.theme.dark}</span>
            </button>

            {/* Interactive User Guide Trigger */}
            <button
              type="button"
              data-testid="open-guide-btn"
              onClick={handleOpenGuide}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/90 bg-slate-100 dark:bg-[#111722] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500/60 hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
              aria-label={t.theme.guideBtn}
              title={t.theme.guideBtn}
            >
              <HelpCircle className="w-3.5 h-3.5 text-sky-500 shrink-0" />
              <span className="hidden sm:inline">{t.theme.guideBtn}</span>
            </button>
          </div>
        </div>

        {/* Sub-bar Tab Switcher */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 flex flex-wrap items-center gap-x-1 gap-y-0.5 border-t border-slate-200/70 dark:border-slate-800/70">
          <button
            type="button"
            onClick={() => setActiveTab('iso286')}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'iso286'
                ? 'border-sky-500 text-sky-600 dark:text-sky-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
            {t.tabs.iso286}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('iso2768')}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'iso2768'
                ? 'border-sky-500 text-sky-600 dark:text-sky-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Table2 className="w-3.5 h-3.5 shrink-0" />
            {t.tabs.iso2768}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('gaugeBlocks')}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'gaugeBlocks'
                ? 'border-sky-500 text-sky-600 dark:text-sky-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            {t.tabs.gaugeBlocks}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('gdt3d')}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'gdt3d'
                ? 'border-sky-500 text-sky-600 dark:text-sky-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Box className="w-3.5 h-3.5 shrink-0" />
            {t.tabs.gdt3d}
          </button>
          <button
            type="button"
            data-testid="tab-keys-splines"
            onClick={() => setActiveTab('keysSplines')}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'keysSplines'
                ? 'border-sky-500 text-sky-600 dark:text-sky-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5 shrink-0" />
            {t.tabs.keysSplines}
          </button>
          <button
            type="button"
            data-testid="tab-gears"
            onClick={() => setActiveTab('gears')}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'gears'
                ? 'border-sky-500 text-sky-600 dark:text-sky-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Cog className="w-3.5 h-3.5 shrink-0" />
            {t.tabs.gears}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5">
        {activeTab === 'iso2768' ? (
          <Iso2768Tab t={t} />
        ) : activeTab === 'gaugeBlocks' ? (
          <GaugeBlockTab activeFit={result} isDark={isDark} t={t} />
        ) : activeTab === 'gears' ? (
          <GearToleranceTab isDark={isDark} unit={unit} onUnitChange={setUnit} t={t} />
        ) : activeTab === 'keysSplines' ? (
          <KeysSplinesTab isDark={isDark} unit={unit} onUnitChange={setUnit} t={t} />
        ) : activeTab === 'gdt3d' ? (
          <Suspense
            fallback={
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] p-12 text-center text-xs font-mono-tech text-slate-500 dark:text-slate-400">
                Loading 3D WebGL Engine...
              </div>
            }
          >
            <GdtVisualizerTab isDark={isDark} t={t} />
          </Suspense>
        ) : (
          <div className="space-y-5">
            {/* Quick Input Bar */}
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] p-4 shadow-sm space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
                {/* Nominal Diameter Input */}
                <div className="md:col-span-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="nominal-diameter"
                      className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                    >
                      {t.controls.nominalDiameter}
                    </label>
                    <span className="font-mono-tech text-[10px] text-slate-400">
                      1–3150 mm
                    </span>
                  </div>
                  <div className="relative">
                    <span className="font-mono-tech absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                      Ø
                    </span>
                    <input
                      id="nominal-diameter"
                      type="number"
                      min={1}
                      max={3150}
                      step="any"
                      value={nominalInput}
                      onChange={(e) => setNominalInput(e.target.value)}
                      className={`font-mono-tech w-full rounded-lg border bg-slate-50 dark:bg-[#0b1018] pl-8 pr-11 py-2 text-base font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 ${
                        isNominalValid
                          ? 'border-slate-300 dark:border-slate-700 focus:ring-sky-500/40 focus:border-sky-500'
                          : 'border-rose-500 focus:ring-rose-500/40'
                      }`}
                    />
                    <span className="font-mono-tech absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                      mm
                    </span>
                  </div>
                  {!isNominalValid ? (
                    <p className="text-[11px] text-rose-500 mt-1">{t.controls.diameterError}</p>
                  ) : (
                    <div className="flex items-center justify-between gap-2 mt-1 text-[10.5px] font-mono-tech text-slate-500 dark:text-slate-400">
                      <span>{t.controls.stepLabel}: {result.mainStep.label}</span>
                      <span>
                        {result.mainStep.factorSymbol}={result.mainStep.factorValue.toFixed(3)} µm
                      </span>
                    </div>
                  )}
                </div>

                {/* Hole Class Selector (Blue) */}
                <div className="md:col-span-3">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400 mb-1.5">
                    <span className="w-2 h-2 rounded-full bg-sky-500" />
                    {t.controls.holeClass}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      aria-label="Hole tolerance class letter"
                      value={holeLetter}
                      onChange={(e) => handleHoleLetterChange(e.target.value as HoleLetter)}
                      className="font-mono-tech rounded-lg border border-sky-300 dark:border-sky-500/45 bg-white dark:bg-slate-900 px-2.5 py-2 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
                    >
                      {HOLE_LETTERS.map((l) => (
                        <option
                          key={l}
                          value={l}
                          className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                        >
                          {l}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Hole tolerance IT grade"
                      value={holeGrade}
                      onChange={(e) => setHoleGrade(Number(e.target.value) as ITGrade)}
                      className="font-mono-tech rounded-lg border border-sky-300 dark:border-sky-500/45 bg-white dark:bg-slate-900 px-2.5 py-2 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
                    >
                      {IT_GRADES.map((g) => (
                        <option
                          key={g}
                          value={g}
                          className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                        >
                          IT{g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mt-1 text-[10.5px] font-mono-tech text-sky-700/80 dark:text-sky-300/80">
                    {result.hole.designation}: {formatDev(result.hole.upperUm, unit)} / {formatDev(result.hole.lowerUm, unit)}
                  </div>
                </div>

                {/* Shaft Class Selector (Orange) */}
                <div className="md:col-span-3">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-orange-700 dark:text-orange-400 mb-1.5">
                    <span className="w-2 h-2 rounded-full bg-orange-500" />
                    {t.controls.shaftClass}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      aria-label="Shaft tolerance class letter"
                      value={shaftLetter}
                      onChange={(e) => handleShaftLetterChange(e.target.value as ShaftLetter)}
                      className="font-mono-tech rounded-lg border border-orange-300 dark:border-orange-500/45 bg-white dark:bg-slate-900 px-2.5 py-2 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                    >
                      {SHAFT_LETTERS.map((l) => (
                        <option
                          key={l}
                          value={l}
                          className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                        >
                          {l}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Shaft tolerance IT grade"
                      value={shaftGrade}
                      onChange={(e) => setShaftGrade(Number(e.target.value) as ITGrade)}
                      className="font-mono-tech rounded-lg border border-orange-300 dark:border-orange-500/45 bg-white dark:bg-slate-900 px-2.5 py-2 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                    >
                      {IT_GRADES.map((g) => (
                        <option
                          key={g}
                          value={g}
                          className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                        >
                          IT{g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mt-1 text-[10.5px] font-mono-tech text-orange-700/80 dark:text-orange-300/80">
                    {result.shaft.designation}: {formatDev(result.shaft.upperUm, unit)} / {formatDev(result.shaft.lowerUm, unit)}
                  </div>
                </div>

                {/* Basis System + Unit Controls */}
                <div className="md:col-span-3 space-y-2">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <ArrowLeftRight className="w-3 h-3" />
                        {t.controls.fitSystem}
                      </span>
                      {activeFitSystem === 'custom' && (
                        <span
                          data-testid="custom-basis-badge"
                          className="font-mono-tech text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-200/90 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-300/70 dark:border-slate-700"
                        >
                          {t.controls.customBasis}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#0b1018] p-0.5">
                      <button
                        type="button"
                        aria-pressed={activeFitSystem === 'hole'}
                        onClick={() => handleBasisToggle('hole')}
                        className={`py-1.5 px-2 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                          activeFitSystem === 'hole'
                            ? 'bg-sky-600 text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {t.controls.holeBasis}
                      </button>
                      <button
                        type="button"
                        aria-pressed={activeFitSystem === 'shaft'}
                        onClick={() => handleBasisToggle('shaft')}
                        className={`py-1.5 px-2 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                          activeFitSystem === 'shaft'
                            ? 'bg-orange-600 text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {t.controls.shaftBasis}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {t.controls.units}
                    </span>
                    <div className="inline-flex rounded-md border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#0b1018] p-0.5">
                      {(['um', 'mm'] as const).map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => setUnit(u)}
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
              </div>

              {/* ISO Preferred Fits Quick Chips + Fit Selection Wizard Trigger */}
              <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
                    {t.controls.preferredFits}:
                  </span>
                  {presets.map((preset) => {
                    const isActive = activePresetLabel === preset.label;
                    const dotColor =
                      preset.category === 'clearance'
                        ? 'bg-emerald-500'
                        : preset.category === 'transition'
                          ? 'bg-amber-500'
                          : 'bg-rose-500';
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        className={`font-mono-tech inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border transition-all cursor-pointer ${
                          isActive
                            ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                            : 'bg-slate-50 dark:bg-[#0d131c] border-slate-200 dark:border-slate-700/90 text-slate-700 dark:text-slate-300 hover:border-sky-400 dark:hover:border-sky-500'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-white' : dotColor}`} />
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setIsWizardOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-sky-500/50 bg-sky-500/12 hover:bg-sky-600 text-sky-700 dark:text-sky-300 hover:text-white transition-all shadow-xs cursor-pointer shrink-0"
                >
                  <Compass className="w-3.5 h-3.5" />
                  {t.controls.fitWizardBtn}
                </button>
              </div>
            </section>

            {/* Standard Coverage Warning Banner (only if outside standard tabulated bounds) */}
            {warnings.length > 0 && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 flex items-start gap-3 text-xs text-amber-800 dark:text-amber-200">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                <div className="space-y-1">
                  <div className="font-semibold">{t.results.standardNoteTitle}</div>
                  {warnings.map((key) => (
                    <p key={key}>{t.results.warnings[key]}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Main 2-Column Metrology Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column: Dynamic SVG Chart + Transition Probability + Hole/Shaft Limit Cards */}
              <div className="lg:col-span-7 space-y-5">
                <ToleranceZoneChart
                  result={result}
                  unit={unit}
                  isDark={isDark}
                  t={t}
                  measuredHole={measuredHoleEval}
                  measuredShaft={measuredShaftEval}
                />

                {result.fitType === 'transition' && result.transitionProbability && (
                  <TransitionProbabilityCard
                    probability={result.transitionProbability}
                    fitDesignation={result.fitDesignation}
                    unit={unit}
                    isDark={isDark}
                    t={t}
                  />
                )}

                {/* Hole & Shaft Detailed Limit Tables */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Hole Card */}
                  <div className="rounded-xl border border-sky-200/80 dark:border-sky-900/60 bg-white dark:bg-[#111722] overflow-hidden shadow-sm">
                    <div className="px-4 py-2.5 border-b border-sky-200/70 dark:border-sky-900/50 bg-sky-50/70 dark:bg-sky-950/30 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
                        {t.results.holeDetails}
                      </span>
                      <span className="font-mono-tech text-xs font-bold px-2 py-0.5 rounded bg-sky-600 text-white">
                        {result.hole.designation}
                      </span>
                    </div>
                    <dl className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                      <div className="flex justify-between px-4 py-2">
                        <dt className="text-slate-500 dark:text-slate-400">{t.results.upperDev} (ES)</dt>
                        <dd className="font-mono-tech font-bold text-sky-700 dark:text-sky-300">
                          {formatDev(result.hole.upperUm, unit)}
                        </dd>
                      </div>
                      <div className="flex justify-between px-4 py-2">
                        <dt className="text-slate-500 dark:text-slate-400">{t.results.lowerDev} (EI)</dt>
                        <dd className="font-mono-tech font-bold text-sky-700 dark:text-sky-300">
                          {formatDev(result.hole.lowerUm, unit)}
                        </dd>
                      </div>
                      <div className="flex justify-between px-4 py-2">
                        <dt className="text-slate-500 dark:text-slate-400">{t.results.maxLimit} (Dmax)</dt>
                        <dd className="font-mono-tech font-semibold text-slate-900 dark:text-slate-100">
                          {formatLimitMm(result.hole.maxMm)} mm
                        </dd>
                      </div>
                      <div className="flex justify-between px-4 py-2">
                        <dt className="text-slate-500 dark:text-slate-400">{t.results.minLimit} (Dmin)</dt>
                        <dd className="font-mono-tech font-semibold text-slate-900 dark:text-slate-100">
                          {formatLimitMm(result.hole.minMm)} mm
                        </dd>
                      </div>
                      <div className="flex justify-between px-4 py-2 bg-slate-50/70 dark:bg-[#0d131c]">
                        <dt className="text-slate-500 dark:text-slate-400">{t.results.toleranceWidth} (TD)</dt>
                        <dd className="font-mono-tech font-bold text-slate-900 dark:text-slate-100">
                          {formatTol(result.hole.itUm, unit)}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Shaft Card */}
                  <div className="rounded-xl border border-orange-200/80 dark:border-orange-900/60 bg-white dark:bg-[#111722] overflow-hidden shadow-sm">
                    <div className="px-4 py-2.5 border-b border-orange-200/70 dark:border-orange-900/50 bg-orange-50/70 dark:bg-orange-950/30 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-orange-800 dark:text-orange-300">
                        {t.results.shaftDetails}
                      </span>
                      <span className="font-mono-tech text-xs font-bold px-2 py-0.5 rounded bg-orange-600 text-white">
                        {result.shaft.designation}
                      </span>
                    </div>
                    <dl className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                      <div className="flex justify-between px-4 py-2">
                        <dt className="text-slate-500 dark:text-slate-400">{t.results.upperDev} (es)</dt>
                        <dd className="font-mono-tech font-bold text-orange-700 dark:text-orange-300">
                          {formatDev(result.shaft.upperUm, unit)}
                        </dd>
                      </div>
                      <div className="flex justify-between px-4 py-2">
                        <dt className="text-slate-500 dark:text-slate-400">{t.results.lowerDev} (ei)</dt>
                        <dd className="font-mono-tech font-bold text-orange-700 dark:text-orange-300">
                          {formatDev(result.shaft.lowerUm, unit)}
                        </dd>
                      </div>
                      <div className="flex justify-between px-4 py-2">
                        <dt className="text-slate-500 dark:text-slate-400">{t.results.maxLimit} (dmax)</dt>
                        <dd className="font-mono-tech font-semibold text-slate-900 dark:text-slate-100">
                          {formatLimitMm(result.shaft.maxMm)} mm
                        </dd>
                      </div>
                      <div className="flex justify-between px-4 py-2">
                        <dt className="text-slate-500 dark:text-slate-400">{t.results.minLimit} (dmin)</dt>
                        <dd className="font-mono-tech font-semibold text-slate-900 dark:text-slate-100">
                          {formatLimitMm(result.shaft.minMm)} mm
                        </dd>
                      </div>
                      <div className="flex justify-between px-4 py-2 bg-slate-50/70 dark:bg-[#0d131c]">
                        <dt className="text-slate-500 dark:text-slate-400">{t.results.toleranceWidth} (Td)</dt>
                        <dd className="font-mono-tech font-bold text-slate-900 dark:text-slate-100">
                          {formatTol(result.shaft.itUm, unit)}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>

              {/* Right Column: Fit Classification + CAD Callouts + Workshop Notes */}
              <div className="lg:col-span-5 space-y-5">
                {/* Fit Analysis Summary Card */}
                <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] overflow-hidden shadow-sm">
                  <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0d131c]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {t.results.fitAnalysis}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${fitStyle.badge}`}
                      >
                        <span className={`w-2 h-2 rounded-full ${fitStyle.dot}`} />
                        {t.fitTypes[result.fitType].label}
                      </span>
                    </div>
                    <div className="font-mono-tech text-2xl font-bold tracking-tight mt-2 text-slate-900 dark:text-slate-50">
                      {result.fitDesignation}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {t.fitTypes[result.fitType].desc}
                    </p>
                  </div>

                  <div className="p-4 grid grid-cols-2 gap-3">
                    {result.fitType === 'clearance' && (
                      <>
                        <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/8 p-3">
                          <span className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                            {t.results.maxClearance}
                          </span>
                          <span className="font-mono-tech text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                            +{formatTol(result.clearanceMaxUm ?? 0, unit)}
                          </span>
                        </div>
                        <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/8 p-3">
                          <span className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                            {t.results.minClearance}
                          </span>
                          <span className="font-mono-tech text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                            {(result.clearanceMinUm ?? 0) === 0
                              ? formatTol(0, unit)
                              : `+${formatTol(result.clearanceMinUm ?? 0, unit)}`}
                          </span>
                        </div>
                      </>
                    )}

                    {result.fitType === 'interference' && (
                      <>
                        <div className="rounded-lg border border-rose-500/25 bg-rose-500/8 p-3">
                          <span className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                            {t.results.maxInterference}
                          </span>
                          <span className="font-mono-tech text-lg font-bold text-rose-600 dark:text-rose-400 mt-0.5 block">
                            {formatTol(result.interferenceMaxUm ?? 0, unit)}
                          </span>
                        </div>
                        <div className="rounded-lg border border-rose-500/25 bg-rose-500/8 p-3">
                          <span className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                            {t.results.minInterference}
                          </span>
                          <span className="font-mono-tech text-lg font-bold text-rose-600 dark:text-rose-400 mt-0.5 block">
                            {formatTol(result.interferenceMinUm ?? 0, unit)}
                          </span>
                        </div>
                      </>
                    )}

                    {result.fitType === 'transition' && (
                      <>
                        <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/8 p-3">
                          <span className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                            {t.results.maxClearance}
                          </span>
                          <span className="font-mono-tech text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                            +{formatTol(result.clearanceMaxUm ?? 0, unit)}
                          </span>
                        </div>
                        <div className="rounded-lg border border-rose-500/25 bg-rose-500/8 p-3">
                          <span className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                            {t.results.maxInterference}
                          </span>
                          <span className="font-mono-tech text-lg font-bold text-rose-600 dark:text-rose-400 mt-0.5 block">
                            {formatTol(result.interferenceMaxUm ?? 0, unit)}
                          </span>
                        </div>
                      </>
                    )}

                    <div className="col-span-2 flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d131c] px-3.5 py-2.5 text-xs">
                      <span className="font-medium text-slate-600 dark:text-slate-400">
                        {t.results.fitTolerance}
                      </span>
                      <span className="font-mono-tech font-bold text-slate-900 dark:text-slate-100">
                        {formatTol(result.fitToleranceUm, unit)}
                      </span>
                    </div>
                  </div>
                </section>

                {/* Measured Part Go / No-Go Checker Card */}
                <MeasurementCheckerCard
                  result={result}
                  holeInput={measuredHoleInput}
                  shaftInput={measuredShaftInput}
                  onHoleInputChange={setMeasuredHoleInput}
                  onShaftInputChange={setMeasuredShaftInput}
                  onClear={() => {
                    setMeasuredHoleInput('');
                    setMeasuredShaftInput('');
                  }}
                  holeEval={measuredHoleEval}
                  shaftEval={measuredShaftEval}
                  actualFit={actualFitEval}
                  t={t}
                />

                {/* CAD Drawing Callouts Card */}
                <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] p-4 shadow-sm space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      {t.results.cadCalloutsTitle}
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy('both', `${result.holeCalloutMm}\n${result.shaftCalloutMm}`)
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-300 transition-colors cursor-pointer"
                    >
                      {copiedId === 'both' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedId === 'both' ? t.results.copied : t.results.copyBoth}
                    </button>
                  </div>

                  {/* Hole Callout */}
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-sky-200 dark:border-sky-900/60 bg-sky-50/50 dark:bg-sky-950/20 px-3 py-2.5">
                    <div className="min-w-0">
                      <code className="font-mono-tech text-xs sm:text-sm font-bold text-sky-900 dark:text-sky-200 block truncate">
                        {result.holeCalloutMm}
                      </code>
                      {unit === 'um' && (
                        <span className="font-mono-tech text-[11px] text-sky-700/80 dark:text-sky-400/80">
                          {holeCalloutDisplay}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy('hole', result.holeCalloutMm)}
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-white dark:bg-[#0d131c] border border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300 hover:border-sky-500 transition-colors cursor-pointer"
                    >
                      {copiedId === 'hole' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedId === 'hole' ? t.results.copied : t.results.copy}
                    </button>
                  </div>

                  {/* Shaft Callout */}
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-orange-200 dark:border-orange-900/60 bg-orange-50/50 dark:bg-orange-950/20 px-3 py-2.5">
                    <div className="min-w-0">
                      <code className="font-mono-tech text-xs sm:text-sm font-bold text-orange-900 dark:text-orange-200 block truncate">
                        {result.shaftCalloutMm}
                      </code>
                      {unit === 'um' && (
                        <span className="font-mono-tech text-[11px] text-orange-700/80 dark:text-orange-400/80">
                          {shaftCalloutDisplay}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy('shaft', result.shaftCalloutMm)}
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-white dark:bg-[#0d131c] border border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-300 hover:border-orange-500 transition-colors cursor-pointer"
                    >
                      {copiedId === 'shaft' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedId === 'shaft' ? t.results.copied : t.results.copy}
                    </button>
                  </div>
                </section>

                {/* Workshop & Engineering Notes Card */}
                <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] p-4 shadow-sm space-y-3">
                  <div className="flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-sky-500" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      {t.results.workshopNotesTitle}
                    </h3>
                  </div>

                  <div className="rounded-lg bg-slate-50 dark:bg-[#0d131c] border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-3">
                    <div className={`text-sm font-bold ${fitStyle.accent}`}>
                      {workshopNote.title}
                    </div>

                    {/* Typical Applications */}
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-0.5">
                        {t.results.typicalApplications}
                      </span>
                      <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {workshopNote.application}
                      </p>
                    </div>

                    {/* Upgraded Assembly Method (single non-duplicated section) */}
                    <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {t.results.assemblyMethod}
                        </span>
                        {(() => {
                          const tier = result.manufacturingGuidance.assemblyTier;
                          const badgeMap = {
                            hand: {
                              icon: <Hand className="w-3 h-3 shrink-0" />,
                              cls: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
                            },
                            mallet: {
                              icon: <Hammer className="w-3 h-3 shrink-0" />,
                              cls: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/30',
                            },
                            press: {
                              icon: <ArrowDownToLine className="w-3 h-3 shrink-0" />,
                              cls: 'bg-orange-500/12 text-orange-700 dark:text-orange-300 border-orange-500/30',
                            },
                            shrink: {
                              icon: <Flame className="w-3 h-3 shrink-0" />,
                              cls: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35',
                            },
                          }[tier];
                          return (
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${badgeMap.cls}`}
                            >
                              {badgeMap.icon}
                              {t.results.assemblyBadges[tier]}
                            </span>
                          );
                        })()}
                      </div>
                      <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {workshopNote.assembly}
                      </p>
                      {result.manufacturingGuidance.isHeavyShrink && (
                        <div className="flex items-start gap-1.5 rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-2 text-[11px] leading-relaxed text-rose-700 dark:text-rose-300">
                          <Flame className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-500" />
                          <span>{t.results.shrinkFitAdvisory}</span>
                        </div>
                      )}
                    </div>

                    {/* Manufacturing Capability & Feasibility */}
                    <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          <Cog className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                          {t.results.manufacturingTitle}
                        </span>
                        <span className="font-mono-tech text-[10.5px] font-bold px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300/60 dark:border-slate-700">
                          {t.results.tightestGradeLabel}: IT{result.manufacturingGuidance.tightestGrade} (
                          {result.manufacturingGuidance.drivingElement === 'hole'
                            ? result.hole.designation
                            : result.manufacturingGuidance.drivingElement === 'shaft'
                              ? result.shaft.designation
                              : `${result.hole.designation}/${result.shaft.designation}`}
                          )
                        </span>
                      </div>

                      <div className="rounded-md border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#111722] px-3 py-2 flex items-start gap-2">
                        <span className="font-mono-tech text-[10.5px] font-bold px-1.5 py-0.5 rounded bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/30 shrink-0 mt-0.5">
                          {t.results.machiningProcesses[result.manufacturingGuidance.machiningTier].range}
                        </span>
                        <p className="text-xs leading-relaxed font-medium text-slate-800 dark:text-slate-200">
                          {t.results.machiningProcesses[result.manufacturingGuidance.machiningTier].process}
                        </p>
                      </div>

                      {result.manufacturingGuidance.showPrecisionWarning && (
                        <div className="flex items-start gap-1.5 rounded-md border border-amber-500/35 bg-amber-500/10 px-2.5 py-2 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-500" />
                          <span>{t.results.precisionWarningBadge}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Compact Industrial Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800/90 bg-white/70 dark:bg-[#0c1118]/80 py-3 px-4 mt-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span>{t.footer.reference}</span>
          <span className="font-mono-tech">{t.footer.precisionNote}</span>
        </div>
      </footer>

      {/* Beginner-Friendly Fit Selection Wizard Modal */}
      <FitWizardModal
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        onApply={handleApplyWizardFit}
        nominalMm={safeNominal}
        unit={unit}
        t={t}
      />

      {/* Comprehensive 5-Section Bilingual User Guide Modal */}
      <UserGuideModal
        isOpen={isGuideOpen}
        onClose={handleCloseGuide}
        onNavigateTab={(tab: GuideTargetTab) => setActiveTab(tab)}
        initialDontShow={guideInitialDontShow}
        t={t}
      />
    </div>
  );
}

export default App;
