import React, { useState } from 'react';
import { Ruler, CornerDownRight, Compass, Info } from 'lucide-react';
import {
  ISO2768_ANGULAR_TABLE,
  ISO2768_CHAMFER_TABLE,
  ISO2768_LINEAR_TABLE,
  lookupAngularTolerance,
  lookupChamferTolerance,
  lookupLinearTolerance,
  type Iso2768Category,
  type Iso2768Class,
} from '../utils/iso2768Engine';
import type { Translations } from '../i18n/translations';

interface Iso2768TabProps {
  t: Translations;
}

const CLASSES: Iso2768Class[] = ['f', 'm', 'c', 'v'];

export const Iso2768Tab: React.FC<Iso2768TabProps> = ({ t }) => {
  const [category, setCategory] = useState<Iso2768Category>('linear');
  const [tolClass, setTolClass] = useState<Iso2768Class>('m');
  const [dimInput, setDimInput] = useState<string>('50');

  const parsedValue = Number.parseFloat(dimInput);
  const linearLookup = category === 'linear' ? lookupLinearTolerance(parsedValue, tolClass) : null;
  const chamferLookup = category === 'chamfer' ? lookupChamferTolerance(parsedValue, tolClass) : null;
  const angularLookup = category === 'angular' ? lookupAngularTolerance(parsedValue, tolClass) : null;

  const activeRowId =
    category === 'linear'
      ? linearLookup?.row?.id
      : category === 'chamfer'
        ? chamferLookup?.row?.id
        : angularLookup?.row?.id;

  const numericDeviation =
    category === 'linear'
      ? linearLookup?.deviationMm ?? null
      : category === 'chamfer'
        ? chamferLookup?.deviationMm ?? null
        : null;

  const isOutOfRange =
    category === 'linear'
      ? linearLookup?.outOfRange ?? true
      : category === 'chamfer'
        ? chamferLookup?.outOfRange ?? true
        : angularLookup?.outOfRange ?? true;

  const activeStepLabel =
    category === 'linear'
      ? linearLookup?.row?.label
      : category === 'chamfer'
        ? chamferLookup?.row?.label
        : angularLookup?.row?.label;

  const activeDisplayDeviation =
    category === 'angular'
      ? angularLookup?.deviationStr ?? null
      : numericDeviation !== null
        ? `±${numericDeviation} mm`
        : null;

  const inputLabel =
    category === 'linear'
      ? t.iso2768.dimensionInputLinear
      : category === 'chamfer'
        ? t.iso2768.dimensionInputChamfer
        : t.iso2768.dimensionInputAngular;

  return (
    <div className="space-y-5">
      {/* Header & Interactive Lookup Panel */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] p-4 sm:p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {t.iso2768.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.iso2768.subtitle}
            </p>
          </div>
          <span className="font-mono-tech text-[11px] font-semibold px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {t.iso2768.standardRef}
          </span>
        </div>

        {/* Category Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-4">
          <button
            type="button"
            onClick={() => {
              setCategory('linear');
              if (Number.parseFloat(dimInput) > 4000 || Number.isNaN(Number.parseFloat(dimInput))) {
                setDimInput('50');
              }
            }}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
              category === 'linear'
                ? 'bg-sky-500/12 border-sky-500 text-sky-700 dark:text-sky-300'
                : 'bg-slate-50 dark:bg-[#0d131c] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <Ruler className="w-4 h-4" />
            {t.iso2768.categoryLinear}
          </button>

          <button
            type="button"
            onClick={() => {
              setCategory('chamfer');
              setDimInput('2');
            }}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
              category === 'chamfer'
                ? 'bg-sky-500/12 border-sky-500 text-sky-700 dark:text-sky-300'
                : 'bg-slate-50 dark:bg-[#0d131c] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <CornerDownRight className="w-4 h-4" />
            {t.iso2768.categoryChamfer}
          </button>

          <button
            type="button"
            onClick={() => {
              setCategory('angular');
              setDimInput('35');
            }}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
              category === 'angular'
                ? 'bg-sky-500/12 border-sky-500 text-sky-700 dark:text-sky-300'
                : 'bg-slate-50 dark:bg-[#0d131c] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <Compass className="w-4 h-4" />
            {t.iso2768.categoryAngular}
          </button>
        </div>

        {/* Inputs + Result Readout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-4 items-stretch">
          <div className="lg:col-span-4 space-y-3">
            <div>
              <label
                htmlFor="iso2768-dim"
                className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
              >
                {inputLabel}
              </label>
              <div className="relative">
                <input
                  id="iso2768-dim"
                  type="number"
                  step="any"
                  min={0.1}
                  max={category === 'linear' ? 4000 : 10000}
                  value={dimInput}
                  onChange={(e) => setDimInput(e.target.value)}
                  className="font-mono-tech w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0b1018] px-3 py-2.5 pr-12 text-base font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500"
                />
                <span className="font-mono-tech absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                  mm
                </span>
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                {t.iso2768.toleranceClass}
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {CLASSES.map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setTolClass(cls)}
                    className={`font-mono-tech py-2 rounded-lg text-sm font-bold border transition-all cursor-pointer ${
                      tolClass === cls
                        ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                        : 'bg-slate-50 dark:bg-[#0d131c] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-sky-400'
                    }`}
                  >
                    {cls}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                <strong className="text-slate-700 dark:text-slate-200">
                  {t.iso2768.classes[tolClass].name}:
                </strong>{' '}
                {t.iso2768.classes[tolClass].desc}
              </p>
            </div>
          </div>

          {/* Live Readout Card */}
          <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#0c111a] p-4 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.iso2768.permissibleDeviation}
              </span>
              <span className="font-mono-tech text-xs px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {t.iso2768.calloutExample}: ISO 2768-{tolClass}
              </span>
            </div>

            <div className="my-4">
              {isOutOfRange ? (
                <p className="text-sm font-semibold text-amber-600 dark:text-amber-400">
                  {t.iso2768.outOfRange}
                </p>
              ) : activeDisplayDeviation === null ? (
                <p className="text-sm font-semibold text-amber-600 dark:text-amber-400">
                  {t.iso2768.notApplicable}
                </p>
              ) : (
                <div className="flex flex-wrap items-baseline gap-4">
                  <span className="font-mono-tech text-3xl sm:text-4xl font-bold text-sky-600 dark:text-sky-400">
                    {activeDisplayDeviation}
                  </span>
                  {activeStepLabel && (
                    <span className="font-mono-tech text-xs text-slate-500 dark:text-slate-400">
                      ({t.iso2768.activeRange}: {activeStepLabel})
                    </span>
                  )}
                </div>
              )}
            </div>

            {numericDeviation !== null && !isOutOfRange && Number.isFinite(parsedValue) && (
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                    {t.iso2768.minLimit}
                  </span>
                  <span className="font-mono-tech text-sm font-bold text-slate-900 dark:text-slate-100">
                    {(parsedValue - numericDeviation).toFixed(3)} mm
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                    {t.iso2768.maxLimit}
                  </span>
                  <span className="font-mono-tech text-sm font-bold text-slate-900 dark:text-slate-100">
                    {(parsedValue + numericDeviation).toFixed(3)} mm
                  </span>
                </div>
              </div>
            )}

            <div className="flex items-start gap-2 mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-sky-500" />
              <span>{t.iso2768.noteText}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reference Matrix Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111722] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d131c] text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 font-semibold">
                  {category === 'angular' ? t.iso2768.tableAngularHeader : t.iso2768.tableRangeHeader}
                </th>
                {CLASSES.map((cls) => (
                  <th
                    key={cls}
                    className={`py-3 px-4 font-mono-tech font-bold text-center normal-case text-xs ${
                      tolClass === cls ? 'text-sky-600 dark:text-sky-400 bg-sky-500/8' : ''
                    }`}
                  >
                    {cls}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80 text-xs font-mono-tech">
              {(category === 'linear'
                ? ISO2768_LINEAR_TABLE
                : category === 'chamfer'
                  ? ISO2768_CHAMFER_TABLE
                  : ISO2768_ANGULAR_TABLE
              ).map((row) => {
                const isActiveRow = row.id === activeRowId;
                return (
                  <tr
                    key={row.id}
                    className={
                      isActiveRow
                        ? 'bg-sky-500/10 dark:bg-sky-500/12'
                        : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/30'
                    }
                  >
                    <td className="py-2.5 px-4 font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {row.label}
                    </td>
                    {CLASSES.map((cls) => {
                      const val = row[cls];
                      const isActiveCell = isActiveRow && tolClass === cls;
                      const text =
                        val === null
                          ? '—'
                          : typeof val === 'number'
                            ? `±${val}`
                            : val;
                      return (
                        <td
                          key={cls}
                          className={`py-2.5 px-4 text-center whitespace-nowrap ${
                            isActiveCell
                              ? 'font-bold text-sky-700 dark:text-sky-300 bg-sky-500/15 ring-1 ring-inset ring-sky-500/50'
                              : tolClass === cls
                                ? 'bg-sky-500/5 text-slate-800 dark:text-slate-200'
                                : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {text}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
