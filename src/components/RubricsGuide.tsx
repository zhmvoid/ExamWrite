import { getUiStrings } from '../i18n/translations';
import type { ExamPreset, Locale } from '../types/exam';

interface RubricsGuideProps {
  locale: Locale;
  presets: ExamPreset[];
  onStartExam: () => void;
}

export function RubricsGuide({ locale, presets, onStartExam }: RubricsGuideProps) {
  const t = getUiStrings(locale);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {t.rubricsTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t.rubricsSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={onStartExam}
          className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
        >
          {t.ctaStartExam}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {presets
          .filter((p) => p.id !== 'custom')
          .map((preset) => (
            <section key={preset.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-baseline justify-between border-b border-slate-100 pb-3 mb-3.5">
                <h2 className="text-sm font-semibold text-slate-900">{preset.name}</h2>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  {t.rubricsMeta(preset.scaleLabel, preset.targetWords)}
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {preset.dimensions.map((dim) => (
                  <div key={dim.key} className="py-2 first:pt-0 last:pb-0">
                    <div className="flex items-baseline justify-between gap-2 text-xs font-semibold text-slate-800">
                      <span>{dim.label}</span>
                      {locale === 'zh' && (
                        <span className="text-[11px] text-slate-400 font-normal">
                          {dim.englishLabel}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">{dim.description}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}
      </div>
    </div>
  );
}
