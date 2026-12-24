import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Send } from 'lucide-react';
import { getUiStrings } from '../i18n/translations';
import type {
  ExamPreset,
  ExamPresetId,
  ExamSessionRecord,
  Locale,
  PublishedExamTask,
} from '../types/exam';
import { computeClassStats } from '../utils/examMetrics';
import { summarizeActivityLogs } from '../utils/activityLog';

interface TeacherDashboardProps {
  locale: Locale;
  presets: ExamPreset[];
  records: ExamSessionRecord[];
  publishedTask: PublishedExamTask | null;
  onPublishTask: (task: PublishedExamTask) => void;
  onInspectSubmission: (record: ExamSessionRecord) => void;
}

const DEFAULT_TASK_TITLE_ZH = 'AI 时代大学通识教育价值';
const DEFAULT_TASK_TITLE_EN = 'Liberal Arts Value in the AI Era';

export function TeacherDashboard({
  locale,
  presets,
  records,
  publishedTask,
  onPublishTask,
  onInspectSubmission,
}: TeacherDashboardProps) {
  const t = getUiStrings(locale);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'reviewed'>('all');

  const [presetId, setPresetId] = useState<ExamPresetId>(
    publishedTask?.presetId ?? 'ielts_task2',
  );
  const [title, setTitle] = useState(
    publishedTask?.title ?? (locale === 'en' ? DEFAULT_TASK_TITLE_EN : DEFAULT_TASK_TITLE_ZH),
  );
  const [promptText, setPromptText] = useState(
    publishedTask?.promptText ??
      'Some argue that universities should focus primarily on career-ready skills rather than broad humanities education in an AI-driven economy. To what extent do you agree or disagree?',
  );
  const [targetWords, setTargetWords] = useState(publishedTask?.targetWords ?? 250);
  const [stage1Minutes, setStage1Minutes] = useState(publishedTask?.stage1Minutes ?? 25);
  const [stage2Minutes, setStage2Minutes] = useState(publishedTask?.stage2Minutes ?? 15);
  const [strictNoPaste, setStrictNoPaste] = useState(publishedTask?.strictNoPaste ?? true);
  const [justPublished, setJustPublished] = useState(false);

  useEffect(() => {
    setTitle((prev) => {
      if (prev === DEFAULT_TASK_TITLE_ZH && locale === 'en') return DEFAULT_TASK_TITLE_EN;
      if (prev === DEFAULT_TASK_TITLE_EN && locale === 'zh') return DEFAULT_TASK_TITLE_ZH;
      return prev;
    });
  }, [locale]);

  const handleSelectPreset = (nextId: ExamPresetId) => {
    setPresetId(nextId);
    const preset = presets.find((p) => p.id === nextId);
    if (preset) {
      setTargetWords(preset.targetWords);
      setStage1Minutes(preset.recommendedStage1Min);
      setStage2Minutes(preset.recommendedStage2Min);
    }
  };

  const stats = useMemo(() => computeClassStats(records), [records]);

  const filteredRecords = useMemo(() => {
    if (filterStatus === 'reviewed') {
      return records.filter((r) => Boolean(r.teacherComment?.trim()));
    }
    if (filterStatus === 'pending') {
      return records.filter((r) => !r.teacherComment?.trim());
    }
    return records;
  }, [records, filterStatus]);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (promptText.trim().length < 12) return;
    onPublishTask({
      id: `task-${Date.now()}`,
      presetId,
      title: title.trim() || t.defaultTaskTitle,
      promptText: promptText.trim(),
      targetWords,
      stage1Minutes,
      stage2Minutes,
      strictNoPaste,
      publishedAt: new Date().toISOString(),
    });
    setJustPublished(true);
    setTimeout(() => setJustPublished(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/80 pb-5">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
          {t.teacherTitle}
        </h1>
      </div>

      {/* 4-Column Class KPI Strip */}
      <section aria-label={t.classStatsAria} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <span className="text-xs text-slate-500 block">{t.kpiTotalReviewed}</span>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {stats.totalSubmissions}{' '}
            <span className="text-sm font-normal text-slate-400">
              {t.kpiReviewedSuffix(stats.reviewedCount)}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <span className="text-xs text-slate-500 block">{t.kpiAvgStage1}</span>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {stats.avgStage1Pct}%
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <span className="text-xs text-slate-500 block">{t.kpiAvgStage2}</span>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-blue-700 tabular-nums">
            {stats.avgStage2Pct}%{' '}
            <span className="text-xs text-emerald-700">
              ({stats.avgDeltaPct >= 0 ? `+${stats.avgDeltaPct}%` : `${stats.avgDeltaPct}%`})
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <span className="text-xs text-slate-500 block">{t.kpiAvgDependency}</span>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {stats.avgDependencyIndex}%
          </div>
        </div>
      </section>

      {/* Two-Column Teacher Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Student Submissions Review List (7 cols) */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">{t.submissionsTitle}</h2>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-xs">
              <button
                type="button"
                onClick={() => setFilterStatus('all')}
                className={`rounded-md px-2.5 py-1 font-medium whitespace-nowrap ${
                  filterStatus === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                {t.filterAll(records.length)}
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus('pending')}
                className={`rounded-md px-2.5 py-1 font-medium whitespace-nowrap ${
                  filterStatus === 'pending'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                {t.filterPending}
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus('reviewed')}
                className={`rounded-md px-2.5 py-1 font-medium whitespace-nowrap ${
                  filterStatus === 'reviewed'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                {t.filterReviewed}
              </button>
            </div>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">{t.emptyFilteredSubmissions}</div>
          ) : (
            <div className="divide-y divide-slate-200">
              {filteredRecords.map((rec) => {
                const delta = rec.report.comparison.scoreDelta;
                const reviewed = Boolean(rec.teacherComment?.trim());
                const actStats = summarizeActivityLogs(rec.activityLogs ?? []);
                const integrityNote = t.activityIntegrityBadge(
                  actStats.tabSwitchCount,
                  actStats.pasteBlockedCount,
                );
                return (
                  <div
                    key={rec.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <strong className="text-slate-900 font-semibold">
                          {rec.studentName || t.anonymousStudent}
                        </strong>
                        <span aria-hidden="true">·</span>
                        <span>{rec.examName}</span>
                        <span aria-hidden="true">·</span>
                        <span className={reviewed ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
                          {reviewed ? t.statusReviewed : t.statusPending}
                        </span>
                      </div>

                      <div className="text-sm font-medium text-slate-900">{rec.promptTitle}</div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 font-mono tabular-nums">
                        <span>
                          {t.submissionStats(
                            rec.stage1WordCount,
                            rec.stage2WordCount,
                            rec.aiLogs.length,
                            rec.report.comparison.dependencyIndex,
                          )}
                        </span>
                        {integrityNote && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-amber-700 font-medium">{integrityNote}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right font-mono tabular-nums">
                        <div className="text-sm font-semibold text-slate-900">
                          {rec.report.stage1.totalScore} → {rec.report.stage2.totalScore}
                        </div>
                        <div className="text-[11px] text-emerald-700">{t.scoreUnit(delta)}</div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onInspectSubmission(rec)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-blue-700 hover:text-blue-700 transition-colors whitespace-nowrap"
                      >
                        <span>{reviewed ? t.viewFeedbackBtn : t.reviewCompareBtn}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Publish Exam Task with Sliders (Teacher Only, 5 cols) */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4">
            <h2 className="text-sm font-semibold text-slate-900">{t.publishFormTitle}</h2>
            {publishedTask && (
              <span className="text-[11px] text-emerald-700 font-medium">
                {t.publishedCountBadge}
              </span>
            )}
          </div>

          <form onSubmit={handlePublish} className="space-y-4">
            <div>
              <label htmlFor="teacher-preset" className="block text-xs font-medium text-slate-700 mb-1">
                {t.examTypeLabel}
              </label>
              <select
                id="teacher-preset"
                value={presetId}
                onChange={(e) => handleSelectPreset(e.target.value as ExamPresetId)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
              >
                {presets.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.shortName} ({p.scaleLabel})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="teacher-title" className="block text-xs font-medium text-slate-700 mb-1">
                {t.taskTitleLabel}
              </label>
              <input
                id="teacher-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="teacher-prompt" className="block text-xs font-medium text-slate-700 mb-1">
                {t.promptEnglishLabel}
              </label>
              <textarea
                id="teacher-prompt"
                rows={3}
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            {/* Slider Controls (Teacher Only) */}
            <div className="space-y-3 pt-1">
              <div>
                <label
                  htmlFor="teacher-words"
                  className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1"
                >
                  <span>{t.targetWordsShort}</span>
                  <span className="font-mono tabular-nums text-slate-900">
                    {t.wordsUnit(targetWords)}
                  </span>
                </label>
                <input
                  id="teacher-words"
                  type="range"
                  min={100}
                  max={500}
                  step={10}
                  value={targetWords}
                  onChange={(e) => setTargetWords(Number(e.target.value))}
                  className="w-full accent-blue-700"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="teacher-s1"
                    className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1"
                  >
                    <span>{t.closedBookMinLabel}</span>
                    <span className="font-mono tabular-nums text-slate-900">
                      {t.minutesUnit(stage1Minutes)}
                    </span>
                  </label>
                  <input
                    id="teacher-s1"
                    type="range"
                    min={5}
                    max={45}
                    step={1}
                    value={stage1Minutes}
                    onChange={(e) => setStage1Minutes(Number(e.target.value))}
                    className="w-full accent-blue-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="teacher-s2"
                    className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1"
                  >
                    <span>{t.aiAssistMinLabel}</span>
                    <span className="font-mono tabular-nums text-slate-900">
                      {t.minutesUnit(stage2Minutes)}
                    </span>
                  </label>
                  <input
                    id="teacher-s2"
                    type="range"
                    min={5}
                    max={30}
                    step={1}
                    value={stage2Minutes}
                    onChange={(e) => setStage2Minutes(Number(e.target.value))}
                    className="w-full accent-blue-700"
                  />
                </div>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={strictNoPaste}
                onChange={(e) => setStrictNoPaste(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-700"
              />
              <span>{t.teacherStrictLabel}</span>
            </label>

            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="submit"
                disabled={promptText.trim().length < 12}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:bg-slate-300 transition-colors whitespace-nowrap"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.publishBtn}</span>
              </button>

              {justPublished && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.publishedNotice}</span>
                </span>
              )}
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
