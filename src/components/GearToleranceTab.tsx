import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Check,
  Cog,
  Copy,
  Gauge,
  Grid2x2,
  Sliders,
  Wrench,
} from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { DisplayUnit } from './ToleranceZoneChart';
import {
  BACKLASH_CLASSES,
  BACKLASH_TOLERANCE_CLASSES,
  calculateGearTolerances,
  DEFAULT_TOLERANCE_CLASS_FOR_BACKLASH,
  GEAR_GRADES,
  STANDARD_MODULES,
  validateGearGradeCombination,
  type GearAccuracyGrade,
  type GearBacklashClass,
  type GearBacklashTolClass,
  type GearToleranceResult,
} from '../utils/gearToleranceEngine';

interface GearToleranceTabProps {
  isDark: boolean;
  unit: DisplayUnit;
  onUnitChange: (unit: DisplayUnit) => void;
  t: Translations;
}

function fmtUm(val: number | null, unit: DisplayUnit, mode: 'plain' | 'pm' | 'signed' = 'plain', naText = 'N/A'): string {
  if (val === null) return naText;
  if (unit === 'mm') {
    const absMm = Math.abs(val) / 1000;
    const str = absMm.toFixed(4).replace(/0$/, '');
    if (mode === 'pm') return `±${str} mm`;
    if (mode === 'signed') {
      if (val === 0) return '0.000 mm';
      return `${val > 0 ? '+' : '−'}${str} mm`;
    }
    return `${str} mm`;
  }
  const absStr = Number.isInteger(val) ? Math.abs(val).toString() : Math.abs(val).toFixed(1);
  if (mode === 'pm') return `±${absStr} µm`;
  if (mode === 'signed') {
    if (val === 0) return '0 µm';
    return `${val > 0 ? '+' : '−'}${absStr} µm`;
  }
  return `${absStr} µm`;
}

// ============================================================================
// PURE-SVG TECHNICAL GEAR METROLOGY SCHEMATIC
// ============================================================================

const GearMetrologyDiagram: React.FC<{
  res: GearToleranceResult;
  unit: DisplayUnit;
  isDark: boolean;
  t: Translations;
}> = ({ res, unit, isDark, t }) => {
  const bg = isDark ? '#0b1018' : '#f8fafc';
  const strokeMain = isDark ? '#94a3b8' : '#334155';
  const gearFill = isDark ? '#1e293b' : '#dbe7f4';
  const mateFill = isDark ? '#162032' : '#e8eef5';
  const textPrimary = isDark ? '#f1f5f9' : '#0f172a';
  const textMuted = isDark ? '#94a3b8' : '#475569';

  // Left panel: Partial gear tooth crown + mating tooth illustrating Pitch Circle, Fr, ±fpt, ff, jn min
  // Right panel: Tooth flank projection illustrating Face Width b, Fβ, and Contact Patch %
  const patchW = (res.contact.minLengthPct / 100) * 144;
  const patchH = (res.contact.minHeightPct / 100) * 86;
  const patchX = 432 + (144 - patchW) / 2;
  const patchY = 98 + (86 - patchH) / 2;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] overflow-hidden shadow-sm">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0d131c] flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
            {t.gears.svgTitle}
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {t.gears.svgSubtitle}
          </p>
        </div>
        <span className="font-mono-tech text-[11px] font-bold px-2.5 py-0.5 rounded bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/30">
          m={res.moduleMm} · z={res.teethCount} · Ød={res.pitchDiameterMm} mm
        </span>
      </div>

      <div className="p-3 sm:p-4">
        <svg
          viewBox="0 0 620 278"
          className="w-full h-auto max-h-[300px] select-none"
          role="img"
          aria-label={t.gears.svgTitle}
        >
          <defs>
            <marker id="grArrowCyan" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
              <path d="M 0 1 L 8 4 L 0 7 z" fill="#38bdf8" />
            </marker>
            <marker id="grArrowAmber" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
              <path d="M 0 1 L 8 4 L 0 7 z" fill="#f59e0b" />
            </marker>
            <marker id="grArrowEmerald" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
              <path d="M 0 1 L 8 4 L 0 7 z" fill="#10b981" />
            </marker>
            <pattern id="contactGrid" width="8" height="8" patternUnits="userSpaceOnUse">
              <path d="M 8 0 L 0 0 0 8" fill="none" stroke="#10b981" strokeWidth="0.7" opacity="0.4" />
            </pattern>
            <filter id="gearGlow" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect x="0" y="0" width="620" height="278" rx="10" fill={bg} />

          {/* Divider between Left (Meshing Profile) and Right (Tooth Flank Contact Patch) */}
          <line x1="398" y1="16" x2="398" y2="262" stroke={isDark ? '#1e293b' : '#cbd5e1'} strokeWidth="1" strokeDasharray="4 4" />

          {/* ================= LEFT PANEL: MESHING & ERRORS ================= */}
          {/* Subtle grid */}
          <g opacity={isDark ? 0.12 : 0.22} stroke={isDark ? '#334155' : '#cbd5e1'} strokeWidth="0.6">
            {[40, 100, 160, 220, 280, 340].map((x) => (
              <line key={`gx-${x}`} x1={x} y1="14" x2={x} y2="264" />
            ))}
            {[50, 100, 150, 200, 250].map((y) => (
              <line key={`gy-${y}`} x1="14" y1={y} x2="384" y2={y} />
            ))}
          </g>

          {/* Mating Upper Gear Tooth (translucent) coming into mesh */}
          <path
            d="M 148 16 L 154 78 Q 160 112 174 140 L 210 140 Q 222 112 228 78 L 234 16 Z"
            fill={mateFill}
            stroke={textMuted}
            strokeWidth="1.2"
            strokeDasharray="4 2"
          />

          {/* Lower Gear Segment (3 involute-style teeth) */}
          <path
            d="M 24 252 L 24 196 Q 48 190 66 190 L 76 122 Q 82 104 94 100 L 122 100 Q 134 104 140 122 L 152 184 Q 178 188 206 184 L 222 122 Q 228 104 240 100 L 268 100 Q 280 104 286 122 L 298 184 Q 326 190 364 196 L 364 252 Z"
            fill={gearFill}
            stroke={strokeMain}
            strokeWidth="1.6"
          />

          {/* Pitch Circle Arc (Ød) */}
          <path
            d="M 26 154 Q 194 128 364 154"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.3"
            strokeDasharray="8 4 2 4"
          />
          <line x1="48" y1="42" x2="48" y2="149" stroke="#38bdf8" strokeWidth="0.9" strokeDasharray="3 2" />
          <circle cx="48" cy="149" r="2.2" fill="#38bdf8" />
          <rect x="14" y="16" width="126" height="26" rx="5" fill={isDark ? '#0f172a' : '#ffffff'} stroke="#38bdf8" strokeWidth="1.1" />
          <text x="77" y="33" textAnchor="middle" fill="#38bdf8" fontSize="9.8" fontWeight="700" className="font-mono-tech">
            {t.gears.svgPitchCircle} = {res.pitchDiameterMm}
          </text>

          {/* Radial Runout Eccentricity Indicator (Fr) at bottom center */}
          <g>
            <circle cx="194" cy="222" r="14" fill="none" stroke="#38bdf8" strokeWidth="1.2" />
            <circle cx="198" cy="220" r="14" fill="none" stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="3 2" />
            <circle cx="194" cy="222" r="2" fill="#38bdf8" />
            <circle cx="198" cy="220" r="2" fill="#f59e0b" />
            <line x1="214" y1="220" x2="246" y2="220" stroke="#38bdf8" strokeWidth="1" />
            <rect x="246" y="207" width="134" height="26" rx="5" fill={isDark ? '#0f172a' : '#ffffff'} stroke="#38bdf8" strokeWidth="1.1" />
            <text x="313" y="224" textAnchor="middle" fill="#38bdf8" fontSize="10.5" fontWeight="700" className="font-mono-tech">
              Fr = {fmtUm(res.kinematic.frUm, unit, 'plain', t.gears.notSpecified)}
            </text>
          </g>

          {/* Pitch Error (±fpt) between Tooth 1 and Tooth 2 left flanks */}
          <path
            d="M 76 144 Q 150 132 222 144"
            fill="none"
            stroke="#818cf8"
            strokeWidth="1.5"
            markerStart="url(#grArrowCyan)"
            markerEnd="url(#grArrowCyan)"
          />
          <rect x="98" y="48" width="106" height="24" rx="5" fill={isDark ? '#0f172a' : '#ffffff'} stroke="#818cf8" strokeWidth="1.1" />
          <line x1="150" y1="72" x2="150" y2="136" stroke="#818cf8" strokeWidth="0.9" strokeDasharray="3 2" />
          <text x="151" y="64" textAnchor="middle" fill="#818cf8" fontSize="10.5" fontWeight="700" className="font-mono-tech">
            fpt = {fmtUm(res.smoothness.fptUm, unit, 'pm', t.gears.notSpecified)}
          </text>

          {/* Profile Error Envelope (ff) along right flank of Tooth 2 */}
          <g filter="url(#gearGlow)">
            <path
              d="M 272 102 Q 283 108 290 124 L 301 182"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </g>
          <line x1="291" y1="126" x2="318" y2="104" stroke="#38bdf8" strokeWidth="1" />
          <rect x="278" y="76" width="106" height="26" rx="5" fill={isDark ? '#0f172a' : '#ffffff'} stroke="#38bdf8" strokeWidth="1.1" />
          <text x="331" y="93" textAnchor="middle" fill="#38bdf8" fontSize="10.5" fontWeight="700" className="font-mono-tech">
            ff = {fmtUm(res.smoothness.ffUm, unit, 'plain', t.gears.notSpecified)}
          </text>

          {/* Guaranteed Backlash Gap (jn min) between mating upper tooth & Tooth 2 left flank */}
          <g filter="url(#gearGlow)">
            <line x1="214" y1="122" x2="224" y2="122" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
          </g>
          <line x1="220" y1="118" x2="254" y2="42" stroke="#f59e0b" strokeWidth="1" />
          <rect x="236" y="16" width="146" height="28" rx="5" fill={isDark ? '#0f172a' : '#ffffff'} stroke="#f59e0b" strokeWidth="1.2" />
          <text x="309" y="34" textAnchor="middle" fill="#f59e0b" fontSize="10.5" fontWeight="700" className="font-mono-tech">
            jn min = {fmtUm(res.backlash.jnMinUm, unit, 'plain', t.gears.notSpecified)}
          </text>

          {/* ================= RIGHT PANEL: TOOTH FLANK & CONTACT PATCH ================= */}
          <text x="504" y="30" textAnchor="middle" fill={textPrimary} fontSize="11" fontWeight="700" className="font-mono-tech">
            {t.gears.svgToothFlank} = {res.faceWidthMm} mm
          </text>
          <text x="504" y="45" textAnchor="middle" fill="#10b981" fontSize="10" fontWeight="700" className="font-mono-tech">
            Fβ = {fmtUm(res.contact.fBetaUm, unit, 'plain', t.gears.notSpecified)}
          </text>

          {/* Face Width b dimension arrow */}
          <line
            x1="432"
            y1="62"
            x2="576"
            y2="62"
            stroke="#10b981"
            strokeWidth="1.3"
            markerStart="url(#grArrowEmerald)"
            markerEnd="url(#grArrowEmerald)"
          />
          <line x1="432" y1="56" x2="432" y2="94" stroke={textMuted} strokeWidth="0.8" strokeDasharray="2 2" />
          <line x1="576" y1="56" x2="576" y2="94" stroke={textMuted} strokeWidth="0.8" strokeDasharray="2 2" />

          {/* Full Tooth Flank Rectangle */}
          <rect
            x="432"
            y="98"
            width="144"
            height="86"
            rx="4"
            fill={gearFill}
            stroke={strokeMain}
            strokeWidth="1.5"
          />
          <rect x="432" y="98" width="144" height="86" rx="4" fill="url(#contactGrid)" />

          {/* Helix Error Fβ tilted reference line */}
          <line x1="434" y1="104" x2="574" y2="96" stroke="#f59e0b" strokeWidth="1.3" strokeDasharray="4 3" />

          {/* Active Contact Patch Oval/Rounded Area (scaled to exact Bảng 7.13 %) */}
          <rect
            x={patchX}
            y={patchY}
            width={patchW}
            height={patchH}
            rx={Math.min(18, patchH / 2.2)}
            fill="#10b981"
            fillOpacity={isDark ? 0.32 : 0.28}
            stroke="#10b981"
            strokeWidth="2"
          />
          <text x="504" y="138" textAnchor="middle" fill={isDark ? '#6ee7b7' : '#047857'} fontSize="11.5" fontWeight="700" className="font-mono-tech">
            ≥ {res.contact.minLengthPct}% × {res.contact.minHeightPct}%
          </text>
          <text x="504" y="153" textAnchor="middle" fill={isDark ? '#a7f3d0' : '#065f46'} fontSize="9.5" fontWeight="600">
            {t.gears.svgContactArea}
          </text>

          {/* Bottom Right Summary Box */}
          <rect x="418" y="206" width="184" height="48" rx="6" fill={isDark ? '#111722' : '#ffffff'} stroke={isDark ? '#1e293b' : '#cbd5e1'} />
          <text x="510" y="224" textAnchor="middle" fill={textMuted} fontSize="9.5" fontWeight="600">
            {t.gears.contactPatchLength}: ≥ {res.contact.minLengthPct}%
          </text>
          <text x="510" y="242" textAnchor="middle" fill={textMuted} fontSize="9.5" fontWeight="600">
            {t.gears.contactPatchHeight}: ≥ {res.contact.minHeightPct}%
          </text>
        </svg>
      </div>
    </div>
  );
};

// ============================================================================
// METRIC ROW HELPER
// ============================================================================

const MetricRow: React.FC<{
  label: string;
  value: string;
  accent?: string;
}> = ({ label, value, accent }) => (
  <div className="flex items-center justify-between gap-2 px-3.5 py-2 text-xs">
    <span className="text-slate-600 dark:text-slate-400">{label}</span>
    <span className={`font-mono-tech font-bold shrink-0 ${accent ?? 'text-slate-900 dark:text-slate-100'}`}>
      {value}
    </span>
  </div>
);

// ============================================================================
// MAIN GEAR TOLERANCE TAB COMPONENT
// ============================================================================

export const GearToleranceTab: React.FC<GearToleranceTabProps> = ({
  isDark,
  unit,
  onUnitChange,
  t,
}) => {
  const [moduleInput, setModuleInput] = useState<string>('3');
  const [teethInput, setTeethInput] = useState<string>('40');
  const [useCustomDia, setUseCustomDia] = useState<boolean>(false);
  const [customDiaInput, setCustomDiaInput] = useState<string>('120');
  const [faceWidthInput, setFaceWidthInput] = useState<string>('40');
  const [centerDistInput, setCenterDistInput] = useState<string>('120');

  const [isMixedMode, setIsMixedMode] = useState<boolean>(false);
  const [kinGrade, setKinGrade] = useState<GearAccuracyGrade>(7);
  const [smoothGrade, setSmoothGrade] = useState<GearAccuracyGrade>(7);
  const [contactGrade, setContactGrade] = useState<GearAccuracyGrade>(7);

  const [backlashClass, setBacklashClass] = useState<GearBacklashClass>('B');
  const [customTolClass, setCustomTolClass] = useState<GearBacklashTolClass | 'matching'>('matching');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const parsedM = Number.parseFloat(moduleInput);
  const parsedZ = Number.parseInt(teethInput, 10);
  const safeM = Number.isFinite(parsedM) && parsedM >= 1 && parsedM <= 55 ? parsedM : 3;
  const safeZ = Number.isFinite(parsedZ) && parsedZ >= 6 && parsedZ <= 500 ? parsedZ : 40;
  const computedD = Math.round(safeM * safeZ * 1000) / 1000;

  const parsedCustomD = Number.parseFloat(customDiaInput);
  const safeB = Number.isFinite(Number.parseFloat(faceWidthInput)) && Number.parseFloat(faceWidthInput) > 0
    ? Number.parseFloat(faceWidthInput)
    : 40;
  const parsedAw = Number.parseFloat(centerDistInput);
  const safeAw = Number.isFinite(parsedAw) && parsedAw > 0 ? parsedAw : undefined;

  const effK = kinGrade;
  const effS = isMixedMode ? smoothGrade : kinGrade;
  const effC = isMixedMode ? contactGrade : kinGrade;

  const validation = useMemo(
    () => validateGearGradeCombination(effK, effS, effC),
    [effK, effS, effC],
  );

  const handleUniformGradeChange = (g: GearAccuracyGrade) => {
    setKinGrade(g);
    setSmoothGrade(g);
    setContactGrade(g);
  };

  const handleKinematicChange = (nextK: GearAccuracyGrade) => {
    setKinGrade(nextK);
    const v = validateGearGradeCombination(nextK, smoothGrade, contactGrade);
    let nextS = smoothGrade;
    if (!v.smoothnessOk) {
      nextS = v.allowedSmoothnessGrades.includes(nextK) ? nextK : v.allowedSmoothnessGrades[0];
      setSmoothGrade(nextS);
    }
    const v2 = validateGearGradeCombination(nextK, nextS, contactGrade);
    if (!v2.contactOk) {
      setContactGrade(v2.allowedContactGrades.includes(nextS) ? nextS : v2.allowedContactGrades[0]);
    }
  };

  const handleSmoothnessChange = (nextS: GearAccuracyGrade) => {
    setSmoothGrade(nextS);
    const v = validateGearGradeCombination(kinGrade, nextS, contactGrade);
    if (!v.contactOk) {
      setContactGrade(v.allowedContactGrades.includes(nextS) ? nextS : v.allowedContactGrades[0]);
    }
  };

  const result = useMemo(
    () =>
      calculateGearTolerances({
        moduleMm: safeM,
        teethCount: safeZ,
        pitchDiameterOverrideMm:
          useCustomDia && Number.isFinite(parsedCustomD) && parsedCustomD > 0
            ? parsedCustomD
            : undefined,
        faceWidthMm: safeB,
        centerDistanceMm: safeAw,
        kinematicGrade: effK,
        smoothnessGrade: effS,
        contactGrade: effC,
        backlashClass,
        backlashTolClass: customTolClass === 'matching' ? undefined : customTolClass,
      }),
    [safeM, safeZ, useCustomDia, parsedCustomD, safeB, safeAw, effK, effS, effC, backlashClass, customTolClass],
  );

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

  const na = t.gears.notSpecified;
  const appMeta = t.gears.gradeApps[result.smoothnessGrade];

  // Span measurement actual limits in mm (W - |EWe| - Tw .. W - |EWe|)
  const spanLimitsText = useMemo(() => {
    if (!result.spanRef || result.backlash.eWeUm === null || result.backlash.tWUm === null) {
      return null;
    }
    const maxMm = result.spanRef.nominalSpanMm + result.backlash.eWeUm / 1000;
    const minMm = maxMm - result.backlash.tWUm / 1000;
    return `${minMm.toFixed(3)} – ${maxMm.toFixed(3)} mm`;
  }, [result.spanRef, result.backlash.eWeUm, result.backlash.tWUm]);

  return (
    <div className="space-y-5">
      {/* Top Control Panel */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] p-4 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {t.gears.title}
              </h2>
              <span className="font-mono-tech text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                {t.gears.standardRef}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t.gears.subtitle}
            </p>
          </div>

          {/* Unit Toggle (µm / mm) */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t.gears.unitLabel}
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

        {/* Geometry Inputs Row */}
        <div className="grid grid-cols-2 md:grid-cols-12 gap-3 items-end pt-2 border-t border-slate-200/80 dark:border-slate-800/80">
          {/* Module m */}
          <div className="col-span-1 md:col-span-3 space-y-1.5">
            <label
              htmlFor="gear-module"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              {t.gears.moduleLabel}
            </label>
            <input
              id="gear-module"
              type="number"
              min={1}
              max={55}
              step="0.25"
              value={moduleInput}
              onChange={(e) => setModuleInput(e.target.value)}
              className="font-mono-tech w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0b1018] px-3 py-2 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
            <div className="flex flex-wrap gap-1">
              {[1.5, 2, 2.5, 3, 4, 5, 6, 8].map((mv) => (
                <button
                  key={mv}
                  type="button"
                  onClick={() => setModuleInput(String(mv))}
                  className={`font-mono-tech px-1.5 py-0.5 rounded text-[10px] font-semibold border transition-colors cursor-pointer ${
                    safeM === mv
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                  }`}
                >
                  {mv}
                </button>
              ))}
            </div>
          </div>

          {/* Teeth count z */}
          <div className="col-span-1 md:col-span-2 space-y-1.5">
            <label
              htmlFor="gear-teeth"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              {t.gears.teethLabel}
            </label>
            <input
              id="gear-teeth"
              type="number"
              min={6}
              max={500}
              step={1}
              value={teethInput}
              onChange={(e) => setTeethInput(e.target.value)}
              className="font-mono-tech w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0b1018] px-3 py-2 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
            <div className="font-mono-tech text-[10.5px] text-sky-700 dark:text-sky-300 font-semibold">
              m·z = Ø{computedD} mm
            </div>
          </div>

          {/* Pitch Diameter d (auto or custom override) */}
          <div className="col-span-2 md:col-span-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="gear-pitch-dia"
                className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                {t.gears.pitchDiaLabel}
              </label>
              <label className="inline-flex items-center gap-1 text-[10.5px] text-slate-500 dark:text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={useCustomDia}
                  onChange={(e) => {
                    setUseCustomDia(e.target.checked);
                    if (e.target.checked) setCustomDiaInput(String(computedD));
                  }}
                  className="accent-sky-600 w-3 h-3 cursor-pointer"
                />
                {t.gears.overrideDiaLabel}
              </label>
            </div>
            {useCustomDia ? (
              <input
                id="gear-pitch-dia"
                type="number"
                min={10}
                max={6300}
                step="any"
                value={customDiaInput}
                onChange={(e) => setCustomDiaInput(e.target.value)}
                className="font-mono-tech w-full rounded-lg border border-sky-400 dark:border-sky-500/70 bg-slate-50 dark:bg-[#0b1018] px-3 py-2 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            ) : (
              <div
                id="gear-pitch-dia"
                data-testid="gear-computed-d"
                className="font-mono-tech w-full rounded-lg border border-sky-300/70 dark:border-sky-800/70 bg-sky-50/60 dark:bg-sky-950/25 px-3 py-2 text-sm font-bold text-sky-800 dark:text-sky-200"
              >
                Ø{result.pitchDiameterMm} mm
              </div>
            )}
            <div className="text-[10.5px] font-mono-tech text-slate-400">
              {STANDARD_MODULES.includes(safeM as (typeof STANDARD_MODULES)[number])
                ? `ISO/TCVN Std m = ${safeM}`
                : `m = ${safeM} mm`}
            </div>
          </div>

          {/* Face Width b */}
          <div className="col-span-1 md:col-span-2 space-y-1.5">
            <label
              htmlFor="gear-face-width"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              {t.gears.faceWidthLabel}
            </label>
            <input
              id="gear-face-width"
              type="number"
              min={1}
              max={1250}
              step="any"
              value={faceWidthInput}
              onChange={(e) => setFaceWidthInput(e.target.value)}
              className="font-mono-tech w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0b1018] px-3 py-2 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
            <div className="text-[10.5px] font-mono-tech text-slate-400">≤ 1250 mm</div>
          </div>

          {/* Center Distance aw */}
          <div className="col-span-1 md:col-span-2 space-y-1.5">
            <label
              htmlFor="gear-center-dist"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              {t.gears.centerDistLabel}
            </label>
            <input
              id="gear-center-dist"
              type="number"
              min={1}
              max={2000}
              step="any"
              placeholder={String(result.pitchDiameterMm)}
              value={centerDistInput}
              onChange={(e) => setCenterDistInput(e.target.value)}
              className="font-mono-tech w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0b1018] px-3 py-2 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
            <div className="text-[10.5px] font-mono-tech text-slate-400">
              {t.gears.metrics.fa.split('(')[0].trim()}
            </div>
          </div>
        </div>

        {/* Accuracy Grades + Backlash Class Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-3 border-t border-slate-200/80 dark:border-slate-800/80">
          {/* Accuracy Grade Controls */}
          <div className="lg:col-span-6 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.gears.gradeModeLabel}
              </span>
              <div className="inline-flex rounded-md border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#0b1018] p-0.5">
                <button
                  type="button"
                  data-testid="gear-mode-uniform"
                  onClick={() => {
                    setIsMixedMode(false);
                    setSmoothGrade(kinGrade);
                    setContactGrade(kinGrade);
                  }}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all cursor-pointer ${
                    !isMixedMode
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {t.gears.uniformMode}
                </button>
                <button
                  type="button"
                  data-testid="gear-mode-mixed"
                  onClick={() => setIsMixedMode(true)}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all cursor-pointer ${
                    isMixedMode
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {t.gears.mixedMode}
                </button>
              </div>
            </div>

            {!isMixedMode ? (
              <div className="grid grid-cols-4 gap-2">
                {GEAR_GRADES.map((g) => (
                  <button
                    key={g}
                    type="button"
                    data-testid={`gear-uniform-grade-${g}`}
                    onClick={() => handleUniformGradeChange(g)}
                    className={`font-mono-tech py-2 rounded-lg text-sm font-bold border transition-all cursor-pointer ${
                      kinGrade === g
                        ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                        : 'bg-slate-50 dark:bg-[#0d131c] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-2">
                  {/* Kinematic K */}
                  <div className="space-y-1">
                    <label htmlFor="gear-grade-k" className="block text-[10.5px] font-semibold text-sky-700 dark:text-sky-300">
                      {t.gears.kinematicGradeShort}
                    </label>
                    <select
                      id="gear-grade-k"
                      value={kinGrade}
                      onChange={(e) => handleKinematicChange(Number(e.target.value) as GearAccuracyGrade)}
                      className="font-mono-tech w-full rounded-lg border border-sky-300 dark:border-sky-600/60 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-bold text-slate-900 dark:text-slate-100"
                    >
                      {GEAR_GRADES.map((g) => (
                        <option key={g} value={g} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Smoothness S */}
                  <div className="space-y-1">
                    <label htmlFor="gear-grade-s" className="block text-[10.5px] font-semibold text-indigo-700 dark:text-indigo-300">
                      {t.gears.smoothnessGradeShort}
                    </label>
                    <select
                      id="gear-grade-s"
                      value={smoothGrade}
                      onChange={(e) => handleSmoothnessChange(Number(e.target.value) as GearAccuracyGrade)}
                      className="font-mono-tech w-full rounded-lg border border-indigo-300 dark:border-indigo-600/60 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-bold text-slate-900 dark:text-slate-100"
                    >
                      {validation.allowedSmoothnessGrades.map((g) => (
                        <option key={g} value={g} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Contact C */}
                  <div className="space-y-1">
                    <label htmlFor="gear-grade-c" className="block text-[10.5px] font-semibold text-emerald-700 dark:text-emerald-300">
                      {t.gears.contactGradeShort}
                    </label>
                    <select
                      id="gear-grade-c"
                      value={contactGrade}
                      onChange={(e) => setContactGrade(Number(e.target.value) as GearAccuracyGrade)}
                      className="font-mono-tech w-full rounded-lg border border-emerald-300 dark:border-emerald-600/60 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-bold text-slate-900 dark:text-slate-100"
                    >
                      {validation.allowedContactGrades.map((g) => (
                        <option key={g} value={g} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <p className="text-[10.5px] font-mono-tech text-slate-500 dark:text-slate-400">
                  {t.gears.gradeRuleHint}
                </p>
              </div>
            )}
          </div>

          {/* Backlash Class + Tolerance Class Controls */}
          <div className="lg:col-span-6 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.gears.backlashClassLabel}
              </span>
              <div className="flex items-center gap-1.5">
                <label
                  htmlFor="gear-backlash-tol"
                  className="text-[10.5px] font-semibold text-slate-500 dark:text-slate-400"
                >
                  {t.gears.backlashTolLabel}:
                </label>
                <select
                  id="gear-backlash-tol"
                  value={customTolClass}
                  onChange={(e) =>
                    setCustomTolClass(e.target.value as GearBacklashTolClass | 'matching')
                  }
                  className="font-mono-tech rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-0.5 text-xs font-bold text-slate-900 dark:text-slate-100"
                >
                  <option value="matching" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                    {t.gears.matchingDefault} ({DEFAULT_TOLERANCE_CLASS_FOR_BACKLASH[backlashClass]})
                  </option>
                  {BACKLASH_TOLERANCE_CLASSES.map((tc) => (
                    <option key={tc} value={tc} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                      {tc}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-6 gap-1.5">
              {BACKLASH_CLASSES.map((cls) => (
                <button
                  key={cls}
                  type="button"
                  data-testid={`gear-backlash-${cls}`}
                  onClick={() => setBacklashClass(cls)}
                  className={`font-mono-tech py-2 rounded-lg text-sm font-bold border transition-all cursor-pointer ${
                    backlashClass === cls
                      ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                      : 'bg-slate-50 dark:bg-[#0d131c] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-400'
                  }`}
                >
                  {cls}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              <span className="font-mono-tech font-bold text-amber-600 dark:text-amber-400">{backlashClass}:</span>{' '}
              {t.gears.backlashClassDesc[backlashClass]}
            </p>
          </div>
        </div>

        {/* Warning banner if backlash class is unsupported at coarse grade */}
        {result.backlash.backlashGradeUnsupported && (
          <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-800 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <span>{t.gears.backlashUnsupportedWarn}</span>
          </div>
        )}
      </section>

      {/* CAD Designation + Application Banner */}
      <section className="rounded-xl border border-sky-300/70 dark:border-sky-800/70 bg-white dark:bg-[#111722] p-4 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-6 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                {t.gears.cadCalloutTitle}
              </span>
              <button
                type="button"
                data-testid="copy-gear-callout"
                onClick={() => handleCopy('gear-cad', result.cadDesignationCompact)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white transition-colors shadow-xs cursor-pointer"
              >
                {copiedId === 'gear-cad' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedId === 'gear-cad' ? t.gears.copied : t.gears.copyCallout}
              </button>
            </div>

            <div className="flex flex-wrap items-baseline gap-3 rounded-lg border border-sky-500/35 bg-sky-500/8 px-3.5 py-2.5">
              <code
                data-testid="gear-cad-designation"
                className="font-mono-tech text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50"
              >
                {result.cadDesignationCompact}
              </code>
              {result.isUniformGrade && (
                <span className="font-mono-tech text-xs text-slate-500 dark:text-slate-400">
                  ({result.cadDesignationFull})
                </span>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d131c] p-3 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-sky-700 dark:text-sky-300">{appMeta.title}</span>
              <div className="flex flex-wrap gap-1.5 font-mono-tech text-[10px]">
                <span className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  v ≤ {result.gradeMeta.spurMaxSpeedMs}/{result.gradeMeta.helicalMaxSpeedMs} m/s
                </span>
                <span className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {result.gradeMeta.roughnessLabel}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/12 text-emerald-700 dark:text-emerald-300">
                  η ≥ {result.gradeMeta.minEfficiency}
                </span>
              </div>
            </div>
            <p className="text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300">
              {appMeta.applications}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              <strong className="text-slate-700 dark:text-slate-200">{t.gears.processLabel}</strong> {appMeta.machining}
            </p>
          </div>
        </div>
      </section>

      {/* Pure-SVG Gear Metrology Schematic */}
      <GearMetrologyDiagram res={result} unit={unit} isDark={isDark} t={t} />

      {/* 4 Structured Gear Tolerance Norm Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 1. Kinematic Accuracy */}
        <section className="rounded-xl border border-sky-200/80 dark:border-sky-900/60 bg-white dark:bg-[#111722] overflow-hidden shadow-sm">
          <div className="px-4 py-2.5 border-b border-sky-200/70 dark:border-sky-900/50 bg-sky-50/70 dark:bg-sky-950/30 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Cog className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
              <div className="min-w-0">
                <h3 className="text-xs font-bold uppercase tracking-wider text-sky-900 dark:text-sky-200 truncate">
                  {t.gears.norm1Title}
                </h3>
                <p className="text-[10.5px] text-sky-700/80 dark:text-sky-300/70 truncate">
                  {t.gears.norm1Subtitle}
                </p>
              </div>
            </div>
            <span className="font-mono-tech text-xs font-bold px-2 py-0.5 rounded bg-sky-600 text-white shrink-0">
              {t.gears.gradeBadgePrefix} {result.kinematicGrade}
            </span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            <MetricRow label={t.gears.metrics.fr} value={fmtUm(result.kinematic.frUm, unit, 'plain', na)} accent="text-sky-700 dark:text-sky-300" />
            <MetricRow label={t.gears.metrics.fp} value={fmtUm(result.kinematic.fpUm, unit, 'plain', na)} accent="text-sky-700 dark:text-sky-300" />
            <MetricRow label={t.gears.metrics.fiSingleKin} value={fmtUm(result.kinematic.fiSingleUm, unit, 'plain', na)} />
            <MetricRow label={t.gears.metrics.fiDoubleKin} value={fmtUm(result.kinematic.fiDoubleUm, unit, 'plain', na)} />
            <MetricRow label={t.gears.metrics.fvw} value={fmtUm(result.kinematic.fvwUm, unit, 'plain', na)} />
            <MetricRow label={t.gears.metrics.fc} value={fmtUm(result.kinematic.fcUm, unit, 'plain', na)} />
          </div>
        </section>

        {/* 2. Smoothness of Operation */}
        <section className="rounded-xl border border-indigo-200/80 dark:border-indigo-900/60 bg-white dark:bg-[#111722] overflow-hidden shadow-sm">
          <div className="px-4 py-2.5 border-b border-indigo-200/70 dark:border-indigo-900/50 bg-indigo-50/70 dark:bg-indigo-950/30 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Activity className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <div className="min-w-0">
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-200 truncate">
                  {t.gears.norm2Title}
                </h3>
                <p className="text-[10.5px] text-indigo-700/80 dark:text-indigo-300/70 truncate">
                  {t.gears.norm2Subtitle}
                </p>
              </div>
            </div>
            <span className="font-mono-tech text-xs font-bold px-2 py-0.5 rounded bg-indigo-600 text-white shrink-0">
              {t.gears.gradeBadgePrefix} {result.smoothnessGrade}
            </span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            <MetricRow label={t.gears.metrics.fpt} value={fmtUm(result.smoothness.fptUm, unit, 'pm', na)} accent="text-indigo-700 dark:text-indigo-300" />
            <MetricRow label={t.gears.metrics.fpb} value={fmtUm(result.smoothness.fpbUm, unit, 'pm', na)} accent="text-indigo-700 dark:text-indigo-300" />
            <MetricRow label={t.gears.metrics.ff} value={fmtUm(result.smoothness.ffUm, unit, 'plain', na)} />
            <MetricRow label={t.gears.metrics.fiSingleSmooth} value={fmtUm(result.smoothness.fiSingleUm, unit, 'plain', na)} />
            <MetricRow label={t.gears.metrics.fiDoubleSmooth} value={fmtUm(result.smoothness.fiDoubleUm, unit, 'plain', na)} />
          </div>
        </section>

        {/* 3. Tooth Contact & Contact Patch Grid */}
        <section className="rounded-xl border border-emerald-200/80 dark:border-emerald-900/60 bg-white dark:bg-[#111722] overflow-hidden shadow-sm">
          <div className="px-4 py-2.5 border-b border-emerald-200/70 dark:border-emerald-900/50 bg-emerald-50/70 dark:bg-emerald-950/30 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Grid2x2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-200 truncate">
                  {t.gears.norm3Title}
                </h3>
                <p className="text-[10.5px] text-emerald-700/80 dark:text-emerald-300/70 truncate">
                  {t.gears.norm3Subtitle}
                </p>
              </div>
            </div>
            <span className="font-mono-tech text-xs font-bold px-2 py-0.5 rounded bg-emerald-600 text-white shrink-0">
              {t.gears.gradeBadgePrefix} {result.contactGrade}
            </span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            <MetricRow label={t.gears.metrics.fBeta} value={fmtUm(result.contact.fBetaUm, unit, 'plain', na)} accent="text-emerald-700 dark:text-emerald-300" />
            <MetricRow label={t.gears.metrics.fx} value={fmtUm(result.contact.fxUm, unit, 'plain', na)} />
            <MetricRow label={t.gears.metrics.fy} value={fmtUm(result.contact.fyUm, unit, 'plain', na)} />
            <MetricRow label={t.gears.metrics.fpxn} value={fmtUm(result.contact.fpxnUm, unit, 'pm', na)} />
            <MetricRow label={t.gears.metrics.fk} value={fmtUm(result.contact.fkUm, unit, 'plain', na)} />
          </div>

          {/* Contact Patch Visual Mini-Grid */}
          <div className="p-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0d131c]">
            <div className="flex items-center justify-between gap-2 text-xs mb-2">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {t.gears.contactPatchTitle}
              </span>
              <span className="font-mono-tech font-bold text-emerald-600 dark:text-emerald-400">
                ≥ {result.contact.minLengthPct}% × {result.contact.minHeightPct}%
              </span>
            </div>
            <div className="relative h-14 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-200/60 dark:bg-slate-900 overflow-hidden flex items-center justify-center">
              <div
                className="rounded-md bg-emerald-500/35 border-2 border-emerald-500 flex items-center justify-center transition-all duration-300"
                style={{
                  width: `${result.contact.minLengthPct}%`,
                  height: `${result.contact.minHeightPct}%`,
                }}
              >
                <span className="font-mono-tech text-[10px] font-bold text-emerald-900 dark:text-emerald-200">
                  {result.contact.minLengthPct}% × {result.contact.minHeightPct}%
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Backlash & Center Distance */}
        <section className="rounded-xl border border-amber-200/80 dark:border-amber-900/60 bg-white dark:bg-[#111722] overflow-hidden shadow-sm">
          <div className="px-4 py-2.5 border-b border-amber-200/70 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/30 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Sliders className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <div className="min-w-0">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-200 truncate">
                  {t.gears.norm4Title}
                </h3>
                <p className="text-[10.5px] text-amber-700/80 dark:text-amber-300/70 truncate">
                  {t.gears.norm4Subtitle}
                </p>
              </div>
            </div>
            <span className="font-mono-tech text-xs font-bold px-2 py-0.5 rounded bg-amber-600 text-white shrink-0">
              {result.backlashClass} ({result.backlashTolClass}) · {result.backlash.centerDistClass}
            </span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            <MetricRow label={t.gears.metrics.jnMin} value={fmtUm(result.backlash.jnMinUm, unit, 'plain', na)} accent="text-amber-700 dark:text-amber-300" />
            <MetricRow label={`${t.gears.metrics.fa} (${result.backlash.centerDistClass})`} value={fmtUm(result.backlash.faUm, unit, 'pm', na)} accent="text-amber-700 dark:text-amber-300" />
            <MetricRow label={t.gears.metrics.eHs} value={fmtUm(result.backlash.eHsUm, unit, 'signed', na)} />
            <MetricRow label={t.gears.metrics.tH} value={fmtUm(result.backlash.tHUm, unit, 'plain', na)} />
            <MetricRow label={t.gears.metrics.eCs} value={fmtUm(result.backlash.eCsUm, unit, 'signed', na)} />
            <MetricRow label={t.gears.metrics.tC} value={fmtUm(result.backlash.tCUm, unit, 'plain', na)} />
            <MetricRow label={t.gears.metrics.eWe} value={fmtUm(result.backlash.eWeUm, unit, 'signed', na)} />
            <MetricRow label={t.gears.metrics.eWme} value={fmtUm(result.backlash.eWmeUm, unit, 'signed', na)} />
            <MetricRow label={`${t.gears.metrics.tWm} / ${t.gears.metrics.tW}`} value={`${fmtUm(result.backlash.tWmUm, unit, 'plain', na)} / ${fmtUm(result.backlash.tWUm, unit, 'plain', na)}`} />
          </div>
        </section>
      </div>

      {/* Shop-Floor Inspection & Span Measurement (W) Card */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] p-4 shadow-sm space-y-3">
        <div className="flex items-center gap-2">
          <Wrench className="w-4 h-4 text-sky-500 shrink-0" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {t.gears.inspectionTitle}
          </h3>
        </div>

        {result.spanRef && (
          <div className="rounded-lg border border-sky-500/30 bg-sky-500/8 p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-sky-800 dark:text-sky-200">
              <Gauge className="w-4 h-4 text-sky-500 shrink-0" />
              {t.gears.spanCalcTitle}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-md bg-white/80 dark:bg-[#0d131c] border border-slate-200 dark:border-slate-800 px-3 py-2">
                <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">
                  {t.gears.spanTeethLabel}
                </span>
                <span className="font-mono-tech text-sm font-bold text-slate-900 dark:text-slate-100">
                  k = {result.spanRef.kTeeth}
                </span>
              </div>
              <div className="rounded-md bg-white/80 dark:bg-[#0d131c] border border-slate-200 dark:border-slate-800 px-3 py-2">
                <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">
                  {t.gears.spanNominalLabel}
                </span>
                <span className="font-mono-tech text-sm font-bold text-sky-700 dark:text-sky-300">
                  W = {result.spanRef.nominalSpanMm.toFixed(3)} mm
                </span>
              </div>
              <div className="rounded-md bg-white/80 dark:bg-[#0d131c] border border-slate-200 dark:border-slate-800 px-3 py-2">
                <span className="block text-[10.5px] text-slate-500 dark:text-slate-400">
                  {t.gears.spanLimitsLabel}
                </span>
                <span className="font-mono-tech text-sm font-bold text-emerald-700 dark:text-emerald-300">
                  {spanLimitsText ?? na}
                </span>
              </div>
            </div>
          </div>
        )}

        <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4 leading-relaxed">
          {t.gears.inspectionTips.map((tip, idx) => (
            <li key={idx}>{tip}</li>
          ))}
        </ul>
      </section>
    </div>
  );
};
