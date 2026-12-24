import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  BookOpenCheck,
  CheckCircle2,
  Download,
  FileDiff,
  RotateCcw,
  Scale,
} from 'lucide-react';
import { getUiStrings } from '../i18n/translations';
import type { ExamSessionRecord, Locale, UserRole } from '../types/exam';
import {
  activityEventsToCsv,
  type ActivityFilterCategory,
  filterActivityEvents,
  formatActivityDetail,
  formatActivityLabel,
  isIntegrityWarningEvent,
  summarizeActivityLogs,
} from '../utils/activityLog';
import { computeDiffSegments, computeRevisionMetrics, formatSeconds } from '../utils/examMetrics';

interface EvaluationReportProps {
  locale: Locale;
  record: ExamSessionRecord;
  userRole: UserRole;
  onSaveTeacherComment: (recordId: string, comment: string) => void;
  onStartNewExam: () => void;
  onOpenArchive: () => void;
}

type ReportTab = 'dimensions' | 'upgrades' | 'fulltext' | 'activity';

export function EvaluationReport({
  locale,
  record,
  userRole,
  onSaveTeacherComment,
  onStartNewExam,
  onOpenArchive,
}: EvaluationReportProps) {
  const t = getUiStrings(locale);
  const [activeTab, setActiveTab] = useState<ReportTab>('dimensions');
  const [textViewMode, setTextViewMode] = useState<'diff' | 'split'>('diff');
  const [activityFilter, setActivityFilter] = useState<ActivityFilterCategory>('all');
  const [commentDraft, setCommentDraft] = useState(record.teacherComment ?? '');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setCommentDraft(record.teacherComment ?? '');
    setSavedNotice(false);
  }, [record.id, record.teacherComment]);

  const { report } = record;
  const { stage1, stage2, comparison } = report;

  const revisionMetrics = useMemo(
    () => computeRevisionMetrics(record.stage1Essay, record.stage2Essay),
    [record.stage1Essay, record.stage2Essay],
  );

  const diffSegments = useMemo(
    () => computeDiffSegments(record.stage1Essay, record.stage2Essay),
    [record.stage1Essay, record.stage2Essay],
  );

  const activityEvents = record.activityLogs ?? [];
  const activityStats = useMemo(
    () => summarizeActivityLogs(activityEvents),
    [activityEvents],
  );
  const filteredActivityEvents = useMemo(
    () => filterActivityEvents(activityEvents, activityFilter),
    [activityEvents, activityFilter],
  );

  const handleExportActivityCsv = () => {
    const csv = activityEventsToCsv(activityEvents, locale);
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `exam-activity-${record.id}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const deltaSign = comparison.scoreDelta > 0 ? '+' : '';
  const deltaText = `${deltaSign}${comparison.scoreDelta}`;

  const handleSaveComment = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveTeacherComment(record.id, commentDraft);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-slate-500 mb-1">
            {record.studentName || t.anonymousStudent} · {record.examName} · {record.scaleLabel}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {t.reportTitlePrefix}
            {record.promptTitle}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenArchive}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.backToListBtn}</span>
          </button>
          <button
            type="button"
            onClick={onStartNewExam}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{userRole === 'teacher' ? t.backToTeacherBtn : t.practiceAgainBtn}</span>
          </button>
        </div>
      </div>

      {/* Top 3-Column Dual Scorecards */}
      <section aria-label={t.overviewAria} className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-baseline justify-between mb-2.5">
            <span className="text-xs font-semibold text-amber-800">{t.cardStage1Header}</span>
            <span className="text-xs font-mono text-slate-500">CEFR {stage1.cefrLevel}</span>
          </div>
          <div className="flex items-baseline gap-2 mb-3">
            <span className="font-mono text-3xl font-semibold text-slate-900 tabular-nums">
              {stage1.totalScore}
            </span>
            <span className="text-xs text-slate-400 font-mono tabular-nums">/ {record.maxScore}</span>
          </div>
          <div className="text-xs text-slate-500 font-mono tabular-nums border-t border-slate-100 pt-2.5 mb-2">
            {t.durationAndWords(formatSeconds(record.stage1DurationSec), record.stage1WordCount)}
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">{stage1.summary}</p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-baseline justify-between mb-2.5">
            <span className="text-xs font-semibold text-emerald-800">{t.cardStage2Header}</span>
            <span className="text-xs font-mono text-slate-500">CEFR {stage2.cefrLevel}</span>
          </div>
          <div className="flex items-baseline gap-2.5 mb-3">
            <span className="font-mono text-3xl font-semibold text-slate-900 tabular-nums">
              {stage2.totalScore}
            </span>
            <span className="text-xs text-slate-400 font-mono tabular-nums">/ {record.maxScore}</span>
            <span
              className={`text-xs font-mono font-semibold tabular-nums ${
                comparison.scoreDelta > 0
                  ? 'text-emerald-700'
                  : comparison.scoreDelta < 0
                    ? 'text-red-700'
                    : 'text-slate-500'
              }`}
            >
              ({deltaText})
            </span>
          </div>
          <div className="text-xs text-slate-500 font-mono tabular-nums border-t border-slate-100 pt-2.5 mb-2">
            {t.durationWordsAndAi(
              formatSeconds(record.stage2DurationSec),
              record.stage2WordCount,
              record.aiLogs.length,
            )}
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">{stage2.summary}</p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-baseline justify-between mb-2.5">
            <span className="text-xs font-semibold text-blue-700">{t.cardDependencyHeader}</span>
            <span className="text-xs font-medium text-slate-700">{comparison.usageStyleLabel}</span>
          </div>
          <div className="mb-3">
            <div className="flex items-baseline justify-between text-xs mb-1">
              <span className="text-slate-600">{t.dependencyLabel}</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {comparison.dependencyIndex}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-blue-700"
                style={{ width: `${Math.min(100, Math.max(4, comparison.dependencyIndex))}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-slate-400 mt-1 font-mono tabular-nums">
              <span>{t.retainedLabel(Math.round(revisionMetrics.retainedRatio * 100))}</span>
              <span>{t.revisionRatePctLabel(Math.round(revisionMetrics.revisionRate * 100))}</span>
            </div>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">{comparison.usageAnalysis}</p>
        </article>
      </section>

      {/* Teacher Review Box */}
      {(userRole === 'teacher' || Boolean(record.teacherComment?.trim())) && (
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-900">{t.teacherFeedbackTitle}</h2>
            {record.teacherReviewedAt && (
              <span className="text-[11px] font-mono text-slate-400">
                {t.reviewedOnLabel(
                  new Date(record.teacherReviewedAt).toLocaleDateString(
                    locale === 'en' ? 'en-US' : 'zh-CN',
                  ),
                )}
              </span>
            )}
          </div>

          {userRole === 'teacher' ? (
            <form onSubmit={handleSaveComment} className="space-y-3">
              <textarea
                aria-label={t.teacherFeedbackAria}
                rows={2}
                value={commentDraft}
                onChange={(e) => setCommentDraft(e.target.value)}
                placeholder={t.teacherFeedbackPlaceholder}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
              />
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  {t.saveFeedbackBtn}
                </button>
                {savedNotice && (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.savedFeedbackNotice}</span>
                  </span>
                )}
              </div>
            </form>
          ) : (
            <p className="text-xs text-slate-700 leading-relaxed">{record.teacherComment}</p>
          )}
        </section>
      )}

      {/* Tabs */}
      <div
        className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1 w-fit"
        role="tablist"
        aria-label={t.reportTabsAria}
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'dimensions'}
          onClick={() => setActiveTab('dimensions')}
          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'dimensions' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          <Scale className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.tabDimensions}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'upgrades'}
          onClick={() => setActiveTab('upgrades')}
          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'upgrades' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.tabUpgrades}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'fulltext'}
          onClick={() => setActiveTab('fulltext')}
          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'fulltext' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          <FileDiff className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.tabFulltext}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'activity'}
          onClick={() => setActiveTab('activity')}
          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'activity' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          <Activity className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.tabActivity(activityEvents.length)}</span>
        </button>
      </div>

      {/* Tab 1 */}
      {activeTab === 'dimensions' && (
        <div className="space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h2 className="text-sm font-semibold text-slate-900">{t.fourDimComparisonTitle}</h2>
              <div className="flex items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-slate-400 inline-block" aria-hidden="true" />
                  <span>{t.legendClosedBook}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-blue-700 inline-block" aria-hidden="true" />
                  <span>{t.legendAssisted}</span>
                </span>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {stage1.dimensions.map((d1, idx) => {
                const d2 =
                  stage2.dimensions.find((item) => item.key === d1.key) ?? stage2.dimensions[idx];
                const max = d1.maxScore || record.maxScore || 9;
                const pct1 = Math.min(100, Math.round((d1.score / max) * 100));
                const pct2 = Math.min(100, Math.round(((d2?.score ?? d1.score) / max) * 100));
                const dimDelta = Number(((d2?.score ?? d1.score) - d1.score).toFixed(1));

                return (
                  <div key={d1.key} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-baseline justify-between gap-2 mb-2">
                      <h3 className="text-xs font-semibold text-slate-900">{d1.label}</h3>
                      <div className="font-mono text-xs tabular-nums flex items-center gap-2">
                        <span className="text-slate-600">{d1.score}</span>
                        <span className="text-slate-300">→</span>
                        <span className="text-blue-700 font-semibold">{d2?.score ?? d1.score}</span>
                        <span className={dimDelta > 0 ? 'text-emerald-700 font-semibold' : 'text-slate-400'}>
                          ({dimDelta > 0 ? `+${dimDelta}` : dimDelta})
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5 mb-2.5">
                      <div className="h-2 w-full rounded-xs bg-slate-100 overflow-hidden">
                        <div className="h-full bg-slate-400" style={{ width: `${pct1}%` }} />
                      </div>
                      <div className="h-2 w-full rounded-xs bg-slate-100 overflow-hidden">
                        <div className="h-full bg-blue-700" style={{ width: `${pct2}%` }} />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-600">
                      <div>
                        <span className="font-medium text-slate-800">{t.closedBookPrefix}</span>
                        {d1.comment}
                      </div>
                      <div>
                        <span className="font-medium text-blue-800">{t.assistedPrefix}</span>
                        {d2?.comment ?? t.noCommentFallback}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-xs font-semibold text-slate-900">
                {t.stage1StrengthsWeaknesses}
              </h3>
              <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
                {stage1.strengths.map((item, i) => (
                  <li key={`s1s-${i}`}>{item}</li>
                ))}
                {stage1.weaknesses.map((item, i) => (
                  <li key={`s1w-${i}`} className="text-amber-800">
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-xs font-semibold text-slate-900">
                {t.stage2StrengthsWeaknesses}
              </h3>
              <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
                {stage2.strengths.map((item, i) => (
                  <li key={`s2s-${i}`}>{item}</li>
                ))}
                {stage2.weaknesses.map((item, i) => (
                  <li key={`s2w-${i}`} className="text-amber-800">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}

      {/* Tab 2 */}
      {activeTab === 'upgrades' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">{t.keyUpgradesTitle}</h2>
            {comparison.keyImprovements.length === 0 ? (
              <p className="text-xs text-slate-500">{t.noUpgradesMsg}</p>
            ) : (
              <div className="space-y-4">
                {comparison.keyImprovements.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-2"
                  >
                    <div className="text-xs font-semibold text-blue-700">{item.category}</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <p className="rounded-md border border-slate-200 bg-white p-3 font-serif text-xs text-slate-700 leading-relaxed">
                        {item.beforeQuote}
                      </p>
                      <p className="rounded-md border border-emerald-200 bg-emerald-50/50 p-3 font-serif text-xs text-slate-900 leading-relaxed">
                        {item.afterQuote}
                      </p>
                    </div>
                    <p className="text-xs text-slate-600">{item.explanation}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <aside className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-900 mb-3.5">{t.studyPlanTitle}</h2>
            <ol className="space-y-3">
              {comparison.studyPlan.map((step, i) => (
                <li key={i} className="flex gap-2 text-xs text-slate-700 leading-relaxed">
                  <CheckCircle2 className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      )}

      {/* Tab 3 */}
      {activeTab === 'fulltext' && (
        <div className="space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5 mb-4">
              <h2 className="text-sm font-semibold text-slate-900">{t.fulltextCompareTitle}</h2>
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setTextViewMode('diff')}
                  className={`rounded-md px-2.5 py-1 font-medium ${
                    textViewMode === 'diff' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {t.diffViewBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setTextViewMode('split')}
                  className={`rounded-md px-2.5 py-1 font-medium ${
                    textViewMode === 'split' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {t.splitViewBtn}
                </button>
              </div>
            </div>

            {textViewMode === 'diff' ? (
              <div className="font-serif text-[15px] leading-[1.8] text-slate-800 whitespace-pre-wrap">
                {diffSegments.map((seg, idx) => {
                  if (seg.type === 'added') {
                    return (
                      <ins
                        key={idx}
                        className="bg-emerald-50 text-emerald-900 underline decoration-emerald-400 px-0.5 rounded-xs"
                      >
                        {seg.text}
                      </ins>
                    );
                  }
                  if (seg.type === 'removed') {
                    return (
                      <del
                        key={idx}
                        className="bg-red-50 text-red-700 line-through decoration-red-400 px-0.5 rounded-xs"
                      >
                        {seg.text}
                      </del>
                    );
                  }
                  return <span key={idx}>{seg.text}</span>;
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div>
                  <h3 className="text-xs font-semibold text-slate-700 mb-2">
                    {t.stage1DraftHeading(record.stage1WordCount)}
                  </h3>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 font-serif text-sm leading-relaxed text-slate-800 whitespace-pre-wrap">
                    {record.stage1Essay}
                  </div>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-blue-800 mb-2">
                    {t.stage2DraftHeading(record.stage2WordCount)}
                  </h3>
                  <div className="rounded-lg border border-slate-200 bg-white p-4 font-serif text-sm leading-relaxed text-slate-900 whitespace-pre-wrap">
                    {record.stage2Essay}
                  </div>
                </div>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-900 mb-3">
              {t.aiLogsHeading(record.aiLogs.length)}
            </h2>
            {record.aiLogs.length === 0 ? (
              <p className="text-xs text-slate-500">{t.noAiCallsMsg}</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {record.aiLogs.map((log, idx) => (
                  <div key={log.id} className="py-2.5 first:pt-0 last:pb-0 text-xs">
                    <div className="flex items-center justify-between font-medium text-slate-900">
                      <span>
                        {idx + 1}. {log.userQuery}
                      </span>
                      <span className="font-mono text-slate-500">{t.adoptedCount(log.appliedCount)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Tab 4: Exam Activity & Integrity Timeline */}
      {activeTab === 'activity' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <span className="text-xs text-slate-500 block">{t.activitySummaryTabSwitches}</span>
              <div className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${activityStats.tabSwitchCount > 0 ? 'text-amber-700' : 'text-slate-900'}`}>
                {activityStats.tabSwitchCount}
              </div>
              <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                {t.activitySummaryAwayTime(activityStats.totalAwaySec)}
              </span>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <span className="text-xs text-slate-500 block">{t.activitySummaryPasteBlocked}</span>
              <div className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${activityStats.pasteBlockedCount > 0 ? 'text-red-700' : 'text-slate-900'}`}>
                {activityStats.pasteBlockedCount}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <span className="text-xs text-slate-500 block">{t.activitySummaryAiOps}</span>
              <div className="mt-1 font-mono text-2xl font-semibold text-blue-700 tabular-nums">
                {activityStats.aiRequestCount}
              </div>
              <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                {t.activitySummaryAiApplied(activityStats.aiAppliedCount)}
              </span>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <span className="text-xs text-slate-500 block">{t.activitySummaryTotal}</span>
              <div className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {activityStats.totalEvents}
              </div>
            </div>
          </div>

          <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 text-xs">
                {(
                  [
                    ['all', t.activityFilterAll],
                    ['stage1', t.activityFilterStage1],
                    ['stage2', t.activityFilterStage2],
                    ['integrity', t.activityFilterIntegrity],
                    ['ai', t.activityFilterAi],
                  ] as Array<[ActivityFilterCategory, string]>
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActivityFilter(key)}
                    className={`rounded-md px-2.5 py-1 font-medium whitespace-nowrap ${
                      activityFilter === key ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {activityEvents.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportActivityCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.activityExportCsv}</span>
                </button>
              )}
            </div>

            {filteredActivityEvents.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">{t.activityEmpty}</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-medium text-slate-500">
                    <tr>
                      <th className="px-5 py-2.5 whitespace-nowrap">{t.activityColTime}</th>
                      <th className="px-4 py-2.5 whitespace-nowrap">{t.activityColStage}</th>
                      <th className="px-4 py-2.5 whitespace-nowrap">{t.activityColAction}</th>
                      <th className="px-4 py-2.5">{t.activityColDetail}</th>
                      <th className="px-5 py-2.5 text-right whitespace-nowrap">{t.activityColWords}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredActivityEvents.map((ev) => {
                      const isWarning = isIntegrityWarningEvent(ev.type);
                      return (
                        <tr key={ev.id} className={isWarning ? 'bg-amber-50/40' : ''}>
                          <td className="px-5 py-2.5 font-mono text-slate-500 tabular-nums whitespace-nowrap">
                            {formatSeconds(ev.elapsedSec)}
                          </td>
                          <td className="px-4 py-2.5 whitespace-nowrap">
                            <span
                              className={`font-medium ${
                                ev.stage === 'stage1' ? 'text-amber-800' : 'text-emerald-800'
                              }`}
                            >
                              {ev.stage === 'stage1' ? t.activityStage1Short : t.activityStage2Short}
                            </span>
                          </td>
                          <td
                            className={`px-4 py-2.5 font-medium whitespace-nowrap ${
                              isWarning ? 'text-red-700' : 'text-slate-900'
                            }`}
                          >
                            {formatActivityLabel(ev.type, locale)}
                          </td>
                          <td className="px-4 py-2.5 text-slate-600">
                            {formatActivityDetail(ev, locale) || '—'}
                          </td>
                          <td className="px-5 py-2.5 text-right font-mono text-slate-500 tabular-nums whitespace-nowrap">
                            {ev.wordCount ?? '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
