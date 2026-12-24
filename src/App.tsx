import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TopBar } from './components/TopBar';
import { ExamLobby } from './components/ExamLobby';
import { TeacherDashboard } from './components/TeacherDashboard';
import { StageWorkspace } from './components/StageWorkspace';
import { EvaluationReport } from './components/EvaluationReport';
import { HistoryArchive } from './components/HistoryArchive';
import { RubricsGuide } from './components/RubricsGuide';
import {
  EXAM_PRESETS,
  SAMPLE_EVALUATION_RECORD,
  SAMPLE_EVALUATION_RECORDS,
} from './data/examPresets';
import {
  getUiStrings,
  loadSavedLocale,
  localizePresets,
  localizeRecord,
  saveLocalePreference,
} from './i18n/translations';
import type {
  AiInteractionLog,
  AppScreen,
  DualEvaluationReport,
  ExamActivityEvent,
  ExamActivityType,
  ExamPresetId,
  ExamSessionRecord,
  Locale,
  PublishedExamTask,
  UserRole,
} from './types/exam';
import { createActivityEvent } from './utils/activityLog';
import {
  countWords,
  loadSavedHistory,
  saveHistoryRecords,
  updateRecordTeacherFeedback,
} from './utils/examMetrics';
import { parseApiJsonResponse } from './utils/apiResponse';

const PUBLISHED_TASK_STORAGE_KEY = 'examwrite_published_task_v1';

export default function App() {
  const [locale, setLocale] = useState<Locale>(() => loadSavedLocale());
  const t = useMemo(() => getUiStrings(locale), [locale]);
  const localizedPresets = useMemo(() => localizePresets(EXAM_PRESETS, locale), [locale]);

  const [userRole, setUserRole] = useState<UserRole>('student');
  const [screen, setScreen] = useState<AppScreen>('lobby');

  // Student identity & exam setup state (durations & strictness follow preset or teacher assignment)
  const [studentName, setStudentName] = useState(() =>
    loadSavedLocale() === 'en' ? 'Alex Li' : '李明轩',
  );
  const [selectedPresetId, setSelectedPresetId] = useState<ExamPresetId>('ielts_task2');
  const [selectedPromptId, setSelectedPromptId] = useState<string>(
    EXAM_PRESETS[0].prompts[0].id,
  );
  const [customTitle, setCustomTitle] = useState(() =>
    loadSavedLocale() === 'en' ? 'Custom Writing Prompt' : '自定义写作题',
  );
  const [customPromptText, setCustomPromptText] = useState('');
  const [strictNoPaste, setStrictNoPaste] = useState(true);

  const [publishedTask, setPublishedTask] = useState<PublishedExamTask | null>(() => {
    try {
      const raw = window.localStorage.getItem(PUBLISHED_TASK_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as PublishedExamTask) : null;
    } catch {
      return null;
    }
  });

  // Active exam session state
  const [hasActiveExam, setHasActiveExam] = useState(false);
  const [activeStage, setActiveStage] = useState<'stage1' | 'stage2'>('stage1');
  const [activeExamPresetId, setActiveExamPresetId] = useState<ExamPresetId>('ielts_task2');
  const [activePromptId, setActivePromptId] = useState<string | null>(null);
  const [activePromptTitle, setActivePromptTitle] = useState('');
  const [activePromptText, setActivePromptText] = useState('');
  const [activePromptTips, setActivePromptTips] = useState('');
  const [activeTargetWords, setActiveTargetWords] = useState(250);

  const [stage1TotalSec, setStage1TotalSec] = useState(25 * 60);
  const [stage2TotalSec, setStage2TotalSec] = useState(15 * 60);
  const [stage1RemainingSec, setStage1RemainingSec] = useState(25 * 60);
  const [stage2RemainingSec, setStage2RemainingSec] = useState(15 * 60);

  const [stage1Essay, setStage1Essay] = useState('');
  const [stage2Essay, setStage2Essay] = useState('');
  const [aiLogs, setAiLogs] = useState<AiInteractionLog[]>([]);
  const [activityLogs, setActivityLogs] = useState<ExamActivityEvent[]>([]);
  const examStartedAtRef = useRef<number>(Date.now());
  const activityLogsRef = useRef<ExamActivityEvent[]>([]);
  activityLogsRef.current = activityLogs;

  const appendActivityLog = useCallback(
    (
      type: ExamActivityType,
      opts?: {
        stage?: 'stage1' | 'stage2';
        detail?: string;
        wordCount?: number;
        meta?: Record<string, number | string | boolean>;
      },
    ) => {
      const ev = createActivityEvent({
        stage: opts?.stage ?? (screen === 'stage2' ? 'stage2' : 'stage1'),
        type,
        startedAtMs: examStartedAtRef.current,
        detail: opts?.detail,
        wordCount: opts?.wordCount,
        meta: opts?.meta,
      });
      setActivityLogs((prev) => [...prev, ev]);
    },
    [screen],
  );

  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);

  // Saved evaluations & active report
  const [history, setHistory] = useState<ExamSessionRecord[]>(() =>
    loadSavedHistory(SAMPLE_EVALUATION_RECORDS),
  );
  const [activeReportId, setActiveReportId] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en';
    document.title = t.htmlTitle;
  }, [locale, t.htmlTitle]);

  const handleChangeLocale = (nextLocale: Locale) => {
    if (nextLocale === locale) return;
    setLocale(nextLocale);
    saveLocalePreference(nextLocale);
    setStudentName((prev) => {
      if (prev === '李明轩' && nextLocale === 'en') return 'Alex Li';
      if (prev === 'Alex Li' && nextLocale === 'zh') return '李明轩';
      return prev;
    });
    setCustomTitle((prev) => {
      if (prev === '自定义写作题' && nextLocale === 'en') return 'Custom Writing Prompt';
      if (prev === 'Custom Writing Prompt' && nextLocale === 'zh') return '自定义写作题';
      return prev;
    });
  };

  const localizedHistory = useMemo(
    () => history.map((rec) => localizeRecord(rec, locale)),
    [history, locale],
  );

  const activeReportRecord = useMemo(() => {
    if (!activeReportId) return null;
    return localizedHistory.find((r) => r.id === activeReportId) ?? null;
  }, [activeReportId, localizedHistory]);

  const activeSetupPreset =
    localizedPresets.find((p) => p.id === selectedPresetId) ?? localizedPresets[0];
  const activeExamPreset =
    localizedPresets.find((p) => p.id === activeExamPresetId) ?? localizedPresets[0];

  const resolvedActivePrompt = activePromptId
    ? activeExamPreset.prompts.find((p) => p.id === activePromptId)
    : undefined;
  const displayActivePromptTitle = resolvedActivePrompt?.title ?? activePromptTitle;
  const displayActivePromptTips = resolvedActivePrompt?.tips ?? activePromptTips;

  const handleSelectPreset = (id: ExamPresetId) => {
    const preset = localizedPresets.find((p) => p.id === id) ?? localizedPresets[0];
    setSelectedPresetId(id);
    if (preset.prompts.length > 0) {
      setSelectedPromptId(preset.prompts[0].id);
    }
  };

  const launchExam = (opts: {
    presetId: ExamPresetId;
    promptId: string | null;
    title: string;
    promptText: string;
    tips: string;
    targetWords: number;
    s1Min: number;
    s2Min: number;
    strict: boolean;
  }) => {
    const s1Sec = opts.s1Min * 60;
    const s2Sec = opts.s2Min * 60;

    setActiveExamPresetId(opts.presetId);
    setActivePromptId(opts.promptId);
    setActivePromptTitle(opts.title);
    setActivePromptText(opts.promptText);
    setActivePromptTips(opts.tips);
    setActiveTargetWords(opts.targetWords);
    setStrictNoPaste(opts.strict);
    setStage1TotalSec(s1Sec);
    setStage2TotalSec(s2Sec);
    setStage1RemainingSec(s1Sec);
    setStage2RemainingSec(s2Sec);
    setStage1Essay('');
    setStage2Essay('');
    const nowMs = Date.now();
    examStartedAtRef.current = nowMs;
    const startEvent = createActivityEvent({
      stage: 'stage1',
      type: 'exam_started',
      startedAtMs: nowMs,
      nowMs,
      detail: opts.title,
      wordCount: 0,
      meta: {
        targetWords: opts.targetWords,
        stage1Minutes: opts.s1Min,
        stage2Minutes: opts.s2Min,
      },
    });
    setActivityLogs([startEvent]);
    setAiLogs([]);
    setEvalError(null);
    setHasActiveExam(true);
    setActiveStage('stage1');
    setScreen('stage1');
  };

  const startExamSession = () => {
    const isCustom = activeSetupPreset.id === 'custom';
    const promptItem =
      activeSetupPreset.prompts.find((p) => p.id === selectedPromptId) ??
      activeSetupPreset.prompts[0];

    launchExam({
      presetId: activeSetupPreset.id,
      promptId: isCustom ? null : promptItem.id,
      title: isCustom ? customTitle.trim() || t.defaultCustomTitle : promptItem.title,
      promptText: isCustom ? customPromptText.trim() : promptItem.promptText,
      tips: isCustom ? '' : promptItem.tips,
      targetWords: activeSetupPreset.targetWords,
      s1Min: activeSetupPreset.recommendedStage1Min,
      s2Min: activeSetupPreset.recommendedStage2Min,
      strict: true,
    });
  };

  const startPublishedTask = (task: PublishedExamTask) => {
    launchExam({
      presetId: task.presetId,
      promptId: null,
      title: task.title,
      promptText: task.promptText,
      tips: t.teacherTaskTips,
      targetWords: task.targetWords,
      s1Min: task.stage1Minutes,
      s2Min: task.stage2Minutes,
      strict: task.strictNoPaste,
    });
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && !hasActiveExam) {
      startExamSession();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (screen !== 'stage1' && screen !== 'stage2') return;

    const interval = window.setInterval(() => {
      if (screen === 'stage1') {
        setStage1RemainingSec((prev) => (prev > 0 ? prev - 1 : 0));
      } else if (screen === 'stage2') {
        setStage2RemainingSec((prev) => (prev > 0 ? prev - 1 : 0));
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [screen]);

  const handleSubmitStage1 = () => {
    appendActivityLog('stage1_submitted', {
      stage: 'stage1',
      wordCount: countWords(stage1Essay),
      meta: { durationSec: Math.max(1, stage1TotalSec - stage1RemainingSec) },
    });
    setStage2Essay(stage1Essay);
    setEvalError(null);
    setActiveStage('stage2');
    setScreen('stage2');
  };

  const handleAddAiLog = (log: AiInteractionLog) => {
    setAiLogs((prev) => [log, ...prev]);
  };

  const handleIncrementLogApplied = (logId: string) => {
    setAiLogs((prev) =>
      prev.map((item) =>
        item.id === logId ? { ...item, appliedCount: item.appliedCount + 1 } : item,
      ),
    );
  };

  const handleSubmitStage2ForEvaluation = async () => {
    if (isEvaluating) return;
    setIsEvaluating(true);
    setEvalError(null);

    const stage1DurationSec = Math.max(1, stage1TotalSec - stage1RemainingSec);
    const stage2DurationSec = Math.max(1, stage2TotalSec - stage2RemainingSec);
    const submitEvent = createActivityEvent({
      stage: 'stage2',
      type: 'stage2_submitted',
      startedAtMs: examStartedAtRef.current,
      wordCount: countWords(stage2Essay),
      meta: { durationSec: stage2DurationSec },
    });
    const pendingLogs = [...activityLogsRef.current, submitEvent];
    setActivityLogs(pendingLogs);

    try {
      const response = await fetch('/api/ai/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locale,
          examName: activeExamPreset.name,
          scaleLabel: activeExamPreset.scaleLabel,
          maxScore: activeExamPreset.maxScore,
          targetWords: activeTargetWords,
          promptTitle: displayActivePromptTitle,
          promptText: activePromptText,
          stage1Essay,
          stage2Essay,
          stage1DurationSec,
          stage2DurationSec,
          dimensions: activeExamPreset.dimensions,
          aiLogs: aiLogs.map((l) => ({
            mode: l.mode,
            userQuery: l.userQuery,
            appliedCount: l.appliedCount,
            summary: l.summary,
          })),
        }),
      });

      const data = await parseApiJsonResponse<DualEvaluationReport>(
        response,
        locale,
        t.evalStatusFailed(response.status),
      );

      const completedEvent = createActivityEvent({
        stage: 'stage2',
        type: 'evaluation_completed',
        startedAtMs: examStartedAtRef.current,
        wordCount: countWords(stage2Essay),
        detail: `${data.stage1.totalScore} → ${data.stage2.totalScore}`,
      });
      const finalActivityLogs = [...pendingLogs, completedEvent];
      setActivityLogs(finalActivityLogs);

      const newRecord: ExamSessionRecord = {
        id: `exam-${Date.now()}`,
        createdAt: new Date().toISOString(),
        studentName: studentName.trim() || t.roleStudent,
        examPresetId: activeExamPreset.id,
        examName: activeExamPreset.name,
        scaleLabel: activeExamPreset.scaleLabel,
        maxScore: activeExamPreset.maxScore,
        targetWords: activeTargetWords,
        promptTitle: displayActivePromptTitle,
        promptText: activePromptText,
        strictNoPaste,
        stage1Essay,
        stage1WordCount: countWords(stage1Essay),
        stage1DurationSec,
        stage2Essay,
        stage2WordCount: countWords(stage2Essay),
        stage2DurationSec,
        aiLogs,
        activityLogs: finalActivityLogs,
        report: data,
      };

      const nextHistory = [newRecord, ...history];
      setHistory(nextHistory);
      saveHistoryRecords(nextHistory);
      setActiveReportId(newRecord.id);
      setHasActiveExam(false);
      setScreen('report');
    } catch (err: unknown) {
      setEvalError(err instanceof Error ? err.message : t.evalFailedFallback);
    } finally {
      setIsEvaluating(false);
    }
  };

  const handlePublishTask = (task: PublishedExamTask) => {
    setPublishedTask(task);
    try {
      window.localStorage.setItem(PUBLISHED_TASK_STORAGE_KEY, JSON.stringify(task));
    } catch {
      // ignore
    }
  };

  const handleSaveTeacherComment = (recordId: string, comment: string) => {
    const nextHistory = updateRecordTeacherFeedback(
      history,
      recordId,
      comment,
      new Date().toISOString(),
    );
    setHistory(nextHistory);
    saveHistoryRecords(nextHistory);
  };

  const handleDeleteRecord = (id: string) => {
    const next = history.filter((item) => item.id !== id);
    setHistory(next);
    saveHistoryRecords(next);
    if (activeReportId === id) {
      setActiveReportId(null);
      setScreen('archive');
    }
  };

  const handleOpenSampleReport = () => {
    const sample = history.find((item) => item.isSample) ?? SAMPLE_EVALUATION_RECORD;
    setActiveReportId(sample.id);
    setScreen('report');
  };

  const handleSwitchRole = (nextRole: UserRole) => {
    setUserRole(nextRole);
    if (screen === 'stage1' || screen === 'stage2' || screen === 'report') {
      setScreen('lobby');
    }
  };

  const isExamStage = screen === 'stage1' || screen === 'stage2';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <TopBar
        locale={locale}
        onChangeLocale={handleChangeLocale}
        userRole={userRole}
        onChangeRole={handleSwitchRole}
        currentScreen={screen}
        activeStage={activeStage}
        hasActiveExam={hasActiveExam}
        hasActiveReport={Boolean(activeReportRecord)}
        hasPublishedTask={Boolean(publishedTask)}
        archiveCount={history.length}
        onNavigate={(nextScreen) => setScreen(nextScreen)}
        onStartQuickExam={() => {
          if (userRole === 'student') {
            if (publishedTask) {
              startPublishedTask(publishedTask);
            } else {
              setScreen('lobby');
            }
            return;
          }
          if (activeSetupPreset.id === 'custom' && customPromptText.trim().length < 12) {
            setSelectedPresetId('ielts_task2');
            setSelectedPromptId(EXAM_PRESETS[0].prompts[0].id);
            setScreen('lobby');
            return;
          }
          startExamSession();
        }}
      />

      <div className="flex-1">
        {isExamStage ? (
          <StageWorkspace
            locale={locale}
            stage={screen}
            examName={activeExamPreset.name}
            scaleLabel={activeExamPreset.scaleLabel}
            promptTitle={displayActivePromptTitle}
            promptText={activePromptText}
            promptTips={displayActivePromptTips}
            targetWords={activeTargetWords}
            strictNoPaste={strictNoPaste}
            stage1RemainingSec={stage1RemainingSec}
            stage2RemainingSec={stage2RemainingSec}
            stage1Essay={stage1Essay}
            stage2Essay={stage2Essay}
            aiLogs={aiLogs}
            isEvaluating={isEvaluating}
            evalError={evalError}
            onChangeStage1Essay={setStage1Essay}
            onChangeStage2Essay={setStage2Essay}
            onSubmitStage1={handleSubmitStage1}
            onAddAiLog={handleAddAiLog}
            onIncrementLogApplied={handleIncrementLogApplied}
            onLogActivity={appendActivityLog}
            onSubmitStage2ForEvaluation={handleSubmitStage2ForEvaluation}
          />
        ) : (
          <main className="mx-auto max-w-[1360px] px-6 py-7 space-y-6">
            {screen === 'lobby' && userRole === 'student' && (
              <ExamLobby
                locale={locale}
                presets={localizedPresets}
                studentName={studentName}
                publishedTask={publishedTask}
                onChangeStudentName={setStudentName}
                onStartPublishedTask={startPublishedTask}
                onSwitchToTeacher={() => setUserRole('teacher')}
                onOpenSampleReport={handleOpenSampleReport}
              />
            )}

            {screen === 'lobby' && userRole === 'teacher' && (
              <TeacherDashboard
                locale={locale}
                presets={localizedPresets}
                records={localizedHistory}
                publishedTask={publishedTask}
                onPublishTask={handlePublishTask}
                onInspectSubmission={(rec) => {
                  setActiveReportId(rec.id);
                  setScreen('report');
                }}
              />
            )}

            {screen === 'report' && activeReportRecord && (
              <EvaluationReport
                locale={locale}
                record={activeReportRecord}
                userRole={userRole}
                onSaveTeacherComment={handleSaveTeacherComment}
                onStartNewExam={() => setScreen('lobby')}
                onOpenArchive={() => setScreen(userRole === 'teacher' ? 'lobby' : 'archive')}
              />
            )}

            {screen === 'archive' && (
              <HistoryArchive
                locale={locale}
                records={localizedHistory}
                onViewRecord={(rec) => {
                  setActiveReportId(rec.id);
                  setScreen('report');
                }}
                onDeleteRecord={handleDeleteRecord}
                onStartNewExam={() => {
                  setUserRole('student');
                  setScreen('lobby');
                }}
              />
            )}

            {screen === 'rubrics' && (
              <RubricsGuide
                locale={locale}
                presets={localizedPresets}
                onStartExam={() => {
                  setUserRole('student');
                  setScreen('lobby');
                }}
              />
            )}
          </main>
        )}
      </div>
    </div>
  );
}
