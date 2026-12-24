import { ArrowRight, ClipboardList, FileText } from 'lucide-react';
import { getUiStrings } from '../i18n/translations';
import type { ExamPreset, Locale, PublishedExamTask } from '../types/exam';

interface ExamLobbyProps {
  locale: Locale;
  presets: ExamPreset[];
  studentName: string;
  publishedTask: PublishedExamTask | null;
  onChangeStudentName: (val: string) => void;
  onStartPublishedTask: (task: PublishedExamTask) => void;
  onSwitchToTeacher: () => void;
  onOpenSampleReport: () => void;
}

export function ExamLobby({
  locale,
  presets,
  studentName,
  publishedTask,
  onChangeStudentName,
  onStartPublishedTask,
  onSwitchToTeacher,
  onOpenSampleReport,
}: ExamLobbyProps) {
  const t = getUiStrings(locale);
  const taskPreset = publishedTask
    ? presets.find((p) => p.id === publishedTask.presetId) ?? presets[0]
    : null;

  const steps = [
    { num: '01', label: t.step1Label, dotClass: 'bg-amber-500' },
    { num: '02', label: t.step2Label, dotClass: 'bg-emerald-500' },
    { num: '03', label: t.step3Label, dotClass: 'bg-blue-600' },
  ];

  return (
    <div className="mx-auto max-w-4xl py-4 sm:py-6 space-y-8">
      {/* Minimal Editorial Header */}
      <section className="flex items-end justify-between gap-4 border-b border-slate-200/80 pb-5">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
          {t.lobbyTitle}
        </h1>
      </section>

      {/* Refined Single-Line 3-Stage Stepper */}
      <section
        aria-label={t.lobbyTitle}
        className="grid grid-cols-1 md:grid-cols-3 rounded-2xl border border-slate-200/90 bg-white divide-y md:divide-y-0 md:divide-x divide-slate-100 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
      >
        {steps.map((step) => (
          <div key={step.num} className="flex items-center gap-3.5 px-6 py-5">
            <span className="font-mono text-xs font-medium text-slate-400 tabular-nums">
              {step.num}
            </span>
            <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${step.dotClass}`} aria-hidden="true" />
            <span className="text-sm font-medium text-slate-900 tracking-tight whitespace-nowrap">
              {step.label}
            </span>
          </div>
        ))}
      </section>

      {/* Focused Teacher-Assigned Task Card */}
      {publishedTask && taskPreset ? (
        <section
          aria-label={t.publishedTaskPrefix}
          className="rounded-2xl border border-slate-200/90 bg-white p-7 sm:p-8 space-y-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="text-xs font-medium tracking-wide text-slate-500">
              <span className="text-slate-900 font-semibold">{t.publishedTaskPrefix}</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <span>{taskPreset.name}</span>
            </div>

            <div className="flex items-center gap-2.5">
              <label htmlFor="student-name-input" className="text-xs text-slate-500 shrink-0">
                {t.studentNameLabel}
              </label>
              <input
                id="student-name-input"
                type="text"
                value={studentName}
                onChange={(e) => onChangeStudentName(e.target.value)}
                placeholder={t.studentNamePlaceholder}
                className="w-32 rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-1.5 text-xs text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">
              {publishedTask.title}
            </h2>
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 px-6 py-5">
              <p className="font-serif text-[15px] sm:text-base text-slate-800 leading-[1.8]">
                {publishedTask.promptText}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-slate-100">
            <div className="text-xs text-slate-500 font-mono tabular-nums">
              {t.publishedTaskMeta(
                publishedTask.targetWords,
                publishedTask.stage1Minutes,
                publishedTask.stage2Minutes,
              )}
            </div>

            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={onOpenSampleReport}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.sampleReportBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => onStartPublishedTask(publishedTask)}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t.enterPublishedTask}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section
          aria-label={t.noTaskTitle}
          className="rounded-2xl border border-dashed border-slate-300/90 bg-white px-6 py-16 text-center space-y-6"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <ClipboardList className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-base font-medium text-slate-900">{t.noTaskTitle}</h2>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <button
              type="button"
              onClick={onSwitchToTeacher}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              <span>{t.goToTeacherBtn}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onOpenSampleReport}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.sampleReportBtn}</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
