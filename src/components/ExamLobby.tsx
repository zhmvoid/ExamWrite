import { ArrowRight, BookOpenCheck, FileText, Lock, Unlock } from 'lucide-react';
import { getUiStrings } from '../i18n/translations';
import type { ExamPreset, ExamPresetId, Locale, PublishedExamTask } from '../types/exam';

interface ExamLobbyProps {
  locale: Locale;
  presets: ExamPreset[];
  selectedPresetId: ExamPresetId;
  selectedPromptId: string;
  studentName: string;
  customTitle: string;
  customPromptText: string;
  publishedTask: PublishedExamTask | null;
  onChangeStudentName: (val: string) => void;
  onSelectPreset: (id: ExamPresetId) => void;
  onSelectPrompt: (promptId: string) => void;
  onChangeCustomTitle: (val: string) => void;
  onChangeCustomPromptText: (val: string) => void;
  onStartExam: () => void;
  onStartPublishedTask: (task: PublishedExamTask) => void;
  onOpenSampleReport: () => void;
}

export function ExamLobby({
  locale,
  presets,
  selectedPresetId,
  selectedPromptId,
  studentName,
  customTitle,
  customPromptText,
  publishedTask,
  onChangeStudentName,
  onSelectPreset,
  onSelectPrompt,
  onChangeCustomTitle,
  onChangeCustomPromptText,
  onStartExam,
  onStartPublishedTask,
  onOpenSampleReport,
}: ExamLobbyProps) {
  const t = getUiStrings(locale);
  const activePreset = presets.find((p) => p.id === selectedPresetId) ?? presets[0];
  const isCustom = activePreset.id === 'custom';
  const activePrompt =
    activePreset.prompts.find((item) => item.id === selectedPromptId) ?? activePreset.prompts[0];

  const canStart = !isCustom || customPromptText.trim().length >= 12;

  return (
    <div className="space-y-6">
      {/* Compact Header */}
      <section className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          {t.lobbyTitle}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{t.lobbySubtitle}</p>
      </section>

      {/* Highlighted 3-Stage Workflow Strip */}
      <section
        aria-label={t.lobbyTitle}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <div className="rounded-xl border border-amber-200/80 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 mb-1.5">
            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.step1Label}</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">{t.step1Desc}</p>
        </div>

        <div className="rounded-xl border border-emerald-200/80 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 mb-1.5">
            <Unlock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.step2Label}</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">{t.step2Desc}</p>
        </div>

        <div className="rounded-xl border border-blue-200/80 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-800 mb-1.5">
            <BookOpenCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.step3Label}</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">{t.step3Desc}</p>
        </div>
      </section>

      {/* Teacher Published Task Callout */}
      {publishedTask && (
        <section className="rounded-xl border border-blue-200 bg-blue-50/70 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <div className="text-xs font-semibold text-blue-800">
              {t.publishedTaskPrefix} · {publishedTask.title}
            </div>
            <p className="text-xs text-slate-700 font-mono tabular-nums">
              {t.publishedTaskMeta(
                publishedTask.targetWords,
                publishedTask.stage1Minutes,
                publishedTask.stage2Minutes,
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onStartPublishedTask(publishedTask)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
          >
            <span>{t.enterPublishedTask}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* Main Two-Column Exam Selection (Zero Sliders in Student View) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Exam & Prompt Picker (8 cols) */}
        <section className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 mb-5">
            <div className="text-sm font-semibold text-slate-900">
              {t.examConfigTitle} ·{' '}
              <span className="text-slate-500 font-normal">
                {activePreset.name} ({activePreset.scaleLabel})
              </span>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="student-name-input" className="text-xs text-slate-600 shrink-0">
                {t.studentNameLabel}
              </label>
              <input
                id="student-name-input"
                type="text"
                value={studentName}
                onChange={(e) => onChangeStudentName(e.target.value)}
                placeholder={t.studentNamePlaceholder}
                className="w-32 rounded-md border border-slate-300 px-2.5 py-1 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Exam Preset Tabs */}
          <div className="mb-5">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label={t.examPresetTablistAria}>
              {presets.map((preset) => {
                const active = preset.id === activePreset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onSelectPreset(preset.id)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {preset.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Prompt Selector or Custom */}
          {!isCustom ? (
            <div className="mb-5 space-y-3">
              <select
                aria-label={t.selectPromptAria}
                value={activePrompt?.id ?? ''}
                onChange={(e) => onSelectPrompt(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              >
                {activePreset.prompts.map((item) => (
                  <option key={item.id} value={item.id}>
                    [{item.topicTag}] {item.title}
                  </option>
                ))}
              </select>

              {activePrompt && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <p className="font-serif text-sm sm:text-[15px] text-slate-900 leading-relaxed">
                    {activePrompt.promptText}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="mb-5 space-y-3">
              <input
                aria-label={t.customTitleAria}
                type="text"
                value={customTitle}
                onChange={(e) => onChangeCustomTitle(e.target.value)}
                placeholder={t.customTitlePlaceholder}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
              />
              <textarea
                aria-label={t.customPromptAria}
                rows={3}
                value={customPromptText}
                onChange={(e) => onChangeCustomPromptText(e.target.value)}
                placeholder={t.customPromptPlaceholder}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>
          )}

          {/* Standard Flow Summary + Primary Start Action */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {t.presetStandardMeta(
                activePreset.recommendedStage1Min,
                activePreset.recommendedStage2Min,
                activePreset.targetWords,
              )}
            </span>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={onOpenSampleReport}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-blue-700 whitespace-nowrap"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.sampleReportBtn}</span>
              </button>

              <button
                type="button"
                disabled={!canStart}
                onClick={onStartExam}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t.startStage1Btn}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* Right: Compact Rubric Card (4 cols) */}
        <aside className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-baseline justify-between border-b border-slate-100 pb-3 mb-3">
            <h2 className="text-sm font-semibold text-slate-900">{t.rubricDimensionsHeading}</h2>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {t.targetWordsBadge(activePreset.targetWords)}
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {activePreset.dimensions.map((dim) => (
              <div key={dim.key} className="py-2.5 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-2 text-xs font-medium text-slate-800">
                  <span>{dim.label}</span>
                  {locale === 'zh' && (
                    <span className="text-[11px] text-slate-400 text-right">{dim.englishLabel}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
