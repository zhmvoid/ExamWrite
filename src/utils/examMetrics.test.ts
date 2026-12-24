import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countWords,
  countParagraphs,
  countSentences,
  formatSeconds,
  computeDiffSegments,
  computeRevisionMetrics,
  applySuggestedReplacement,
  computeClassStats,
  updateRecordTeacherFeedback,
} from './examMetrics';
import type { ExamSessionRecord } from '../types/exam';

test('countWords handles whitespace, newlines, and punctuation properly', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords('   \n\t  '), 0);
  assert.equal(countWords('Remote work boosts productivity.'), 4);
  assert.equal(countWords('First paragraph.\n\nSecond paragraph has five words.'), 7);
});

test('countParagraphs and countSentences split academic prose accurately', () => {
  const essay = 'First sentence. Second sentence!\n\nThird sentence? Fourth sentence.';
  assert.equal(countParagraphs(essay), 2);
  assert.equal(countSentences(essay), 4);
});

test('formatSeconds formats mm:ss with zero padding and clamps negatives', () => {
  assert.equal(formatSeconds(0), '00:00');
  assert.equal(formatSeconds(65), '01:05');
  assert.equal(formatSeconds(1500), '25:00');
  assert.equal(formatSeconds(-10), '00:00');
});

test('computeDiffSegments highlights additions and removals cleanly', () => {
  const diff = computeDiffSegments(
    'Technology makes people lazy.',
    'Modern technology often makes individuals less active.',
  );
  assert.ok(diff.some((d) => d.type === 'removed' && d.text.includes('Technology')));
  assert.ok(diff.some((d) => d.type === 'added' && d.text.includes('Modern technology')));
  assert.ok(diff.some((d) => d.type === 'equal' && d.text.includes('makes')));
});

test('computeRevisionMetrics calculates delta and revision ratio', () => {
  const s1 = 'AI helps students learn faster. However, students may rely too much on AI.';
  const s2 =
    'Artificial intelligence empowers students to acquire knowledge efficiently. Nevertheless, excessive reliance may erode critical thinking.';
  const metrics = computeRevisionMetrics(s1, s2);
  assert.equal(metrics.stage1Words, 13);
  assert.equal(metrics.stage2Words, 15);
  assert.equal(metrics.wordDelta, 2);
  assert.ok(metrics.addedWords > 0);
  assert.ok(metrics.removedWords > 0);
  assert.ok(metrics.revisionRate > 0.3 && metrics.revisionRate <= 1);
});

test('applySuggestedReplacement replaces verbatim match or appends cleanly', () => {
  const essay = 'First sentence. People like using phones every day. Final sentence.';
  const replaced = applySuggestedReplacement(
    essay,
    'People like using phones every day.',
    'Individuals increasingly depend on smartphones in daily routines.',
  );
  assert.equal(replaced.applied, true);
  assert.equal(replaced.mode, 'replaced');
  assert.ok(replaced.nextEssay.includes('Individuals increasingly depend on smartphones'));
  assert.ok(!replaced.nextEssay.includes('People like using phones every day.'));

  const appended = applySuggestedReplacement(
    essay,
    'Non-existent sentence',
    'Furthermore, empirical evidence supports this perspective.',
  );
  assert.equal(appended.applied, true);
  assert.equal(appended.mode, 'appended');
  assert.ok(appended.nextEssay.endsWith('Furthermore, empirical evidence supports this perspective.'));
});

test('computeClassStats and updateRecordTeacherFeedback work accurately', () => {
  const baseRecord = {
    id: 'r1',
    createdAt: '2026-12-16T10:00:00.000Z',
    studentName: '测试学生',
    examPresetId: 'ielts_task2',
    examName: 'IELTS',
    scaleLabel: '9.0 分制',
    maxScore: 9,
    targetWords: 250,
    promptTitle: 'Topic',
    promptText: 'Prompt',
    strictNoPaste: true,
    stage1Essay: 'A',
    stage1WordCount: 200,
    stage1DurationSec: 600,
    stage2Essay: 'B',
    stage2WordCount: 260,
    stage2DurationSec: 300,
    aiLogs: [],
    report: {
      stage1: { totalScore: 6, cefrLevel: 'B2', summary: '', strengths: [], weaknesses: [], dimensions: [] },
      stage2: { totalScore: 7.5, cefrLevel: 'C1', summary: '', strengths: [], weaknesses: [], dimensions: [] },
      comparison: {
        scoreDelta: 1.5,
        dependencyIndex: 40,
        usageStyleLabel: '精准润色',
        usageAnalysis: '',
        keyImprovements: [],
        studyPlan: [],
      },
    },
  } as ExamSessionRecord;

  const emptyStats = computeClassStats([]);
  assert.equal(emptyStats.totalSubmissions, 0);
  assert.equal(emptyStats.avgStage1Pct, 0);

  const updated = updateRecordTeacherFeedback([baseRecord], 'r1', '  逻辑清晰，注意词数  ', '2026-12-17T08:00:00.000Z');
  assert.equal(updated[0].teacherComment, '逻辑清晰，注意词数');
  assert.equal(updated[0].teacherReviewedAt, '2026-12-17T08:00:00.000Z');

  const stats = computeClassStats(updated);
  assert.equal(stats.totalSubmissions, 1);
  assert.equal(stats.reviewedCount, 1);
  assert.equal(stats.avgStage1Pct, 67);
  assert.equal(stats.avgStage2Pct, 83);
  assert.equal(stats.avgDeltaPct, 16);
  assert.equal(stats.avgDependencyIndex, 40);
});

