import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  Cog,
  Compass,
  ExternalLink,
  Gauge,
  Info,
  KeyRound,
  Layers,
  SlidersHorizontal,
  Table2,
  X,
} from 'lucide-react';
import type { Translations } from '../i18n/translations';

export const USER_GUIDE_STORAGE_KEY = 'iso286_guide_seen_v2';

export type GuideTargetTab = 'iso286' | 'iso2768' | 'gaugeBlocks' | 'gdt3d' | 'keysSplines' | 'gears';

interface UserGuideModalProps {
  isOpen: boolean;
  onClose: (dontShowAgain: boolean) => void;
  onNavigateTab: (tab: GuideTargetTab) => void;
  initialDontShow: boolean;
  t: Translations;
}

export const UserGuideModal: React.FC<UserGuideModalProps> = ({
  isOpen,
  onClose,
  onNavigateTab,
  initialDontShow,
  t,
}) => {
  const [section, setSection] = useState<0 | 1 | 2 | 3 | 4 | 5 | 6>(0);
  const [dontShowAgain, setDontShowAgain] = useState<boolean>(initialDontShow);

  useEffect(() => {
    if (isOpen) {
      setSection(0);
      setDontShowAgain(initialDontShow);
    }
  }, [isOpen, initialDontShow]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose(dontShowAgain);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, dontShowAgain, onClose]);

  if (!isOpen) return null;

  const handleClose = () => onClose(dontShowAgain);

  const handleJump = (tab: GuideTargetTab) => {
    onNavigateTab(tab);
    onClose(dontShowAgain);
  };

  const tabIcons = [
    <BookOpen key="0" className="w-3.5 h-3.5 shrink-0" />,
    <SlidersHorizontal key="1" className="w-3.5 h-3.5 shrink-0" />,
    <Table2 key="2" className="w-3.5 h-3.5 shrink-0" />,
    <Layers key="3" className="w-3.5 h-3.5 shrink-0" />,
    <Box key="4" className="w-3.5 h-3.5 shrink-0" />,
    <KeyRound key="5" className="w-3.5 h-3.5 shrink-0" />,
    <Cog key="6" className="w-3.5 h-3.5 shrink-0" />,
  ];

  const toolCardIcon = (key: 'wizard' | 'prob' | 'checker' | 'machining') => {
    switch (key) {
      case 'wizard':
        return <Compass className="w-4 h-4 text-sky-500 shrink-0" />;
      case 'prob':
        return <Activity className="w-4 h-4 text-amber-500 shrink-0" />;
      case 'checker':
        return <Gauge className="w-4 h-4 text-emerald-500 shrink-0" />;
      case 'machining':
        return <Cog className="w-4 h-4 text-orange-500 shrink-0" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-guide-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-700/90 bg-white dark:bg-[#111722] shadow-2xl overflow-hidden">
        {/* Sticky Modal Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#0d131c] flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-sky-600/15 border border-sky-500/35 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0 mt-0.5">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="user-guide-title"
                className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-slate-100"
              >
                {t.guide.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t.guide.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={t.guide.closeAria}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sticky 5-Section Pill Switcher */}
        <div
          className="px-3 sm:px-6 py-2.5 border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0f1520] shrink-0"
          role="tablist"
          aria-label={t.guide.title}
        >
          <div className="flex flex-wrap gap-1.5">
            {([0, 1, 2, 3, 4, 5, 6] as const).map((idx) => {
              const isActive = section === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSection(idx)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                      : 'bg-slate-50 dark:bg-[#0d131c] border-slate-200 dark:border-slate-700/90 text-slate-600 dark:text-slate-300 hover:border-sky-400'
                  }`}
                >
                  {tabIcons[idx]}
                  <span>{t.guide.sectionTabs[idx]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
          {/* SECTION 1: QUICK START & CALLOUT ANATOMY */}
          {section === 0 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                  {t.guide.s1.heading}
                </h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 mt-1">
                  {t.guide.s1.intro}
                </p>
              </div>

              {/* Visual Anatomy of Ø50 H7/g6 */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0d131c] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t.guide.s1.anatomyTitle}
                  </span>
                  <div className="font-mono-tech inline-flex items-center gap-1.5 text-lg sm:text-xl font-bold">
                    <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700">
                      Ø50
                    </span>
                    <span className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/40">
                      H7
                    </span>
                    <span className="text-slate-400">/</span>
                    <span className="px-2 py-0.5 rounded bg-orange-500/15 text-orange-700 dark:text-orange-300 border border-orange-500/40">
                      g6
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#111722] p-3">
                    <div className="font-mono-tech text-xs font-bold text-slate-800 dark:text-slate-100">
                      Ø50 — {t.guide.s1.nominalTitle}
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400 mt-1">
                      {t.guide.s1.nominalDesc}
                    </p>
                  </div>
                  <div className="rounded-lg border border-sky-500/35 bg-sky-500/8 p-3">
                    <div className="font-mono-tech text-xs font-bold text-sky-700 dark:text-sky-300">
                      H7 — {t.guide.s1.holeTitle}
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-700 dark:text-slate-300 mt-1">
                      {t.guide.s1.holeDesc}
                    </p>
                  </div>
                  <div className="rounded-lg border border-orange-500/35 bg-orange-500/8 p-3">
                    <div className="font-mono-tech text-xs font-bold text-orange-700 dark:text-orange-300">
                      g6 — {t.guide.s1.shaftTitle}
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-700 dark:text-slate-300 mt-1">
                      {t.guide.s1.shaftDesc}
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Glossary Chips */}
              <div className="space-y-2">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.guide.s1.glossaryTitle}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {t.guide.s1.glossary.map((item) => (
                    <div
                      key={item.code}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0d131c] px-3 py-2 flex items-start gap-2.5"
                    >
                      <span className="font-mono-tech text-[11px] font-bold px-2 py-0.5 rounded bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/30 shrink-0 mt-0.5">
                        {item.code}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {item.title}
                        </div>
                        <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: TAB 1 — ISO 286 FITS, PROBABILITY & WORKSHOP TOOLS */}
          {section === 1 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                    {t.guide.s2.heading}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 mt-1">
                    {t.guide.s2.intro}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleJump('iso286')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/30 hover:bg-sky-500/20 transition-colors cursor-pointer shrink-0"
                >
                  <ExternalLink className="w-3 h-3" />
                  {t.guide.openTabBtn}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {t.guide.s2.cards.map((card) => (
                  <div
                    key={card.key}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0d131c] p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center gap-2">
                      {toolCardIcon(card.key)}
                      <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                        {card.title}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {card.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 3: TAB 2 — ISO 2768-1 GENERAL TOLERANCES */}
          {section === 2 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                    {t.guide.s3.heading}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 mt-1">
                    {t.guide.s3.intro}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleJump('iso2768')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/30 hover:bg-sky-500/20 transition-colors cursor-pointer shrink-0"
                >
                  <ExternalLink className="w-3 h-3" />
                  {t.guide.openTabBtn}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {t.guide.s3.classes.map((cls) => {
                  const isMedium = cls.code === 'm';
                  return (
                    <div
                      key={cls.code}
                      className={`rounded-xl border p-3.5 space-y-1.5 ${
                        isMedium
                          ? 'border-sky-500/50 bg-sky-500/8'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0d131c]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tech w-7 h-7 rounded-md bg-sky-600 text-white font-bold text-sm flex items-center justify-center">
                            {cls.code}
                          </span>
                          <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                            ISO 2768-{cls.code} · {cls.name}
                          </span>
                        </div>
                        {isMedium && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                            {t.guide.s3.mostCommonTag}
                          </span>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {cls.desc}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d131c] px-3.5 py-2.5 flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                <span>{t.guide.s3.tip}</span>
              </div>
            </div>
          )}

          {/* SECTION 4: TAB 3 — GAUGE BLOCK STACK (M88/1 & M88/2) */}
          {section === 3 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                    {t.guide.s4.heading}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 mt-1">
                    {t.guide.s4.intro}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleJump('gaugeBlocks')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/30 hover:bg-sky-500/20 transition-colors cursor-pointer shrink-0"
                >
                  <ExternalLink className="w-3 h-3" />
                  {t.guide.openTabBtn}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-sky-500/35 bg-sky-500/8 p-3.5 space-y-1.5">
                  <div className="font-mono-tech text-xs sm:text-sm font-bold text-sky-700 dark:text-sky-300">
                    {t.guide.s4.m1Title}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {t.guide.s4.m1Desc}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-[#0d131c] p-3.5 space-y-1.5">
                  <div className="font-mono-tech text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                    {t.guide.s4.m2Title}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {t.guide.s4.m2Desc}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0d131c] p-3.5 space-y-1.5">
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {t.guide.s4.quickFillTitle}
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {t.guide.s4.quickFillDesc}
                </p>
              </div>

              <div className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 flex items-start gap-2 text-xs text-emerald-800 dark:text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{t.guide.s4.metrologyTip}</span>
              </div>
            </div>
          )}

          {/* SECTION 5: TAB 4 — GD&T 3D VISUALIZER (ALL 14 SYMBOLS) */}
          {section === 4 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                    {t.guide.s5.heading}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 mt-1">
                    {t.guide.s5.intro}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleJump('gdt3d')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/30 hover:bg-sky-500/20 transition-colors cursor-pointer shrink-0"
                >
                  <ExternalLink className="w-3 h-3" />
                  {t.guide.openTabBtn}
                </button>
              </div>

              {/* 5 GD&T Groups Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {t.guide.s5.groups.map((grp) => (
                  <div
                    key={grp.name}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0d131c] p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {grp.name}
                      </span>
                      <span className="font-mono-tech text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                        {grp.datum}
                      </span>
                    </div>
                    <div className="font-mono-tech text-base font-bold text-sky-600 dark:text-cyan-400 tracking-wider">
                      {grp.symbols}
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                      {grp.desc}
                    </p>
                  </div>
                ))}
              </div>

              {/* 3D Controls & Exaggeration Note */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0d131c] p-3.5 space-y-2">
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {t.guide.s5.controlsTitle}
                </div>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                  {t.guide.s5.controlsList.map((line, i) => (
                    <li key={i} className="leading-relaxed">
                      {line}
                    </li>
                  ))}
                </ul>
                <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 flex items-start gap-2 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{t.guide.s5.exaggerationNote}</span>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 6: TAB 5 — KEYS & SPLINES */}
          {section === 5 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                    {t.guide.s6.heading}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 mt-1">
                    {t.guide.s6.intro}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleJump('keysSplines')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/30 hover:bg-sky-500/20 transition-colors cursor-pointer shrink-0"
                >
                  <ExternalLink className="w-3 h-3" />
                  {t.guide.openTabBtn}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 p-3.5 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300">
                    <KeyRound className="w-4 h-4 shrink-0" />
                    {t.guide.s6.keyTitle}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {t.guide.s6.keyDesc}
                  </p>
                </div>
                <div className="rounded-xl border border-sky-500/30 bg-sky-500/8 p-3.5 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-sky-800 dark:text-sky-300">
                    <Cog className="w-4 h-4 shrink-0" />
                    {t.guide.s6.splineTitle}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {t.guide.s6.splineDesc}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 flex items-start gap-2 text-xs text-emerald-800 dark:text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{t.guide.s6.centeringTip}</span>
              </div>
            </div>
          )}

          {/* SECTION 7: TAB 6 — CYLINDRICAL GEAR TOLERANCES */}
          {section === 6 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                    {t.guide.s7.heading}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 mt-1">
                    {t.guide.s7.intro}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleJump('gears')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/30 hover:bg-sky-500/20 transition-colors cursor-pointer shrink-0"
                >
                  <ExternalLink className="w-3 h-3" />
                  {t.guide.openTabBtn}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {t.guide.s7.norms.map((norm) => (
                  <div
                    key={norm.title}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0d131c] p-3 space-y-1"
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {norm.title}
                    </div>
                    <p className="text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-400">
                      {norm.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-800 dark:text-amber-200">
                <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>{t.guide.s7.ruleTip}</span>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Modal Footer */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#0d131c] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-600 accent-sky-600 w-3.5 h-3.5 cursor-pointer"
            />
            <span>{t.guide.dontShowAgain}</span>
          </label>

          <div className="flex items-center gap-2 ml-auto">
            {section > 0 && (
              <button
                type="button"
                onClick={() => setSection((s) => (s - 1) as 0 | 1 | 2 | 3 | 4 | 5 | 6)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111722] text-slate-700 dark:text-slate-200 hover:border-sky-500 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {t.guide.prevBtn}
              </button>
            )}
            {section < 6 && (
              <button
                type="button"
                onClick={() => setSection((s) => (s + 1) as 0 | 1 | 2 | 3 | 4 | 5 | 6)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 transition-colors cursor-pointer"
              >
                {t.guide.nextBtn}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white shadow-sm transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {t.guide.startUsingBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
