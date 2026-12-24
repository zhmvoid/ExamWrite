import type { ExamSessionRecord } from '../types/exam';

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function countParagraphs(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length;
}

export function countSentences(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const matches = trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  return matches.length;
}

export function formatSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface DiffSegment {
  type: 'equal' | 'added' | 'removed';
  text: string;
}

export interface RevisionMetrics {
  stage1Words: number;
  stage2Words: number;
  wordDelta: number;
  addedWords: number;
  removedWords: number;
  retainedRatio: number;
  revisionRate: number;
}

function tokenizeWithSpaces(text: string): string[] {
  if (!text) return [];
  return text.match(/\S+\s*/g) ?? [];
}

/**
 * Computes word-level LCS diff between Stage 1 (independent) and Stage 2 (AI-assisted) drafts.
 */
export function computeDiffSegments(stage1Text: string, stage2Text: string): DiffSegment[] {
  const a = tokenizeWithSpaces(stage1Text);
  const b = tokenizeWithSpaces(stage2Text);

  if (a.length === 0 && b.length === 0) return [];
  if (a.length === 0) return [{ type: 'added', text: stage2Text }];
  if (b.length === 0) return [{ type: 'removed', text: stage1Text }];

  // Guard for very long essays to keep O(N*M) DP fast
  if (a.length * b.length > 250000) {
    if (stage1Text === stage2Text) {
      return [{ type: 'equal', text: stage1Text }];
    }
    return [
      { type: 'removed', text: stage1Text },
      { type: 'added', text: stage2Text },
    ];
  }

  const m = a.length;
  const n = b.length;
  const dp: Uint32Array[] = Array.from({ length: m + 1 }, () => new Uint32Array(n + 1));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const raw: DiffSegment[] = [];
  let i = 0;
  let j = 0;

  while (i < m && j < n) {
    if (a[i] === b[j]) {
      raw.push({ type: 'equal', text: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      raw.push({ type: 'removed', text: a[i] });
      i++;
    } else {
      raw.push({ type: 'added', text: b[j] });
      j++;
    }
  }

  while (i < m) {
    raw.push({ type: 'removed', text: a[i++] });
  }
  while (j < n) {
    raw.push({ type: 'added', text: b[j++] });
  }

  const merged: DiffSegment[] = [];
  for (const seg of raw) {
    const prev = merged[merged.length - 1];
    if (prev && prev.type === seg.type) {
      prev.text += seg.text;
    } else {
      merged.push({ ...seg });
    }
  }
  return merged;
}

export function computeRevisionMetrics(stage1Text: string, stage2Text: string): RevisionMetrics {
  const stage1Words = countWords(stage1Text);
  const stage2Words = countWords(stage2Text);
  const wordDelta = stage2Words - stage1Words;

  const segments = computeDiffSegments(stage1Text, stage2Text);
  let equalWords = 0;
  let addedWords = 0;
  let removedWords = 0;

  for (const seg of segments) {
    const w = countWords(seg.text);
    if (seg.type === 'equal') equalWords += w;
    else if (seg.type === 'added') addedWords += w;
    else removedWords += w;
  }

  const denom = Math.max(stage1Words, stage2Words, 1);
  const retainedRatio = Math.min(1, equalWords / Math.max(stage1Words, 1));
  const revisionRate = Math.min(1, (addedWords + removedWords) / (stage1Words + stage2Words || 1));

  return {
    stage1Words,
    stage2Words,
    wordDelta,
    addedWords,
    removedWords,
    retainedRatio: Number((stage1Words === 0 ? (stage2Words === 0 ? 1 : 0) : retainedRatio).toFixed(3)),
    revisionRate: Number((denom === 1 && stage1Words === 0 && stage2Words === 0 ? 0 : revisionRate).toFixed(3)),
  };
}

export function applySuggestedReplacement(
  currentEssay: string,
  original: string,
  improved: string,
): { nextEssay: string; applied: boolean; mode: 'replaced' | 'appended' } {
  const trimmedOriginal = original.trim();
  const trimmedImproved = improved.trim();

  if (!trimmedImproved) {
    return { nextEssay: currentEssay, applied: false, mode: 'replaced' };
  }

  if (trimmedOriginal && currentEssay.includes(trimmedOriginal)) {
    return {
      nextEssay: currentEssay.replace(trimmedOriginal, trimmedImproved),
      applied: true,
      mode: 'replaced',
    };
  }

  const separator = currentEssay.trim().length > 0 ? '\n\n' : '';
  return {
    nextEssay: `${currentEssay.trimEnd()}${separator}${trimmedImproved}`,
    applied: true,
    mode: 'appended',
  };
}

const HISTORY_STORAGE_KEY = 'examwrite_history_v1';

export function loadSavedHistory(seedRecords: ExamSessionRecord[]): ExamSessionRecord[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return seedRecords;
  }
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(seedRecords));
      return seedRecords;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return seedRecords;
    const seedById = new Map(seedRecords.map((s) => [s.id, s]));
    return (parsed as ExamSessionRecord[]).map((rec) => {
      if (!rec.activityLogs && rec.isSample) {
        const seed = seedById.get(rec.id);
        if (seed?.activityLogs) {
          return { ...rec, activityLogs: seed.activityLogs };
        }
      }
      return rec;
    });
  } catch {
    return seedRecords;
  }
}

export function saveHistoryRecords(records: ExamSessionRecord[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(records.slice(0, 30)));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export interface ClassEvaluationStats {
  totalSubmissions: number;
  reviewedCount: number;
  avgStage1Pct: number;
  avgStage2Pct: number;
  avgDeltaPct: number;
  avgDependencyIndex: number;
}

export function computeClassStats(records: ExamSessionRecord[]): ClassEvaluationStats {
  if (records.length === 0) {
    return {
      totalSubmissions: 0,
      reviewedCount: 0,
      avgStage1Pct: 0,
      avgStage2Pct: 0,
      avgDeltaPct: 0,
      avgDependencyIndex: 0,
    };
  }

  let sumS1Pct = 0;
  let sumS2Pct = 0;
  let sumDep = 0;
  let reviewedCount = 0;

  for (const r of records) {
    const max = r.maxScore > 0 ? r.maxScore : 100;
    sumS1Pct += (r.report.stage1.totalScore / max) * 100;
    sumS2Pct += (r.report.stage2.totalScore / max) * 100;
    sumDep += r.report.comparison.dependencyIndex;
    if (r.teacherComment && r.teacherComment.trim().length > 0) {
      reviewedCount++;
    }
  }

  const n = records.length;
  const avgStage1Pct = Math.round(sumS1Pct / n);
  const avgStage2Pct = Math.round(sumS2Pct / n);

  return {
    totalSubmissions: n,
    reviewedCount,
    avgStage1Pct,
    avgStage2Pct,
    avgDeltaPct: avgStage2Pct - avgStage1Pct,
    avgDependencyIndex: Math.round(sumDep / n),
  };
}

export function updateRecordTeacherFeedback(
  records: ExamSessionRecord[],
  recordId: string,
  teacherComment: string,
  reviewedAtIso: string,
): ExamSessionRecord[] {
  const trimmed = teacherComment.trim();
  return records.map((rec) =>
    rec.id === recordId
      ? {
          ...rec,
          teacherComment: trimmed,
          teacherReviewedAt: trimmed ? reviewedAtIso : undefined,
        }
      : rec,
  );
}

