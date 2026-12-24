import test from 'node:test';
import assert from 'node:assert/strict';
import {
  activityEventsToCsv,
  createActivityEvent,
  filterActivityEvents,
  formatActivityDetail,
  formatActivityLabel,
  summarizeActivityLogs,
} from './activityLog.ts';
import type { ExamActivityEvent } from '../types/exam.ts';

test('createActivityEvent calculates elapsed seconds accurately', () => {
  const ev = createActivityEvent({
    stage: 'stage1',
    type: 'paste_blocked',
    startedAtMs: 10_000,
    nowMs: 55_500,
    wordCount: 42,
    meta: { chars: 120 },
  });
  assert.equal(ev.elapsedSec, 45);
  assert.equal(ev.stage, 'stage1');
  assert.equal(ev.wordCount, 42);
  assert.equal(ev.meta?.chars, 120);
});

test('summarizeActivityLogs aggregates tab switches, away seconds, paste blocks, and AI events', () => {
  const events: ExamActivityEvent[] = [
    { id: '1', timestamp: '2026-01-01T00:00:00Z', elapsedSec: 0, stage: 'stage1', type: 'exam_started' },
    { id: '2', timestamp: '2026-01-01T00:00:18Z', elapsedSec: 18, stage: 'stage1', type: 'first_input' },
    { id: '3', timestamp: '2026-01-01T00:01:00Z', elapsedSec: 60, stage: 'stage1', type: 'window_blur' },
    { id: '4', timestamp: '2026-01-01T00:01:12Z', elapsedSec: 72, stage: 'stage1', type: 'window_focus', meta: { awaySec: 12 } },
    { id: '5', timestamp: '2026-01-01T00:02:00Z', elapsedSec: 120, stage: 'stage1', type: 'paste_blocked', meta: { chars: 85 } },
    { id: '6', timestamp: '2026-01-01T00:05:00Z', elapsedSec: 300, stage: 'stage2', type: 'ai_requested' },
    { id: '7', timestamp: '2026-01-01T00:05:04Z', elapsedSec: 304, stage: 'stage2', type: 'ai_suggestion_applied' },
    { id: '8', timestamp: '2026-01-01T00:05:10Z', elapsedSec: 310, stage: 'stage2', type: 'ai_suggestion_copied' },
    { id: '9', timestamp: '2026-01-01T00:05:20Z', elapsedSec: 320, stage: 'stage2', type: 'copy_action', meta: { chars: 40 } },
  ];

  const stats = summarizeActivityLogs(events);
  assert.equal(stats.totalEvents, 9);
  assert.equal(stats.stage1InputDelaySec, 18);
  assert.equal(stats.tabSwitchCount, 1);
  assert.equal(stats.totalAwaySec, 12);
  assert.equal(stats.pasteBlockedCount, 1);
  assert.equal(stats.aiRequestCount, 1);
  assert.equal(stats.aiAppliedCount, 1);
  assert.equal(stats.aiCopiedCount, 1);
  assert.equal(stats.copyCount, 1);
});

test('filterActivityEvents and bilingual formatters work cleanly', () => {
  const events: ExamActivityEvent[] = [
    { id: '1', timestamp: '2026-01-01T00:00:00Z', elapsedSec: 0, stage: 'stage1', type: 'paste_blocked', meta: { chars: 50 } },
    { id: '2', timestamp: '2026-01-01T00:02:00Z', elapsedSec: 120, stage: 'stage2', type: 'ai_requested', detail: 'Grammar' },
  ];
  assert.equal(filterActivityEvents(events, 'integrity').length, 1);
  assert.equal(filterActivityEvents(events, 'ai').length, 1);
  assert.equal(formatActivityLabel('paste_blocked', 'zh'), '粘贴被拦截');
  assert.equal(formatActivityLabel('paste_blocked', 'en'), 'Paste Blocked');
  assert.match(formatActivityDetail(events[0], 'zh'), /50 字符/);
  assert.match(formatActivityDetail(events[0], 'en'), /50 chars/);

  const csv = activityEventsToCsv(events, 'en');
  assert.match(csv, /Elapsed,Timestamp,Stage,Action,Word Count,Detail/);
  assert.match(csv, /Paste Blocked/);
});
