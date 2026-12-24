import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAM_PRESETS, SAMPLE_EVALUATION_RECORDS } from '../data/examPresets';
import { getUiStrings, localizePresets, localizeRecord } from './translations';

test('getUiStrings returns complete Chinese and English string dictionaries', () => {
  const zh = getUiStrings('zh');
  const en = getUiStrings('en');

  assert.equal(zh.roleStudent, '学生端');
  assert.equal(en.roleStudent, 'Student');
  assert.equal(zh.navArchive(3), '测评档案 (3)');
  assert.equal(en.navArchive(3), 'Archive (3)');
  assert.equal(zh.rubricsMeta('9.0 分制', 250), '9.0 分制 · 250 词');
  assert.equal(en.rubricsMeta('9.0 Band', 250), '9.0 Band · 250 words');
});

test('localizePresets preserves preset ids/counts while translating labels into English', () => {
  const zhPresets = localizePresets(EXAM_PRESETS, 'zh');
  const enPresets = localizePresets(EXAM_PRESETS, 'en');

  assert.equal(zhPresets.length, enPresets.length);
  assert.equal(zhPresets[0].shortName, '雅思大作文');
  assert.equal(enPresets[0].shortName, 'IELTS Task 2');
  assert.equal(enPresets[0].scaleLabel, '9.0 Band');
  assert.equal(enPresets[0].prompts[0].title, 'Remote Work & Urban Transformation');
  assert.equal(enPresets[0].dimensions[0].label, 'Task Response');
});

test('localizeRecord translates built-in sample records in English while preserving custom teacher feedback', () => {
  const sample = SAMPLE_EVALUATION_RECORDS[0];
  const enSample = localizeRecord(sample, 'en');
  assert.equal(enSample.studentName, 'Siyuan Chen');
  assert.equal(enSample.scaleLabel, '9.0 Band');
  assert.ok(enSample.teacherComment?.includes('Strong independent structure'));

  const edited = { ...sample, teacherComment: 'Custom teacher note for Siyuan.' };
  const enEdited = localizeRecord(edited, 'en');
  assert.equal(enEdited.teacherComment, 'Custom teacher note for Siyuan.');
});
