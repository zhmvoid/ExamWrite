import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Clock,
  Copy,
  Eye,
  Lock,
  Send,
  ShieldAlert,
  Unlock,
  Wand2,
} from 'lucide-react';
import { getUiStrings } from '../i18n/translations';
import type {
  AiAssistMode,
  AiAssistResponse,
  AiInteractionLog,
  AiSuggestionItem,
  ExamActivityType,
  Locale,
} from '../types/exam';
import {
  applySuggestedReplacement,
  computeDiffSegments,
  computeRevisionMetrics,
  countParagraphs,
  countWords,
  formatSeconds,
} from '../utils/examMetrics';
import { parseApiJsonResponse } from '../utils/apiResponse';

interface StageWorkspaceProps {
  locale: Locale;
  stage: 'stage1' | 'stage2';
  examName: string;
  scaleLabel: string;
  promptTitle: string;
  promptText: string;
  promptTips: string;
  targetWords: number;
  strictNoPaste: boolean;
  stage1RemainingSec: number;
  stage2RemainingSec: number;
  stage1Essay: string;
  stage2Essay: string;
  aiLogs: AiInteractionLog[];
  isEvaluating: boolean;
  evalError: string | null;
  onChangeStage1Essay: (text: string) => void;
  onChangeStage2Essay: (text: string) => void;
  onSubmitStage1: () => void;
  onAddAiLog: (log: AiInteractionLog) => void;
  onIncrementLogApplied: (logId: string) => void;
  onLogActivity: (
    type: ExamActivityType,
    opts?: {
      stage?: 'stage1' | 'stage2';
      detail?: string;
      wordCount?: number;
      meta?: Record<string, number | string | boolean>;
    },
  ) => void;
  onSubmitStage2ForEvaluation: () => void;
}

const ASSIST_MODE_IDS: Array<'grammar' | 'lexical' | 'arguments' | 'coherence'> = [
  'grammar',
  'lexical',
  'arguments',
  'coherence',
];

export function StageWorkspace({
  locale,
  stage,
  examName,
  scaleLabel,
  promptTitle,
  promptText,
  promptTips,
  targetWords,
  strictNoPaste,
  stage1RemainingSec,
  stage2RemainingSec,
  stage1Essay,
  stage2Essay,
  aiLogs,
  isEvaluating,
  evalError,
  onChangeStage1Essay,
  onChangeStage2Essay,
  onSubmitStage1,
  onAddAiLog,
  onIncrementLogApplied,
  onLogActivity,
  onSubmitStage2ForEvaluation,
}: StageWorkspaceProps) {
  const t = getUiStrings(locale);
  const isStage1 = stage === 'stage1';
  const activeText = isStage1 ? stage1Essay : stage2Essay;
  const wordCount = countWords(activeText);
  const paragraphCount = countParagraphs(activeText);
  const remainingSec = isStage1 ? stage1RemainingSec : stage2RemainingSec;
  const isTimeWarning = remainingSec <= 120 && remainingSec > 0;
  const isTimeUp = remainingSec === 0;

  const [pasteNotice, setPasteNotice] = useState(false);
  const [showDiff, setShowDiff] = useState(false);
  const [showPromptTips, setShowPromptTips] = useState(false);
  const [confirmEarlySubmit, setConfirmEarlySubmit] = useState(false);

  const [customPrompt, setCustomPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const blurredAtRef = useRef<number | null>(null);
  const firstInputLoggedRef = useRef<{ stage1: boolean; stage2: boolean }>({
    stage1: false,
    stage2: false,
  });
  const milestonesLoggedRef = useRef<Set<number>>(new Set());
  const lastSnapshotWordsRef = useRef<number>(wordCount);
  const currentWordCountRef = useRef<number>(wordCount);
  currentWordCountRef.current = wordCount;

  useEffect(() => {
    setConfirmEarlySubmit(false);
    setShowDiff(false);
    setPasteNotice(false);
    lastSnapshotWordsRef.current = wordCount;
  }, [stage]);

  // Track window/tab switches and away duration
  useEffect(() => {
    const handleBlur = () => {
      if (blurredAtRef.current !== null) return;
      blurredAtRef.current = Date.now();
      onLogActivity('window_blur', {
        stage,
        wordCount: currentWordCountRef.current,
      });
    };

    const handleFocus = () => {
      if (blurredAtRef.current === null) return;
      const awaySec = Math.max(1, Math.round((Date.now() - blurredAtRef.current) / 1000));
      blurredAtRef.current = null;
      onLogActivity('window_focus', {
        stage,
        wordCount: currentWordCountRef.current,
        meta: { awaySec },
      });
    };

    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, [stage, onLogActivity]);

  // Periodic writing progress snapshots (every 15s if word count changed meaningfully)
  useEffect(() => {
    const timer = window.setInterval(() => {
      const curr = currentWordCountRef.current;
      const delta = curr - lastSnapshotWordsRef.current;
      if (Math.abs(delta) >= 5) {
        lastSnapshotWordsRef.current = curr;
        onLogActivity('writing_burst', {
          stage,
          wordCount: curr,
          meta: { deltaWords: delta },
        });
      }
    }, 15000);
    return () => window.clearInterval(timer);
  }, [stage, onLogActivity]);

  // Track first keystroke & word count milestones
  const recordWritingChange = (nextText: string) => {
    const nextWords = countWords(nextText);
    if (!firstInputLoggedRef.current[stage] && nextText.trim().length > 0) {
      firstInputLoggedRef.current[stage] = true;
      onLogActivity('first_input', { stage, wordCount: nextWords });
    }
    const milestones = Array.from(new Set([50, 100, 150, 200, 250, 300, targetWords])).sort(
      (a, b) => a - b,
    );
    for (const m of milestones) {
      if (m > 0 && nextWords >= m && !milestonesLoggedRef.current.has(m)) {
        milestonesLoggedRef.current.add(m);
        onLogActivity('writing_milestone', {
          stage,
          wordCount: nextWords,
          meta: { milestone: m },
        });
      }
    }
  };

  const revisionMetrics = useMemo(
    () => computeRevisionMetrics(stage1Essay, stage2Essay),
    [stage1Essay, stage2Essay],
  );

  const diffSegments = useMemo(
    () => (showDiff ? computeDiffSegments(stage1Essay, stage2Essay) : []),
    [showDiff, stage1Essay, stage2Essay],
  );

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pastedText = e.clipboardData?.getData('text') || '';
    if (isStage1 && strictNoPaste) {
      e.preventDefault();
      setPasteNotice(true);
      onLogActivity('paste_blocked', {
        stage,
        wordCount,
        meta: { chars: pastedText.length },
      });
      return;
    }
    if (pastedText.trim().length > 0) {
      onLogActivity('paste_allowed', {
        stage,
        wordCount: wordCount + countWords(pastedText),
        meta: { words: countWords(pastedText), chars: pastedText.length },
      });
    }
  };

  const handleEditorCopy = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const target = e.currentTarget;
    const selectedLen = Math.max(0, (target.selectionEnd ?? 0) - (target.selectionStart ?? 0));
    if (selectedLen > 0) {
      onLogActivity('copy_action', {
        stage,
        wordCount,
        meta: { chars: selectedLen },
      });
    }
  };

  const handleRequestAi = async (mode: AiAssistMode, queryOverride?: string) => {
    if (isStage1 || aiLoading) return;
    const modeLabel = mode !== 'custom' ? t.aiModes[mode] : '';
    const queryText = queryOverride || customPrompt.trim() || modeLabel || 'Assist';

    if (!stage2Essay.trim()) {
      setAiError(t.aiEmptyEssayError);
      return;
    }

    setAiLoading(true);
    setAiError(null);
    onLogActivity('ai_requested', {
      stage: 'stage2',
      detail: queryText,
      wordCount,
      meta: { mode },
    });

    try {
      const response = await fetch('/api/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locale,
          mode,
          customPrompt: mode === 'custom' ? queryText : undefined,
          examName,
          promptTitle,
          promptText,
          stage1Essay,
          currentEssay: stage2Essay,
        }),
      });

      const data = await parseApiJsonResponse<AiAssistResponse>(
        response,
        locale,
        t.aiRequestFailed(response.status),
      );

      const suggestions = Array.isArray(data.suggestions) ? data.suggestions : [];
      const newLog: AiInteractionLog = {
        id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        mode,
        userQuery: queryText,
        summary: data.summary || '',
        suggestions,
        appliedCount: 0,
      };
      onAddAiLog(newLog);
      onLogActivity('ai_succeeded', {
        stage: 'stage2',
        wordCount,
        meta: { suggestionCount: suggestions.length },
      });
      if (mode === 'custom') {
        setCustomPrompt('');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t.aiGenericError;
      setAiError(msg);
      onLogActivity('ai_failed', {
        stage: 'stage2',
        detail: msg.slice(0, 140),
        wordCount,
      });
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplySuggestion = (logId: string, item: AiSuggestionItem) => {
    const result = applySuggestedReplacement(stage2Essay, item.original, item.improved);
    if (result.applied) {
      onChangeStage2Essay(result.nextEssay);
      onIncrementLogApplied(logId);
      onLogActivity('ai_suggestion_applied', {
        stage: 'stage2',
        detail: item.title,
        wordCount: countWords(result.nextEssay),
        meta: { mode: result.mode },
      });
    }
  };

  const handleCopyText = async (key: string, text: string, title?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onLogActivity('ai_suggestion_copied', {
        stage: 'stage2',
        detail: title || '',
        wordCount,
      });
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handlePrimaryStageAction = () => {
    if (isStage1) {
      if (wordCount < 40 && !confirmEarlySubmit) {
        setConfirmEarlySubmit(true);
        return;
      }
      onSubmitStage1();
    } else {
      onSubmitStage2ForEvaluation();
    }
  };

  return (
    <main className="mx-auto max-w-[1360px] px-4 sm:px-6 py-5" data-stage={stage}>
      {/* Workspace Toolbar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3">
        <div className="flex flex-wrap items-center gap-3">
          {isStage1 ? (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 whitespace-nowrap">
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.stage1Badge}</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 whitespace-nowrap">
              <Unlock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.stage2Badge}</span>
            </div>
          )}

          <span className="text-xs text-slate-500 hidden md:inline">
            {examName} · {scaleLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div
            aria-label={t.remainingTimeAria}
            className={`inline-flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums ${
              isTimeUp ? 'text-red-700' : isTimeWarning ? 'text-amber-700' : 'text-slate-800'
            }`}
          >
            <Clock className="h-4 w-4" aria-hidden="true" />
            <span>{isTimeUp ? '00:00' : formatSeconds(remainingSec)}</span>
          </div>

          <div className="text-xs text-slate-600 font-mono tabular-nums" data-testid="word-count-display">
            <strong className="text-slate-900">{wordCount}</strong> {t.wordsCounterSuffix(targetWords)}
            {!isStage1 && (
              <span className="ml-1.5 text-blue-700">
                ({revisionMetrics.wordDelta >= 0 ? `+${revisionMetrics.wordDelta}` : revisionMetrics.wordDelta})
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={isEvaluating || wordCount === 0}
            onClick={handlePrimaryStageAction}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            {isStage1 ? (
              <>
                <span>{confirmEarlySubmit ? t.confirmEarlySubmitBtn : t.submitStage1Btn}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </>
            ) : (
              <>
                <span>{isEvaluating ? t.evaluatingBtn : t.submitStage2Btn}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>

      {isEvaluating && (
        <div
          role="status"
          className="mb-4 flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs text-blue-800"
        >
          <Wand2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.evaluatingBanner}</span>
        </div>
      )}

      {evalError && (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{evalError}</span>
        </div>
      )}

      {/* Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Prompt + Essay Editor */}
        <section className="lg:col-span-7 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-4 mb-2">
              <h1 className="text-sm font-semibold text-slate-900">{promptTitle}</h1>
              {promptTips && (
                <button
                  type="button"
                  onClick={() => {
                    setShowPromptTips((prev) => {
                      const next = !prev;
                      onLogActivity('tips_toggled', {
                        stage,
                        detail: next ? (locale === 'en' ? 'Opened tips' : '展开提示') : locale === 'en' ? 'Closed tips' : '收起提示',
                        wordCount,
                      });
                      return next;
                    });
                  }}
                  className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
                >
                  {showPromptTips ? t.collapseTips : t.examTipsBtn}
                </button>
              )}
            </div>
            <p className="font-serif text-[15px] text-slate-800 leading-relaxed">{promptText}</p>
            {showPromptTips && promptTips && (
              <p className="mt-2.5 pt-2.5 border-t border-slate-100 text-xs text-slate-600">
                {promptTips}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-5 py-2.5 text-xs text-slate-600">
              <div className="flex items-center gap-2.5">
                <span className="font-medium text-slate-800">
                  {isStage1 ? t.stage1EditorTitle : t.stage2EditorTitle}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{t.paragraphUnit(paragraphCount)}</span>
                {isStage1 && strictNoPaste && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{t.noPasteTag}</span>
                  </>
                )}
              </div>

              {!isStage1 && (
                <button
                  type="button"
                  onClick={() => {
                    setShowDiff((prev) => {
                      const next = !prev;
                      onLogActivity('diff_toggled', {
                        stage: 'stage2',
                        detail: next ? (locale === 'en' ? 'Opened diff view' : '查看修订差异') : locale === 'en' ? 'Back to editor' : '返回编辑',
                        wordCount,
                      });
                      return next;
                    });
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    showDiff
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{showDiff ? t.backToEditorBtn : t.compareDraftsBtn}</span>
                </button>
              )}
            </div>

            {pasteNotice && isStage1 && (
              <div
                role="status"
                className="flex items-center justify-between gap-3 border-b border-amber-200 bg-amber-50 px-5 py-2 text-xs text-amber-800"
              >
                <span className="inline-flex items-center gap-1.5">
                  <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.pasteBlockedMsg}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setPasteNotice(false)}
                  className="text-amber-900 underline whitespace-nowrap"
                >
                  {t.closeBtn}
                </button>
              </div>
            )}

            {showDiff && !isStage1 ? (
              <div
                aria-label={t.diffAriaLabel}
                className="min-h-[430px] p-6 font-serif text-base leading-relaxed text-slate-800 whitespace-pre-wrap"
              >
                <div className="mb-4 flex flex-wrap items-center gap-4 border-b border-slate-100 pb-3 font-sans text-xs text-slate-500">
                  <span>
                    {t.revisionRateLabel}{' '}
                    <strong className="text-slate-900 font-mono">
                      {Math.round(revisionMetrics.revisionRate * 100)}%
                    </strong>
                  </span>
                  <span className="text-emerald-700">{t.diffAddedLegend}</span>
                  <span className="text-red-700">{t.diffRemovedLegend}</span>
                </div>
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
              <div>
                <label htmlFor="essay-editor" className="sr-only">
                  {isStage1 ? t.stage1EditorAria : t.stage2EditorAria}
                </label>
                <textarea
                  id="essay-editor"
                  value={activeText}
                  onChange={(e) => {
                    recordWritingChange(e.target.value);
                    if (isStage1) {
                      onChangeStage1Essay(e.target.value);
                    } else {
                      onChangeStage2Essay(e.target.value);
                    }
                  }}
                  onPaste={handlePaste}
                  onCopy={handleEditorCopy}
                  spellCheck={!isStage1 || !strictNoPaste}
                  autoComplete={isStage1 && strictNoPaste ? 'off' : 'on'}
                  autoCorrect={isStage1 && strictNoPaste ? 'off' : 'on'}
                  placeholder={isStage1 ? t.stage1EditorPlaceholder : t.stage2EditorPlaceholder}
                  className="min-h-[430px] w-full resize-y border-0 bg-white p-6 font-serif text-base leading-[1.8] text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            )}
          </div>
        </section>

        {/* Right Zone: Locked Vault OR AI Copilot */}
        <aside className="lg:col-span-5">
          {isStage1 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 border border-amber-200 text-amber-700">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="text-sm font-semibold text-slate-900">{t.aiLockedTitle}</h2>
              </div>

              <div className="grid grid-cols-2 gap-2.5 opacity-60">
                {ASSIST_MODE_IDS.map((modeId) => (
                  <button
                    key={modeId}
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-600 cursor-not-allowed"
                  >
                    <span>{t.aiModes[modeId]}</span>
                    <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white flex flex-col max-h-[680px]">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 border border-blue-200 text-blue-700">
                    <Wand2 className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">{t.aiCopilotTitle}</h2>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      {t.aiCopilotMeta(
                        aiLogs.length,
                        Math.round(revisionMetrics.revisionRate * 100),
                      )}
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-b border-slate-200 bg-slate-50/70 p-3.5">
                <div className="grid grid-cols-2 gap-2">
                  {ASSIST_MODE_IDS.map((modeId) => (
                    <button
                      key={modeId}
                      type="button"
                      disabled={aiLoading}
                      onClick={() => handleRequestAi(modeId)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:border-blue-600 hover:text-blue-700 disabled:opacity-50 transition-colors"
                    >
                      {t.aiModes[modeId]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
                {aiError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{aiError}</span>
                  </div>
                )}

                {aiLogs.length === 0 && !aiLoading && (
                  <div className="rounded-lg border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
                    {t.aiEmptyState}
                  </div>
                )}

                {aiLoading && (
                  <div className="rounded-lg border border-blue-200 bg-blue-50/60 p-3.5 text-xs text-blue-800">
                    {t.aiLoadingState}
                  </div>
                )}

                {aiLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-900">{log.userQuery}</span>
                      <span className="font-mono text-[11px] text-slate-400 shrink-0">
                        {new Date(log.timestamp).toLocaleTimeString(
                          locale === 'en' ? 'en-US' : 'zh-CN',
                          {
                            hour: '2-digit',
                            minute: '2-digit',
                          },
                        )}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed">{log.summary}</p>

                    {log.suggestions.length > 0 && (
                      <div className="space-y-2 pt-1">
                        {log.suggestions.map((sug, idx) => {
                          const trimmedOriginal = sug.original.trim();
                          const trimmedImproved = sug.improved.trim();
                          const isAlreadyApplied =
                            Boolean(trimmedImproved) && stage2Essay.includes(trimmedImproved);
                          const canReplaceExact =
                            !isAlreadyApplied &&
                            Boolean(trimmedOriginal) &&
                            stage2Essay.includes(trimmedOriginal);
                          const copyId = `${log.id}-${idx}`;
                          return (
                            <div
                              key={idx}
                              className="rounded-lg border border-slate-200 bg-white p-3 space-y-2"
                            >
                              <div className="text-xs font-semibold text-slate-800">{sug.title}</div>
                              {trimmedOriginal && (
                                <p className="text-xs text-slate-500 line-through font-serif leading-relaxed">
                                  {sug.original}
                                </p>
                              )}
                              <p className="text-xs text-slate-900 font-serif leading-relaxed bg-emerald-50/60 p-2 rounded-md">
                                {sug.improved}
                              </p>
                              <p className="text-[11px] text-slate-600 leading-relaxed">
                                {sug.explanation}
                              </p>
                              <div className="flex items-center gap-2 pt-0.5">
                                <button
                                  type="button"
                                  disabled={isAlreadyApplied}
                                  onClick={() => handleApplySuggestion(log.id, sug)}
                                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                                    isAlreadyApplied
                                      ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 cursor-default'
                                      : 'bg-blue-700 text-white hover:bg-blue-800'
                                  }`}
                                >
                                  {isAlreadyApplied
                                    ? t.appliedBtn
                                    : canReplaceExact
                                      ? t.replaceBtn
                                      : t.appendBtn}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCopyText(copyId, sug.improved, sug.title)}
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap"
                                >
                                  {copiedKey === copyId ? (
                                    <>
                                      <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                                      <span>{t.copiedBtn}</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3 w-3" aria-hidden="true" />
                                      <span>{t.copyBtn}</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleRequestAi('custom');
                }}
                className="border-t border-slate-200 p-3 bg-white rounded-b-xl"
              >
                <label htmlFor="ai-custom-input" className="sr-only">
                  {t.aiCustomInputAria}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="ai-custom-input"
                    type="text"
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    disabled={aiLoading}
                    placeholder={t.aiCustomPlaceholder}
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={aiLoading || !customPrompt.trim()}
                    aria-label={t.aiSendAria}
                    className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors shrink-0"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </form>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
