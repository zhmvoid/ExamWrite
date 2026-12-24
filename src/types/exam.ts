export type UserRole = 'student' | 'teacher';

export type Locale = 'zh' | 'en';

export type ExamPresetId = 'ielts_task2' | 'toefl_independent' | 'cet6' | 'kaoyan_1' | 'custom';

export type AppScreen = 'lobby' | 'stage1' | 'stage2' | 'report' | 'archive' | 'rubrics';

export type AiAssistMode = 'grammar' | 'lexical' | 'arguments' | 'coherence' | 'custom';

export interface RubricDimensionSpec {
  key: string;
  label: string;
  englishLabel: string;
  description: string;
}

export interface ExamPromptItem {
  id: string;
  title: string;
  topicTag: string;
  promptText: string;
  tips: string;
}

export interface ExamPreset {
  id: ExamPresetId;
  name: string;
  shortName: string;
  scaleLabel: string;
  maxScore: number;
  scoreStep: number;
  targetWords: number;
  recommendedStage1Min: number;
  recommendedStage2Min: number;
  description: string;
  dimensions: RubricDimensionSpec[];
  prompts: ExamPromptItem[];
}

export interface PublishedExamTask {
  id: string;
  presetId: ExamPresetId;
  title: string;
  promptText: string;
  targetWords: number;
  stage1Minutes: number;
  stage2Minutes: number;
  strictNoPaste: boolean;
  publishedAt: string;
}

export interface AiSuggestionItem {
  title: string;
  original: string;
  improved: string;
  explanation: string;
}

export interface AiAssistResponse {
  summary: string;
  suggestions: AiSuggestionItem[];
}

export interface AiInteractionLog {
  id: string;
  timestamp: string;
  mode: AiAssistMode;
  userQuery: string;
  summary: string;
  suggestions: AiSuggestionItem[];
  appliedCount: number;
}

export interface DimensionEvaluation {
  key: string;
  label: string;
  score: number;
  maxScore: number;
  comment: string;
}

export interface StageEvaluation {
  totalScore: number;
  cefrLevel: string;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  dimensions: DimensionEvaluation[];
}

export interface ImprovementHighlight {
  category: string;
  beforeQuote: string;
  afterQuote: string;
  explanation: string;
}

export interface DualComparisonEvaluation {
  scoreDelta: number;
  dependencyIndex: number;
  usageStyleLabel: string;
  usageAnalysis: string;
  keyImprovements: ImprovementHighlight[];
  studyPlan: string[];
}

export interface DualEvaluationReport {
  stage1: StageEvaluation;
  stage2: StageEvaluation;
  comparison: DualComparisonEvaluation;
}

export type ExamActivityType =
  | 'exam_started'
  | 'first_input'
  | 'writing_milestone'
  | 'writing_burst'
  | 'paste_blocked'
  | 'paste_allowed'
  | 'copy_action'
  | 'window_blur'
  | 'window_focus'
  | 'tips_toggled'
  | 'diff_toggled'
  | 'stage1_submitted'
  | 'ai_requested'
  | 'ai_succeeded'
  | 'ai_failed'
  | 'ai_suggestion_applied'
  | 'ai_suggestion_copied'
  | 'stage2_submitted'
  | 'evaluation_completed';

export interface ExamActivityEvent {
  id: string;
  timestamp: string;
  elapsedSec: number;
  stage: 'stage1' | 'stage2';
  type: ExamActivityType;
  detail?: string;
  wordCount?: number;
  meta?: Record<string, number | string | boolean>;
}

export interface ExamSessionRecord {
  id: string;
  createdAt: string;
  isSample?: boolean;
  studentName?: string;
  teacherComment?: string;
  teacherReviewedAt?: string;
  examPresetId: ExamPresetId;
  examName: string;
  scaleLabel: string;
  maxScore: number;
  targetWords: number;
  promptTitle: string;
  promptText: string;
  strictNoPaste: boolean;
  stage1Essay: string;
  stage1WordCount: number;
  stage1DurationSec: number;
  stage2Essay: string;
  stage2WordCount: number;
  stage2DurationSec: number;
  aiLogs: AiInteractionLog[];
  activityLogs?: ExamActivityEvent[];
  report: DualEvaluationReport;
}
