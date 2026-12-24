import { ArrowRight, Trash2 } from 'lucide-react';
import { getUiStrings } from '../i18n/translations';
import type { ExamSessionRecord, Locale } from '../types/exam';
import { formatSeconds } from '../utils/examMetrics';

interface HistoryArchiveProps {
  locale: Locale;
  records: ExamSessionRecord[];
  onViewRecord: (record: ExamSessionRecord) => void;
  onDeleteRecord: (id: string) => void;
  onStartNewExam: () => void;
}

export function HistoryArchive({
  locale,
  records,
  onViewRecord,
  onDeleteRecord,
  onStartNewExam,
}: HistoryArchiveProps) {
  const t = getUiStrings(locale);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {t.archiveTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t.archiveSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={onStartNewExam}
          className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
        >
          {t.startNewExamBtn}
        </button>
      </div>

      {records.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-800">{t.emptyArchive}</p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden divide-y divide-slate-200">
          {records.map((rec) => {
            const delta = rec.report.comparison.scoreDelta;
            const deltaText = `${delta > 0 ? '+' : ''}${delta}`;
            return (
              <div
                key={rec.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 hover:bg-slate-50/60 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <strong className="text-slate-800 font-medium">
                      {rec.studentName || t.anonymousStudent}
                    </strong>
                    <span aria-hidden="true">·</span>
                    <span>{rec.examName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {new Date(rec.createdAt).toLocaleDateString(
                        locale === 'en' ? 'en-US' : 'zh-CN',
                      )}
                    </span>
                    {rec.teacherComment && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-700 font-medium">{t.hasTeacherFeedbackTag}</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-base font-semibold text-slate-900">{rec.promptTitle}</h2>
                  <p className="text-xs text-slate-500 font-mono tabular-nums">
                    {t.archiveRecordMeta(
                      rec.stage1WordCount,
                      formatSeconds(rec.stage1DurationSec),
                      rec.stage2WordCount,
                      rec.aiLogs.length,
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-5 shrink-0">
                  <div className="text-right font-mono tabular-nums">
                    <div className="text-base font-semibold text-slate-900">
                      {rec.report.stage1.totalScore} → {rec.report.stage2.totalScore}{' '}
                      <span className={`text-xs ${delta > 0 ? 'text-emerald-700' : 'text-slate-500'}`}>
                        ({deltaText})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onViewRecord(rec)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-blue-700 hover:text-blue-700 transition-colors whitespace-nowrap"
                    >
                      <span>{t.viewReportBtn}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      aria-label={t.deleteRecordAria(rec.promptTitle)}
                      onClick={() => onDeleteRecord(rec.id)}
                      className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-400 hover:border-red-200 hover:text-red-700 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
