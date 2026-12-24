import type { ExamActivityEvent, ExamActivityType, Locale } from '../types/exam';
import { formatSeconds } from './examMetrics';

export type ActivityFilterCategory = 'all' | 'stage1' | 'stage2' | 'integrity' | 'ai';

export interface ActivitySummaryStats {
  totalEvents: number;
  tabSwitchCount: number;
  totalAwaySec: number;
  pasteBlockedCount: number;
  pasteAllowedCount: number;
  copyCount: number;
  aiRequestCount: number;
  aiFailedCount: number;
  aiAppliedCount: number;
  aiCopiedCount: number;
  diffToggleCount: number;
  stage1InputDelaySec: number | null;
}

const INTEGRITY_TYPES: ReadonlySet<ExamActivityType> = new Set([
  'window_blur',
  'window_focus',
  'paste_blocked',
  'paste_allowed',
  'copy_action',
]);

const AI_TYPES: ReadonlySet<ExamActivityType> = new Set([
  'ai_requested',
  'ai_succeeded',
  'ai_failed',
  'ai_suggestion_applied',
  'ai_suggestion_copied',
]);

export function createActivityEvent(params: {
  stage: 'stage1' | 'stage2';
  type: ExamActivityType;
  startedAtMs: number;
  detail?: string;
  wordCount?: number;
  meta?: Record<string, number | string | boolean>;
  nowMs?: number;
}): ExamActivityEvent {
  const nowMs = params.nowMs ?? Date.now();
  const elapsedSec = Math.max(0, Math.floor((nowMs - params.startedAtMs) / 1000));
  return {
    id: `act-${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date(nowMs).toISOString(),
    elapsedSec,
    stage: params.stage,
    type: params.type,
    ...(params.detail !== undefined ? { detail: params.detail } : {}),
    ...(params.wordCount !== undefined ? { wordCount: params.wordCount } : {}),
    ...(params.meta !== undefined ? { meta: params.meta } : {}),
  };
}

export function summarizeActivityLogs(events: ExamActivityEvent[] = []): ActivitySummaryStats {
  let tabSwitchCount = 0;
  let totalAwaySec = 0;
  let pasteBlockedCount = 0;
  let pasteAllowedCount = 0;
  let copyCount = 0;
  let aiRequestCount = 0;
  let aiFailedCount = 0;
  let aiAppliedCount = 0;
  let aiCopiedCount = 0;
  let diffToggleCount = 0;
  let stage1InputDelaySec: number | null = null;

  for (const ev of events) {
    switch (ev.type) {
      case 'window_blur':
        tabSwitchCount++;
        break;
      case 'window_focus':
        if (typeof ev.meta?.awaySec === 'number' && Number.isFinite(ev.meta.awaySec)) {
          totalAwaySec += Math.max(0, Math.round(ev.meta.awaySec));
        }
        break;
      case 'paste_blocked':
        pasteBlockedCount++;
        break;
      case 'paste_allowed':
        pasteAllowedCount++;
        break;
      case 'copy_action':
        copyCount++;
        break;
      case 'ai_requested':
        aiRequestCount++;
        break;
      case 'ai_failed':
        aiFailedCount++;
        break;
      case 'ai_suggestion_applied':
        aiAppliedCount++;
        break;
      case 'ai_suggestion_copied':
        aiCopiedCount++;
        break;
      case 'diff_toggled':
        diffToggleCount++;
        break;
      case 'first_input':
        if (ev.stage === 'stage1' && stage1InputDelaySec === null) {
          stage1InputDelaySec = ev.elapsedSec;
        }
        break;
      default:
        break;
    }
  }

  return {
    totalEvents: events.length,
    tabSwitchCount,
    totalAwaySec,
    pasteBlockedCount,
    pasteAllowedCount,
    copyCount,
    aiRequestCount,
    aiFailedCount,
    aiAppliedCount,
    aiCopiedCount,
    diffToggleCount,
    stage1InputDelaySec,
  };
}

export function filterActivityEvents(
  events: ExamActivityEvent[],
  filter: ActivityFilterCategory,
): ExamActivityEvent[] {
  if (filter === 'all') return events;
  if (filter === 'stage1') return events.filter((e) => e.stage === 'stage1');
  if (filter === 'stage2') return events.filter((e) => e.stage === 'stage2');
  if (filter === 'integrity') return events.filter((e) => INTEGRITY_TYPES.has(e.type));
  return events.filter((e) => AI_TYPES.has(e.type));
}

export function isIntegrityWarningEvent(type: ExamActivityType): boolean {
  return type === 'paste_blocked' || type === 'window_blur';
}

const ZH_LABELS: Record<ExamActivityType, string> = {
  exam_started: '开始第一阶段闭卷',
  first_input: '首次键入正文',
  writing_milestone: '字数里程碑',
  writing_burst: '写作进度快照',
  paste_blocked: '粘贴被拦截',
  paste_allowed: '粘贴文本内容',
  copy_action: '复制编辑区文本',
  window_blur: '切出考场窗口',
  window_focus: '返回考场窗口',
  tips_toggled: '查看/收起提示',
  diff_toggled: '切换修订对比',
  stage1_submitted: '提交闭卷初稿',
  ai_requested: '调用 AI 助手',
  ai_succeeded: 'AI 返回建议',
  ai_failed: 'AI 调用失败',
  ai_suggestion_applied: '采纳 AI 建议',
  ai_suggestion_copied: '复制 AI 建议',
  stage2_submitted: '提交终稿请求测评',
  evaluation_completed: '生成双阶段测评',
};

const EN_LABELS: Record<ExamActivityType, string> = {
  exam_started: 'Started Stage 1 (Closed-Book)',
  first_input: 'First Keystroke',
  writing_milestone: 'Word Count Milestone',
  writing_burst: 'Writing Progress Snapshot',
  paste_blocked: 'Paste Blocked',
  paste_allowed: 'Pasted Text',
  copy_action: 'Copied Editor Text',
  window_blur: 'Left Exam Window',
  window_focus: 'Returned to Exam',
  tips_toggled: 'Toggled Exam Tips',
  diff_toggled: 'Toggled Diff View',
  stage1_submitted: 'Submitted Stage 1 Draft',
  ai_requested: 'Called AI Copilot',
  ai_succeeded: 'AI Suggestions Ready',
  ai_failed: 'AI Request Failed',
  ai_suggestion_applied: 'Applied AI Suggestion',
  ai_suggestion_copied: 'Copied AI Suggestion',
  stage2_submitted: 'Submitted for Evaluation',
  evaluation_completed: 'Dual Report Generated',
};

export function formatActivityLabel(type: ExamActivityType, locale: Locale): string {
  return locale === 'en' ? EN_LABELS[type] : ZH_LABELS[type];
}

export function formatActivityDetail(ev: ExamActivityEvent, locale: Locale): string {
  const isEn = locale === 'en';
  if (ev.type === 'window_focus' && typeof ev.meta?.awaySec === 'number') {
    const sec = Math.max(0, Math.round(ev.meta.awaySec));
    return isEn ? `Away for ${sec}s` : `离开 ${sec} 秒后返回`;
  }
  if (ev.type === 'writing_burst' && typeof ev.meta?.deltaWords === 'number') {
    const d = ev.meta.deltaWords;
    const sign = d > 0 ? `+${d}` : String(d);
    return isEn ? `${sign} words delta` : `净变化 ${sign} 词`;
  }
  if (ev.type === 'writing_milestone' && typeof ev.meta?.milestone === 'number') {
    return isEn ? `Reached ${ev.meta.milestone} words` : `达到 ${ev.meta.milestone} 词`;
  }
  if (ev.type === 'paste_blocked' && typeof ev.meta?.chars === 'number') {
    return isEn
      ? `Blocked ${ev.meta.chars} chars paste attempt`
      : `拦截 ${ev.meta.chars} 字符外部粘贴`;
  }
  if (ev.type === 'paste_allowed' && typeof ev.meta?.words === 'number') {
    return isEn
      ? `Pasted ${ev.meta.words} words (${ev.meta.chars ?? 0} chars)`
      : `粘贴 ${ev.meta.words} 词（${ev.meta.chars ?? 0} 字符）`;
  }
  if (ev.type === 'copy_action' && typeof ev.meta?.chars === 'number') {
    return isEn ? `Copied ${ev.meta.chars} chars` : `复制 ${ev.meta.chars} 字符`;
  }
  if (ev.type === 'ai_succeeded' && typeof ev.meta?.suggestionCount === 'number') {
    return isEn
      ? `${ev.meta.suggestionCount} suggestions returned`
      : `返回 ${ev.meta.suggestionCount} 条建议`;
  }
  return ev.detail || '';
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function activityEventsToCsv(events: ExamActivityEvent[], locale: Locale): string {
  const isEn = locale === 'en';
  const headers = isEn
    ? ['Elapsed', 'Timestamp', 'Stage', 'Action', 'Word Count', 'Detail']
    : ['考试耗时', '时间戳', '阶段', '操作类型', '当前词数', '详情'];

  const rows = events.map((ev) => [
    formatSeconds(ev.elapsedSec),
    ev.timestamp,
    ev.stage === 'stage1' ? (isEn ? 'Stage 1' : '阶段一') : isEn ? 'Stage 2' : '阶段二',
    formatActivityLabel(ev.type, locale),
    ev.wordCount ?? '',
    formatActivityDetail(ev, locale),
  ]);

  return [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');
}
