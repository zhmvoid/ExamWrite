import type { ExamPreset, ExamPresetId, ExamSessionRecord, Locale } from '../types/exam';

export const LOCALE_STORAGE_KEY = 'examwrite_locale_v1';

export function loadSavedLocale(): Locale {
  if (typeof window === 'undefined' || !window.localStorage) return 'zh';
  try {
    const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return raw === 'en' ? 'en' : 'zh';
  } catch {
    return 'zh';
  }
}

export function saveLocalePreference(locale: Locale): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // ignore
  }
}

export interface UiStrings {
  htmlTitle: string;
  brandTitle: string;
  navAriaLabel: string;
  mobileNavAriaLabel: string;
  navLobbyStudent: string;
  navLobbyTeacher: string;
  navExamRoom: string;
  navArchive: (count: number) => string;
  navArchiveShort: (count: number) => string;
  navRubrics: string;
  navRubricsShort: string;
  ctaBackToLobby: string;
  ctaStartExam: string;
  ctaTryExam: string;

  roleSwitchAriaLabel: string;
  roleStudent: string;
  roleTeacher: string;
  roleStatusStudent: (name: string) => string;
  roleStatusTeacher: string;
  defaultStudentName: string;
  defaultCustomTitle: string;
  defaultTaskTitle: string;
  teacherTaskTips: string;

  languageSwitchAriaLabel: string;
  langZh: string;
  langEn: string;

  lobbyTitle: string;
  lobbySubtitle: string;
  step1Label: string;
  step1Desc: string;
  step2Label: string;
  step2Desc: string;
  step3Label: string;
  step3Desc: string;
  publishedTaskPrefix: string;
  publishedTaskMeta: (words: number, s1: number, s2: number) => string;
  enterPublishedTask: string;
  acceptTaskCta: string;
  noTaskTitle: string;
  noTaskDesc: string;
  goToTeacherBtn: string;
  strictModeLabel: string;
  examConfigTitle: string;
  studentNameLabel: string;
  studentNamePlaceholder: string;
  examPresetTablistAria: string;
  selectPromptAria: string;
  customTitleAria: string;
  customTitlePlaceholder: string;
  customPromptAria: string;
  customPromptPlaceholder: string;
  presetStandardMeta: (s1: number, s2: number, words: number) => string;
  sampleReportBtn: string;
  startStage1Btn: string;
  rubricDimensionsHeading: string;
  targetWordsBadge: (words: number) => string;

  teacherTitle: string;
  teacherSubtitle: string;
  classStatsAria: string;
  kpiTotalReviewed: string;
  kpiReviewedSuffix: (n: number) => string;
  kpiAvgStage1: string;
  kpiAvgStage2: string;
  kpiAvgDependency: string;
  submissionsTitle: string;
  filterAll: (n: number) => string;
  filterPending: string;
  filterReviewed: string;
  emptyFilteredSubmissions: string;
  anonymousStudent: string;
  statusReviewed: string;
  statusPending: string;
  submissionStats: (s1Words: number, s2Words: number, aiCount: number, dep: number) => string;
  scoreUnit: (delta: number) => string;
  viewFeedbackBtn: string;
  reviewCompareBtn: string;
  publishFormTitle: string;
  publishedCountBadge: string;
  examTypeLabel: string;
  taskTitleLabel: string;
  promptEnglishLabel: string;
  targetWordsShort: string;
  closedBookMinLabel: string;
  aiAssistMinLabel: string;
  wordsUnit: (w: number) => string;
  minutesUnit: (m: number) => string;
  teacherStrictLabel: string;
  publishBtn: string;
  publishedNotice: string;

  stage1Badge: string;
  stage2Badge: string;
  remainingTimeAria: string;
  wordsCounterSuffix: (target: number) => string;
  confirmEarlySubmitBtn: string;
  submitStage1Btn: string;
  evaluatingBtn: string;
  submitStage2Btn: string;
  evaluatingBanner: string;
  collapseTips: string;
  examTipsBtn: string;
  stage1EditorTitle: string;
  stage2EditorTitle: string;
  paragraphUnit: (n: number) => string;
  noPasteTag: string;
  backToEditorBtn: string;
  compareDraftsBtn: string;
  pasteBlockedMsg: string;
  closeBtn: string;
  diffAriaLabel: string;
  revisionRateLabel: string;
  diffAddedLegend: string;
  diffRemovedLegend: string;
  stage1EditorAria: string;
  stage2EditorAria: string;
  stage1EditorPlaceholder: string;
  stage2EditorPlaceholder: string;
  aiLockedTitle: string;
  aiLockedSubtitle: string;
  aiCopilotTitle: string;
  aiCopilotMeta: (calls: number, revisionPct: number) => string;
  aiModes: Record<'grammar' | 'lexical' | 'arguments' | 'coherence', string>;
  aiEmptyState: string;
  aiLoadingState: string;
  aiEmptyEssayError: string;
  aiRequestFailed: (status: number) => string;
  aiGenericError: string;
  appliedBtn: string;
  replaceBtn: string;
  appendBtn: string;
  copiedBtn: string;
  copyBtn: string;
  aiCustomInputAria: string;
  aiCustomPlaceholder: string;
  aiSendAria: string;

  reportTitlePrefix: string;
  backToListBtn: string;
  backToTeacherBtn: string;
  practiceAgainBtn: string;
  overviewAria: string;
  cardStage1Header: string;
  cardStage2Header: string;
  cardDependencyHeader: string;
  durationAndWords: (time: string, words: number) => string;
  durationWordsAndAi: (time: string, words: number, calls: number) => string;
  dependencyLabel: string;
  retainedLabel: (pct: number) => string;
  revisionRatePctLabel: (pct: number) => string;
  teacherFeedbackTitle: string;
  reviewedOnLabel: (date: string) => string;
  teacherFeedbackAria: string;
  teacherFeedbackPlaceholder: string;
  saveFeedbackBtn: string;
  savedFeedbackNotice: string;
  reportTabsAria: string;
  tabDimensions: string;
  tabUpgrades: string;
  tabFulltext: string;
  tabActivity: (count: number) => string;
  activitySummaryTabSwitches: string;
  activitySummaryAwayTime: (sec: number) => string;
  activitySummaryPasteBlocked: string;
  activitySummaryAiOps: string;
  activitySummaryAiApplied: (n: number) => string;
  activitySummaryTotal: string;
  activityFilterAll: string;
  activityFilterStage1: string;
  activityFilterStage2: string;
  activityFilterIntegrity: string;
  activityFilterAi: string;
  activityExportCsv: string;
  activityEmpty: string;
  activityColTime: string;
  activityColStage: string;
  activityColAction: string;
  activityColDetail: string;
  activityColWords: string;
  activityStage1Short: string;
  activityStage2Short: string;
  activityIntegrityBadge: (tabSwitches: number, pasteBlocked: number) => string;
  fourDimComparisonTitle: string;
  legendClosedBook: string;
  legendAssisted: string;
  closedBookPrefix: string;
  assistedPrefix: string;
  noCommentFallback: string;
  stage1StrengthsWeaknesses: string;
  stage2StrengthsWeaknesses: string;
  keyUpgradesTitle: string;
  noUpgradesMsg: string;
  studyPlanTitle: string;
  fulltextCompareTitle: string;
  diffViewBtn: string;
  splitViewBtn: string;
  stage1DraftHeading: (words: number) => string;
  stage2DraftHeading: (words: number) => string;
  aiLogsHeading: (count: number) => string;
  noAiCallsMsg: string;
  adoptedCount: (n: number) => string;

  archiveTitle: string;
  archiveSubtitle: string;
  startNewExamBtn: string;
  emptyArchive: string;
  hasTeacherFeedbackTag: string;
  archiveRecordMeta: (s1Words: number, s1Time: string, s2Words: number, aiCount: number) => string;
  viewReportBtn: string;
  deleteRecordAria: (title: string) => string;

  rubricsTitle: string;
  rubricsSubtitle: string;
  rubricsMeta: (scale: string, words: number) => string;

  evalFailedFallback: string;
  evalStatusFailed: (status: number) => string;
}

const ZH_STRINGS: UiStrings = {
  htmlTitle: '英语写作双阶段模拟考场',
  brandTitle: 'ExamWrite',
  navAriaLabel: '主导航',
  mobileNavAriaLabel: '移动端导航',
  navLobbyStudent: '考场大厅',
  navLobbyTeacher: '教师台',
  navExamRoom: '模拟考场',
  navArchive: (count) => `测评档案 (${count})`,
  navArchiveShort: (count) => `档案 (${count})`,
  navRubrics: '评分标准',
  navRubricsShort: '标准',
  ctaBackToLobby: '返回大厅',
  ctaStartExam: '开始模考',
  ctaTryExam: '体验模考',

  roleSwitchAriaLabel: '身份角色切换',
  roleStudent: '学生端',
  roleTeacher: '教师端',
  roleStatusStudent: (name) => `当前身份：学生（${name}）`,
  roleStatusTeacher: '当前身份：教师（可出题、查看双阶段对比并批注）',
  defaultStudentName: '李明轩',
  defaultCustomTitle: '自定义写作题',
  defaultTaskTitle: '课堂模拟写作任务',
  teacherTaskTips: '教师下发考题',

  languageSwitchAriaLabel: '界面语言切换',
  langZh: '中文',
  langEn: 'EN',

  lobbyTitle: '双阶段写作考场',
  lobbySubtitle: '',
  step1Label: '闭卷独立写作',
  step1Desc: '',
  step2Label: 'AI 协同润色',
  step2Desc: '',
  step3Label: '双阶段对比测评',
  step3Desc: '',
  publishedTaskPrefix: '教师布置任务',
  publishedTaskMeta: (words, s1, s2) => `闭卷 ${s1} 分钟 → AI 协同 ${s2} 分钟 · 目标 ${words} 词`,
  enterPublishedTask: '接受任务并开始',
  acceptTaskCta: '接受任务',
  noTaskTitle: '暂无教师布置的任务',
  noTaskDesc: '教师在教师端发布考题后，任务会显示在这里供你直接接受并进入考场。',
  goToTeacherBtn: '前往教师端布置',
  strictModeLabel: '阶段一禁粘贴纠错',
  examConfigTitle: '选择考试与题目',
  studentNameLabel: '考生姓名',
  studentNamePlaceholder: '输入姓名',
  examPresetTablistAria: '考试类型选择',
  selectPromptAria: '选择考试题目',
  customTitleAria: '题目名称',
  customTitlePlaceholder: '输入题目名称',
  customPromptAria: '英文题干内容',
  customPromptPlaceholder: '输入英文写作题干（至少 12 个字符）...',
  presetStandardMeta: (s1, s2, words) => `标准流程：闭卷 ${s1} 分钟 → AI 协同 ${s2} 分钟 · 目标 ${words} 词`,
  sampleReportBtn: '示例报告',
  startStage1Btn: '进入第一阶段闭卷',
  rubricDimensionsHeading: '测评维度',
  targetWordsBadge: (words) => `目标 ${words} 词`,

  teacherTitle: '教师管理与批阅台',
  teacherSubtitle: '查看学生闭卷与 AI 协同两次成绩对比，并向学生端下发指定考题。',
  classStatsAria: '班级测评统计',
  kpiTotalReviewed: '答卷总数 / 已批阅',
  kpiReviewedSuffix: (n) => `/ ${n} 已批`,
  kpiAvgStage1: '闭卷平均得分率',
  kpiAvgStage2: 'AI 协同平均得分率',
  kpiAvgDependency: '平均 AI 依赖度',
  submissionsTitle: '学生双阶段答卷',
  filterAll: (n) => `全部 (${n})`,
  filterPending: '待批阅',
  filterReviewed: '已批阅',
  emptyFilteredSubmissions: '当前筛选下暂无学生答卷。',
  anonymousStudent: '匿名考生',
  statusReviewed: '已批阅',
  statusPending: '待批阅',
  submissionStats: (s1Words, s2Words, aiCount, dep) =>
    `闭卷 ${s1Words} 词 → 协同 ${s2Words} 词 · AI ${aiCount} 次 · 依赖度 ${dep}%`,
  scoreUnit: (delta) => `${delta > 0 ? `+${delta}` : delta} 分`,
  viewFeedbackBtn: '查看批注',
  reviewCompareBtn: '批阅对比',
  publishFormTitle: '向学生端布置考题',
  publishedCountBadge: '当前已发布 1 项',
  examTypeLabel: '考试类型',
  taskTitleLabel: '任务标题',
  promptEnglishLabel: '英文题干',
  targetWordsShort: '目标词数',
  closedBookMinLabel: '闭卷限时',
  aiAssistMinLabel: 'AI 协同限时',
  wordsUnit: (w) => `${w} 词`,
  minutesUnit: (m) => `${m} 分钟`,
  teacherStrictLabel: '阶段一强制禁粘贴与拼写提示',
  publishBtn: '发布到学生端',
  publishedNotice: '已发布',

  stage1Badge: '阶段一 · 闭卷禁 AI',
  stage2Badge: '阶段二 · AI 已解锁',
  remainingTimeAria: '阶段剩余时间',
  wordsCounterSuffix: (target) => `/ ${target} 词`,
  confirmEarlySubmitBtn: '确认字数偏少并提交',
  submitStage1Btn: '提交原稿，解锁 AI',
  evaluatingBtn: '测评生成中...',
  submitStage2Btn: '提交终稿并生成双测评',
  evaluatingBanner: '正在生成双阶段独立对比测评（约需 20–40 秒）...',
  collapseTips: '收起提示',
  examTipsBtn: '审题提示',
  stage1EditorTitle: '独立作答区',
  stage2EditorTitle: '协同修改区',
  paragraphUnit: (n) => `${n} 段`,
  noPasteTag: '禁粘贴',
  backToEditorBtn: '返回编辑',
  compareDraftsBtn: '原稿对比',
  pasteBlockedMsg: '闭卷模式已禁止粘贴外部文本。',
  closeBtn: '关闭',
  diffAriaLabel: '与第一阶段原稿对比视图',
  revisionRateLabel: '修改率',
  diffAddedLegend: '绿底：新增',
  diffRemovedLegend: '红线：删除',
  stage1EditorAria: '第一阶段英文作文编辑器',
  stage2EditorAria: '第二阶段英文作文编辑器',
  stage1EditorPlaceholder: '在此独立撰写英文作文（闭卷阶段禁止调用 AI）...',
  stage2EditorPlaceholder: '在原稿基础上使用右侧 AI 助手润色提升...',
  aiLockedTitle: 'AI 助手已锁定',
  aiLockedSubtitle: '提交第一阶段原稿后解锁',
  aiCopilotTitle: 'AI 写作助手',
  aiCopilotMeta: (calls, revisionPct) => `调用 ${calls} 次 · 修改率 ${revisionPct}%`,
  aiModes: {
    grammar: '语法诊断',
    lexical: '词汇与句式',
    arguments: '论点拓展',
    coherence: '逻辑衔接',
  },
  aiEmptyState: '点击上方功能或输入指令开始润色，调用记录将计入最终测评。',
  aiLoadingState: '正在分析作文并生成修改建议...',
  aiEmptyEssayError: '请先输入正文再调用 AI。',
  aiRequestFailed: (status) => `请求失败 (${status})`,
  aiGenericError: 'AI 调用失败，请重试。',
  appliedBtn: '已应用',
  replaceBtn: '一键替换',
  appendBtn: '插入文末',
  copiedBtn: '已复制',
  copyBtn: '复制',
  aiCustomInputAria: '向 AI 写作助手提问或下达改写指令',
  aiCustomPlaceholder: '输入指令，如：升级第二段首句...',
  aiSendAria: '发送 AI 指令',

  reportTitlePrefix: '双阶段对比测评：',
  backToListBtn: '返回列表',
  backToTeacherBtn: '返回教师台',
  practiceAgainBtn: '再练一次',
  overviewAria: '双阶段成绩总览',
  cardStage1Header: '第一次 · 闭卷独立（无 AI）',
  cardStage2Header: '第二次 · AI 协同终稿',
  cardDependencyHeader: 'AI 依赖度与诊断',
  durationAndWords: (time, words) => `用时 ${time} · ${words} 词`,
  durationWordsAndAi: (time, words, calls) => `用时 ${time} · ${words} 词 · AI ${calls} 次`,
  dependencyLabel: 'AI 辅助依赖度',
  retainedLabel: (pct) => `原稿保留 ${pct}%`,
  revisionRatePctLabel: (pct) => `修改率 ${pct}%`,
  teacherFeedbackTitle: '教师评语',
  reviewedOnLabel: (date) => `批阅于 ${date}`,
  teacherFeedbackAria: '教师批阅评语',
  teacherFeedbackPlaceholder: '输入对学生闭卷水平及 AI 协同改写表现的点评...',
  saveFeedbackBtn: '保存评语',
  savedFeedbackNotice: '已保存',
  reportTabsAria: '测评详情切换',
  tabDimensions: '维度评分',
  tabUpgrades: '改写亮点与建议',
  tabFulltext: '两稿对照与 AI 记录',
  tabActivity: (count) => `操作日志 (${count})`,
  activitySummaryTabSwitches: '切屏次数',
  activitySummaryAwayTime: (sec) => `累计离开 ${sec}s`,
  activitySummaryPasteBlocked: '阶段一粘贴拦截',
  activitySummaryAiOps: 'AI 调用 / 采纳',
  activitySummaryAiApplied: (n) => `采纳 ${n} 次`,
  activitySummaryTotal: '总操作记录',
  activityFilterAll: '全部',
  activityFilterStage1: '阶段一',
  activityFilterStage2: '阶段二',
  activityFilterIntegrity: '切屏与粘贴',
  activityFilterAi: 'AI 交互',
  activityExportCsv: '导出 CSV',
  activityEmpty: '当前筛选下暂无操作记录。',
  activityColTime: '考试耗时',
  activityColStage: '阶段',
  activityColAction: '操作',
  activityColDetail: '详情',
  activityColWords: '词数',
  activityStage1Short: '闭卷',
  activityStage2Short: '协同',
  activityIntegrityBadge: (tabSwitches, pasteBlocked) => {
    const parts: string[] = [];
    if (tabSwitches > 0) parts.push(`切屏 ${tabSwitches} 次`);
    if (pasteBlocked > 0) parts.push(`拦截粘贴 ${pasteBlocked} 次`);
    return parts.join(' · ');
  },
  fourDimComparisonTitle: '四维评分对比',
  legendClosedBook: '闭卷',
  legendAssisted: '协同',
  closedBookPrefix: '闭卷：',
  assistedPrefix: '协同：',
  noCommentFallback: '暂无',
  stage1StrengthsWeaknesses: '闭卷阶段 · 优势与短板',
  stage2StrengthsWeaknesses: '协同阶段 · 提升与待改',
  keyUpgradesTitle: '关键句改写对比',
  noUpgradesMsg: '两稿变动较小，暂无典型改写例句。',
  studyPlanTitle: '后续提分建议',
  fulltextCompareTitle: '两稿全文对照',
  diffViewBtn: '修订视图',
  splitViewBtn: '双栏原文',
  stage1DraftHeading: (words) => `闭卷原稿（${words} 词）`,
  stage2DraftHeading: (words) => `AI 协同终稿（${words} 词）`,
  aiLogsHeading: (count) => `AI 调用记录（${count} 次）`,
  noAiCallsMsg: '本次未调用 AI 助手。',
  adoptedCount: (n) => `采纳 ${n} 处`,

  archiveTitle: '测评档案',
  archiveSubtitle: '查看历次闭卷与 AI 协同两次测评对比。',
  startNewExamBtn: '开始新模考',
  emptyArchive: '暂无记录',
  hasTeacherFeedbackTag: '含教师评语',
  archiveRecordMeta: (s1Words, s1Time, s2Words, aiCount) =>
    `${s1Words} 词 (${s1Time}) → ${s2Words} 词 · AI ${aiCount} 次`,
  viewReportBtn: '查看报告',
  deleteRecordAria: (title) => `删除测评记录 ${title}`,

  rubricsTitle: '评分标准',
  rubricsSubtitle: '闭卷与 AI 协同两阶段均采用以下同尺度评分矩阵。',
  rubricsMeta: (scale, words) => `${scale} · ${words} 词`,

  evalFailedFallback: '测评生成异常，请重试。',
  evalStatusFailed: (status) => `测评请求失败 (${status})`,
};

const EN_STRINGS: UiStrings = {
  htmlTitle: 'ExamWrite · Two-Stage English Writing Simulator',
  brandTitle: 'ExamWrite',
  navAriaLabel: 'Primary Navigation',
  mobileNavAriaLabel: 'Mobile Navigation',
  navLobbyStudent: 'Lobby',
  navLobbyTeacher: 'Teacher Desk',
  navExamRoom: 'Exam Room',
  navArchive: (count) => `Archive (${count})`,
  navArchiveShort: (count) => `Archive (${count})`,
  navRubrics: 'Rubrics',
  navRubricsShort: 'Rubrics',
  ctaBackToLobby: 'Back to Lobby',
  ctaStartExam: 'Start Exam',
  ctaTryExam: 'Try Exam',

  roleSwitchAriaLabel: 'Role Switcher',
  roleStudent: 'Student',
  roleTeacher: 'Teacher',
  roleStatusStudent: (name) => `Active Role: Student (${name})`,
  roleStatusTeacher: 'Active Role: Teacher (Assign tasks, compare stages & grade)',
  defaultStudentName: 'Alex Li',
  defaultCustomTitle: 'Custom Writing Prompt',
  defaultTaskTitle: 'Class Writing Assignment',
  teacherTaskTips: 'Assigned by Teacher',

  languageSwitchAriaLabel: 'Interface Language',
  langZh: '中文',
  langEn: 'EN',

  lobbyTitle: 'Two-Stage Writing Exam',
  lobbySubtitle: 'Write Stage 1 closed-book without AI, unlock AI revision in Stage 2, then compare both scores.',
  step1Label: '01. Closed-Book Draft',
  step1Desc: 'AI & paste locked. Timed solo writing captures your true baseline.',
  step2Label: '02. AI-Assisted Revision',
  step2Desc: 'Unlock targeted grammar, lexical & logic coaching with live diff.',
  step3Label: '03. Dual Evaluation',
  step3Desc: 'Compare Stage 1 vs. Stage 2 scores, AI reliance, and study plan.',
  publishedTaskPrefix: 'Assigned Task',
  publishedTaskMeta: (words, s1, s2) => `Stage 1 (${s1}m) → Stage 2 (${s2}m) · Target ${words} words`,
  enterPublishedTask: 'Accept & Start Exam',
  acceptTaskCta: 'Start Task',
  noTaskTitle: 'No Task Assigned Yet',
  noTaskDesc: 'Once your teacher publishes a writing task in Teacher view, it will appear here ready to start.',
  goToTeacherBtn: 'Assign in Teacher View',
  strictModeLabel: 'No paste / spellcheck in Stage 1',
  examConfigTitle: 'Select Exam & Prompt',
  studentNameLabel: 'Candidate',
  studentNamePlaceholder: 'Enter name',
  examPresetTablistAria: 'Exam Type Selector',
  selectPromptAria: 'Select Essay Prompt',
  customTitleAria: 'Prompt Title',
  customTitlePlaceholder: 'Prompt Title',
  customPromptAria: 'English Prompt Text',
  customPromptPlaceholder: 'Enter English essay prompt (min. 12 characters)...',
  presetStandardMeta: (s1, s2, words) => `Standard flow: Stage 1 (${s1}m) → Stage 2 (${s2}m) · Target ${words} words`,
  sampleReportBtn: 'Sample Report',
  startStage1Btn: 'Start Stage 1',
  rubricDimensionsHeading: 'Rubric Dimensions',
  targetWordsBadge: (words) => `${words} words`,

  teacherTitle: 'Teacher Grading & Task Desk',
  teacherSubtitle: 'Compare student Stage 1 vs. Stage 2 scores, leave feedback, and publish assignments.',
  classStatsAria: 'Class Assessment Metrics',
  kpiTotalReviewed: 'Submissions / Reviewed',
  kpiReviewedSuffix: (n) => `/ ${n} reviewed`,
  kpiAvgStage1: 'Avg. Closed-Book Score',
  kpiAvgStage2: 'Avg. AI-Assisted Score',
  kpiAvgDependency: 'Avg. AI Dependency',
  submissionsTitle: 'Student Submissions',
  filterAll: (n) => `All (${n})`,
  filterPending: 'Pending',
  filterReviewed: 'Reviewed',
  emptyFilteredSubmissions: 'No submissions match this filter.',
  anonymousStudent: 'Anonymous',
  statusReviewed: 'Reviewed',
  statusPending: 'Pending',
  submissionStats: (s1Words, s2Words, aiCount, dep) =>
    `Stage 1: ${s1Words}w → Stage 2: ${s2Words}w · AI ${aiCount} calls · Dep. ${dep}%`,
  scoreUnit: (delta) => `${delta > 0 ? `+${delta}` : delta} pts`,
  viewFeedbackBtn: 'View Review',
  reviewCompareBtn: 'Grade & Compare',
  publishFormTitle: 'Assign Task to Students',
  publishedCountBadge: '1 Active Task',
  examTypeLabel: 'Exam Format',
  taskTitleLabel: 'Task Title',
  promptEnglishLabel: 'English Prompt',
  targetWordsShort: 'Target Words',
  closedBookMinLabel: 'Stage 1 Limit',
  aiAssistMinLabel: 'Stage 2 Limit',
  wordsUnit: (w) => `${w} words`,
  minutesUnit: (m) => `${m} min`,
  teacherStrictLabel: 'Enforce no-paste & no-spellcheck in Stage 1',
  publishBtn: 'Publish to Students',
  publishedNotice: 'Published',

  stage1Badge: 'Stage 1 · AI Locked',
  stage2Badge: 'Stage 2 · AI Unlocked',
  remainingTimeAria: 'Remaining Stage Time',
  wordsCounterSuffix: (target) => `/ ${target} words`,
  confirmEarlySubmitBtn: 'Submit Short Draft',
  submitStage1Btn: 'Submit Draft & Unlock AI',
  evaluatingBtn: 'Evaluating...',
  submitStage2Btn: 'Submit & Generate Dual Report',
  evaluatingBanner: 'Generating dual-stage comparative evaluation (approx. 20–40s)...',
  collapseTips: 'Hide Tips',
  examTipsBtn: 'Exam Tips',
  stage1EditorTitle: 'Independent Draft',
  stage2EditorTitle: 'AI-Assisted Revision',
  paragraphUnit: (n) => `${n} para`,
  noPasteTag: 'Paste Blocked',
  backToEditorBtn: 'Back to Editor',
  compareDraftsBtn: 'Compare Drafts',
  pasteBlockedMsg: 'Pasting external text is disabled during Stage 1.',
  closeBtn: 'Dismiss',
  diffAriaLabel: 'Diff against Stage 1 independent draft',
  revisionRateLabel: 'Revision Rate',
  diffAddedLegend: 'Green: Added',
  diffRemovedLegend: 'Red: Removed',
  stage1EditorAria: 'Stage 1 English Essay Editor',
  stage2EditorAria: 'Stage 2 English Essay Editor',
  stage1EditorPlaceholder: 'Write your essay independently (AI assistance is locked in Stage 1)...',
  stage2EditorPlaceholder: 'Refine your Stage 1 draft using the AI Copilot on the right...',
  aiLockedTitle: 'AI Copilot Locked',
  aiLockedSubtitle: 'Unlocks after submitting Stage 1 draft',
  aiCopilotTitle: 'AI Writing Copilot',
  aiCopilotMeta: (calls, revisionPct) => `${calls} calls · ${revisionPct}% revised`,
  aiModes: {
    grammar: 'Grammar Check',
    lexical: 'Lexical & Syntax',
    arguments: 'Argument Depth',
    coherence: 'Coherence & Flow',
  },
  aiEmptyState: 'Choose a coaching tool above or enter an instruction. All calls are logged in the report.',
  aiLoadingState: 'Analyzing essay and generating suggestions...',
  aiEmptyEssayError: 'Please write some text before calling the AI Copilot.',
  aiRequestFailed: (status) => `Request failed (${status})`,
  aiGenericError: 'AI request failed. Please try again.',
  appliedBtn: 'Applied',
  replaceBtn: 'Replace',
  appendBtn: 'Append',
  copiedBtn: 'Copied',
  copyBtn: 'Copy',
  aiCustomInputAria: 'Ask AI Writing Copilot or give a revision instruction',
  aiCustomPlaceholder: 'e.g., Upgrade the topic sentence in paragraph 2...',
  aiSendAria: 'Send AI instruction',

  reportTitlePrefix: 'Dual Evaluation: ',
  backToListBtn: 'Back to List',
  backToTeacherBtn: 'Teacher Desk',
  practiceAgainBtn: 'Practice Again',
  overviewAria: 'Dual-Stage Score Summary',
  cardStage1Header: 'Stage 1 · Closed-Book (No AI)',
  cardStage2Header: 'Stage 2 · AI-Assisted Final',
  cardDependencyHeader: 'AI Dependency & Profile',
  durationAndWords: (time, words) => `${time} · ${words} words`,
  durationWordsAndAi: (time, words, calls) => `${time} · ${words} words · ${calls} AI calls`,
  dependencyLabel: 'AI Reliance Index',
  retainedLabel: (pct) => `Retained ${pct}%`,
  revisionRatePctLabel: (pct) => `Revised ${pct}%`,
  teacherFeedbackTitle: 'Teacher Feedback',
  reviewedOnLabel: (date) => `Reviewed on ${date}`,
  teacherFeedbackAria: 'Teacher review comment',
  teacherFeedbackPlaceholder: 'Comment on Stage 1 baseline vs. Stage 2 AI-assisted revision quality...',
  saveFeedbackBtn: 'Save Feedback',
  savedFeedbackNotice: 'Saved',
  reportTabsAria: 'Evaluation Details Tabs',
  tabDimensions: 'Rubric Scores',
  tabUpgrades: 'Key Upgrades & Plan',
  tabFulltext: 'Diff & AI Logs',
  tabActivity: (count) => `Activity Log (${count})`,
  activitySummaryTabSwitches: 'Tab Switches',
  activitySummaryAwayTime: (sec) => `${sec}s total away`,
  activitySummaryPasteBlocked: 'Paste Blocked (S1)',
  activitySummaryAiOps: 'AI Calls / Applied',
  activitySummaryAiApplied: (n) => `${n} applied`,
  activitySummaryTotal: 'Total Events',
  activityFilterAll: 'All',
  activityFilterStage1: 'Stage 1',
  activityFilterStage2: 'Stage 2',
  activityFilterIntegrity: 'Integrity',
  activityFilterAi: 'AI Actions',
  activityExportCsv: 'Export CSV',
  activityEmpty: 'No recorded events match this filter.',
  activityColTime: 'Elapsed',
  activityColStage: 'Stage',
  activityColAction: 'Action',
  activityColDetail: 'Detail',
  activityColWords: 'Words',
  activityStage1Short: 'S1',
  activityStage2Short: 'S2',
  activityIntegrityBadge: (tabSwitches, pasteBlocked) => {
    const parts: string[] = [];
    if (tabSwitches > 0) parts.push(`${tabSwitches} tab switch${tabSwitches > 1 ? 'es' : ''}`);
    if (pasteBlocked > 0) parts.push(`${pasteBlocked} paste blocked`);
    return parts.join(' · ');
  },
  fourDimComparisonTitle: '4-Dimension Score Comparison',
  legendClosedBook: 'Stage 1',
  legendAssisted: 'Stage 2',
  closedBookPrefix: 'Stage 1: ',
  assistedPrefix: 'Stage 2: ',
  noCommentFallback: 'N/A',
  stage1StrengthsWeaknesses: 'Stage 1 · Strengths & Gaps',
  stage2StrengthsWeaknesses: 'Stage 2 · Gains & Next Fixes',
  keyUpgradesTitle: 'Key Sentence Upgrades',
  noUpgradesMsg: 'Minimal text changes between drafts; no major rewrite excerpts.',
  studyPlanTitle: 'Targeted Study Plan',
  fulltextCompareTitle: 'Full Draft Comparison',
  diffViewBtn: 'Track Changes',
  splitViewBtn: 'Side by Side',
  stage1DraftHeading: (words) => `Stage 1 Independent Draft (${words} words)`,
  stage2DraftHeading: (words) => `Stage 2 AI-Assisted Final (${words} words)`,
  aiLogsHeading: (count) => `AI Call History (${count})`,
  noAiCallsMsg: 'No AI Copilot calls were made.',
  adoptedCount: (n) => `${n} applied`,

  archiveTitle: 'Evaluation Archive',
  archiveSubtitle: 'Review past dual-stage exam sessions and score comparisons.',
  startNewExamBtn: 'New Exam',
  emptyArchive: 'No evaluation records yet.',
  hasTeacherFeedbackTag: 'Teacher Reviewed',
  archiveRecordMeta: (s1Words, s1Time, s2Words, aiCount) =>
    `${s1Words}w (${s1Time}) → ${s2Words}w · ${aiCount} AI calls`,
  viewReportBtn: 'View Report',
  deleteRecordAria: (title) => `Delete record ${title}`,

  rubricsTitle: 'Scoring Rubrics',
  rubricsSubtitle: 'Both Stage 1 and Stage 2 are graded on the exact same official rubric scale.',
  rubricsMeta: (scale, words) => `${scale} · ${words} words`,

  evalFailedFallback: 'Failed to generate evaluation. Please retry.',
  evalStatusFailed: (status) => `Evaluation request failed (${status})`,
};

export function getUiStrings(locale: Locale): UiStrings {
  return locale === 'en' ? EN_STRINGS : ZH_STRINGS;
}

interface PresetTranslation {
  name?: string;
  shortName: string;
  scaleLabel: string;
  description: string;
  dimensions: Record<string, { label: string; description: string }>;
  prompts: Record<string, { title: string; topicTag: string; tips: string }>;
}

const PRESET_EN_MAP: Record<ExamPresetId, PresetTranslation> = {
  ielts_task2: {
    name: 'IELTS Academic Task 2',
    shortName: 'IELTS Task 2',
    scaleLabel: '9.0 Band',
    description: 'Academic argumentative essay assessing task response, cohesion, lexical precision, and grammar.',
    dimensions: {
      task_response: {
        label: 'Task Response',
        description: 'Addresses all parts of the prompt with a clear position and well-developed evidence.',
      },
      coherence: {
        label: 'Coherence & Cohesion',
        description: 'Clear paragraphing, strong topic sentences, and natural cohesive devices.',
      },
      lexical: {
        label: 'Lexical Resource',
        description: 'Accurate academic vocabulary, natural collocations, and minimal repetition.',
      },
      grammar: {
        label: 'Grammatical Range & Accuracy',
        description: 'Flexible use of complex structures and consistent control of grammar and punctuation.',
      },
    },
    prompts: {
      ielts_remote_work: {
        title: 'Remote Work & Urban Transformation',
        topicTag: 'Work & Society',
        tips: 'Evaluate advantages vs. disadvantages for society as a whole, beyond individual commuting convenience.',
      },
      ielts_ai_education: {
        title: 'Generative AI & Critical Thinking',
        topicTag: 'Education & Tech',
        tips: 'Two-sided prompt: examine both perspectives fairly before stating your own reasoned opinion.',
      },
      ielts_public_space: {
        title: 'Urban Green Spaces vs. Housing',
        topicTag: 'Urban Policy',
        tips: 'Consider a concession paragraph acknowledging housing shortages while defending green infrastructure.',
      },
    },
  },
  toefl_independent: {
    name: 'TOEFL iBT Academic Writing',
    shortName: 'TOEFL Writing',
    scaleLabel: '30-Point Scale',
    description: 'Evaluates clear example development, rapid logical progression, and idiomatic academic English.',
    dimensions: {
      development: {
        label: 'Development & Support',
        description: 'Relevant reasons backed by concrete, persuasive examples.',
      },
      organization: {
        label: 'Organization & Progression',
        description: 'Coherent flow between ideas with clear causal progression.',
      },
      language_use: {
        label: 'Language Use & Vocabulary',
        description: 'Syntactic variety, natural phrasing, and precise word choice.',
      },
      mechanics: {
        label: 'Grammar & Mechanics',
        description: 'Control of tense, subject-verb agreement, punctuation, and spelling.',
      },
    },
    prompts: {
      toefl_university_funding: {
        title: 'University STEM vs. Humanities Funding',
        topicTag: 'Higher Ed',
        tips: 'Use concrete campus or workforce examples to anchor your comparison.',
      },
      toefl_lifelong_learning: {
        title: 'Generalist vs. Specialist Education',
        topicTag: 'Career Growth',
        tips: 'Contrast interdisciplinary adaptability against deep domain specialization.',
      },
    },
  },
  kaoyan_1: {
    name: 'Postgraduate English (I) Essay',
    shortName: 'Postgrad Essay',
    scaleLabel: '20-Point Scale',
    description: 'Three-paragraph exposition emphasizing phenomenon summary, root causes, and concrete recommendations.',
    dimensions: {
      content: {
        label: 'Content & Insight',
        description: 'Accurate phenomenon summary and insightful socio-cultural analysis.',
      },
      structure: {
        label: 'Structure & Coherence',
        description: 'Balanced three-paragraph structure with smooth transitions.',
      },
      vocabulary: {
        label: 'Vocabulary & Collocation',
        description: 'Topic-appropriate academic phrasing without cliché templates.',
      },
      grammar: {
        label: 'Syntax & Accuracy',
        description: 'Confident use of relative clauses, participles, and error-free sentences.',
      },
    },
    prompts: {
      kaoyan_persistence: {
        title: 'Deep Reading vs. Short Videos',
        topicTag: 'Culture & Focus',
        tips: 'Aim for 170–210 words; analyze both personal attention habits and algorithmic feeds.',
      },
    },
  },
  cet6: {
    name: 'CET-6 College English Writing',
    shortName: 'CET-6',
    scaleLabel: '15-Point Scale',
    description: 'Tests prompt relevance, fluent paragraph progression, and accurate intermediate-advanced syntax.',
    dimensions: {
      relevance: {
        label: 'Task Relevance',
        description: 'Directly addresses every requirement of the prompt.',
      },
      coherence: {
        label: 'Coherence',
        description: 'Logical progression with natural transition markers.',
      },
      expression: {
        label: 'Expression & Variety',
        description: 'Appropriate academic synonyms and compound-complex sentences.',
      },
      accuracy: {
        label: 'Accuracy',
        description: 'Consistent control of spelling, tense, and pluralization.',
      },
    },
    prompts: {
      cet6_innovation: {
        title: 'Critical Thinking in Information Overload',
        topicTag: 'Society & Campus',
        tips: 'Keep within 150–200 words and state your thesis clearly in the opening paragraph.',
      },
    },
  },
  custom: {
    name: 'Custom Writing Simulation',
    shortName: 'Custom Prompt',
    scaleLabel: '100-Point Scale',
    description: 'Enter any custom English prompt, target word count, and dual-stage timers.',
    dimensions: {
      task_response: {
        label: 'Task Achievement',
        description: 'Clear thesis and persuasive support addressing the prompt.',
      },
      coherence: {
        label: 'Coherence & Organization',
        description: 'Clear paragraph structure and logical flow.',
      },
      lexical: {
        label: 'Lexical Precision',
        description: 'Precise, natural, and varied word choice.',
      },
      grammar: {
        label: 'Grammatical Accuracy',
        description: 'Rigorous grammar and varied sentence structures.',
      },
    },
    prompts: {},
  },
};

export function localizePresets(presets: ExamPreset[], locale: Locale): ExamPreset[] {
  if (locale === 'zh') return presets;
  return presets.map((preset) => {
    const tr = PRESET_EN_MAP[preset.id];
    if (!tr) return preset;
    return {
      ...preset,
      name: tr.name ?? preset.name,
      shortName: tr.shortName,
      scaleLabel: tr.scaleLabel,
      description: tr.description,
      dimensions: preset.dimensions.map((d) => {
        const dt = tr.dimensions[d.key];
        return dt ? { ...d, label: dt.label, description: dt.description } : d;
      }),
      prompts: preset.prompts.map((p) => {
        const pt = tr.prompts[p.id];
        return pt ? { ...p, title: pt.title, topicTag: pt.topicTag, tips: pt.tips } : p;
      }),
    };
  });
}

export function localizeScaleLabel(scaleLabel: string, locale: Locale): string {
  if (locale === 'zh') return scaleLabel;
  const map: Record<string, string> = {
    '9.0 分制': '9.0 Band',
    '30 分制': '30-Point Scale',
    '20 分制': '20-Point Scale',
    '15 分制': '15-Point Scale',
    '100 分制': '100-Point Scale',
  };
  return map[scaleLabel] ?? scaleLabel;
}

const SAMPLE_EN_OVERRIDES: Record<
  string,
  {
    studentName: string;
    examName: string;
    scaleLabel: string;
    promptTitle: string;
    defaultTeacherCommentZh?: string;
    teacherCommentEn?: string;
    aiLogs: Array<{ userQuery: string; summary: string; suggestions: Array<{ title: string; explanation: string }> }>;
    report: {
      stage1: {
        summary: string;
        strengths: string[];
        weaknesses: string[];
        dimensions: Record<string, { label: string; comment: string }>;
      };
      stage2: {
        summary: string;
        strengths: string[];
        weaknesses: string[];
        dimensions: Record<string, { label: string; comment: string }>;
      };
      comparison: {
        usageStyleLabel: string;
        usageAnalysis: string;
        keyImprovements: Array<{ category: string; explanation: string }>;
        studyPlan: string[];
      };
    };
  }
> = {
  'sample-ielts-remote-work': {
    studentName: 'Siyuan Chen',
    examName: 'IELTS Academic Task 2',
    scaleLabel: '9.0 Band',
    promptTitle: 'Remote Work & Urban Transformation',
    defaultTeacherCommentZh: '闭卷框架很稳，但词数偏少。下轮独立写作建议预留 3 分钟补足论证细节。',
    teacherCommentEn:
      'Strong independent structure in Stage 1, though slightly under the 250-word target. Reserve 3 minutes next round to expand body examples.',
    aiLogs: [
      {
        userQuery: 'Upgrade conversational phrases like "more and more / big" in the intro.',
        summary: 'Replaced informal words with academic phrasing and sharpened the societal thesis.',
        suggestions: [
          {
            title: 'Academic Opening Upgrade',
            explanation: 'Replaces "more and more workers" with "a growing proportion of the workforce".',
          },
        ],
      },
      {
        userQuery: 'Deepen concrete economic & collaboration details in Body 1.',
        summary: 'Added specific stakeholders (transit operators, cafes, junior mentorship) to strengthen evidence.',
        suggestions: [
          {
            title: 'Sharpen Socio-Economic Evidence',
            explanation: 'Traces the concrete chain from reduced CBD foot traffic to transit and small-business revenue.',
          },
        ],
      },
    ],
    report: {
      stage1: {
        summary:
          'Stage 1 shows a clear structure and consistent stance within 22 minutes, addressing societal impacts directly. However, word count (214) falls below the 250-word minimum and relies on repetitive conversational phrasing.',
        strengths: [
          'Focuses effectively on macro-societal factors: traffic congestion, emissions, and housing pressure',
          'Clear concession-to-argument paragraph transition',
        ],
        weaknesses: [
          '214 words is below the 250-word IELTS Task 2 requirement, risking a Task Response penalty',
          'Relies on basic high-frequency phrases such as "more and more", "very popular", and "big"',
        ],
        dimensions: {
          task_response: {
            label: 'Task Response',
            comment: 'Clear stance covering both sides, but Body 1 examples remain slightly underdeveloped.',
          },
          coherence: {
            label: 'Coherence & Cohesion',
            comment: 'Logical paragraph progression with clear cause-and-effect links.',
          },
          lexical: {
            label: 'Lexical Resource',
            comment: 'Uses good topic terms like carbon emissions, but overuses conversational modifiers.',
          },
          grammar: {
            label: 'Grammatical Range & Accuracy',
            comment: 'Solid grammatical accuracy with relative and concession clauses; sentence openings lack variety.',
          },
        },
      },
      stage2: {
        summary:
          'With targeted AI collaboration in Stage 2, the essay reaches 276 words and achieves substantial gains in lexical precision and syntactic maturity while preserving the original Stage 1 argument skeleton.',
        strengths: [
          'Precise academic collocations (interpersonal friction, macroeconomic dividends, housing affordability)',
          'Varied sentence openings using participle clauses ("decoupled from...") and balanced concessions',
        ],
        weaknesses: [
          'The conclusion introduces "commuter well-being", which was not explicitly developed in the body paragraphs',
          'Dense long sentences require careful pacing under handwritten exam conditions',
        ],
        dimensions: {
          task_response: {
            label: 'Task Response',
            comment: 'Well-developed 276-word response offering persuasive macro-level societal analysis.',
          },
          coherence: {
            label: 'Coherence & Cohesion',
            comment: 'Natural progression using Admittedly, Nevertheless, and Furthermore instead of mechanical signposts.',
          },
          lexical: {
            label: 'Lexical Resource',
            comment: 'Sophisticated academic verbs and nominalization with virtually no repetition.',
          },
          grammar: {
            label: 'Grammatical Range & Accuracy',
            comment: 'Error-free syntax blending concise topic sentences with complex multi-clause structures.',
          },
        },
      },
      comparison: {
        usageStyleLabel: 'Targeted Polish',
        usageAnalysis:
          'Healthy two-stage collaboration: your Stage 1 draft already established a Band 6.5 analytical framework independently. Using just 2 targeted AI calls resolved the word-count shortfall and informal phrasing, yielding a +1.0 band gain while keeping core authorship.',
        keyImprovements: [
          {
            category: 'Lexical Upgrade',
            explanation: 'Replaces conversational filler with precise collective nouns and academic verbs.',
          },
          {
            category: 'Argument Specificity',
            explanation: 'Transforms vague "local shops lose customers" into a concrete urban economic chain.',
          },
        ],
        studyPlan: [
          'Reserve the final 3 minutes of Stage 1 exclusively for word-count checks to consistently exceed 255 words.',
          'Internalize 20 C1-level academic replacements for high-frequency words (e.g., problem, big, more and more).',
          'Avoid introducing new concepts like "commuter well-being" in the conclusion unless supported in body paragraphs.',
        ],
      },
    },
  },
  'sample-kaoyan-reading': {
    studentName: 'Jiayi Lin',
    examName: 'Postgraduate English (I) Essay',
    scaleLabel: '20-Point Scale',
    promptTitle: 'Deep Reading vs. Short Videos',
    aiLogs: [
      {
        userQuery: 'Upgrade basic expressions like "lots of time / very common / fast and interesting".',
        summary: 'Elevated informal collocations to formal written register.',
        suggestions: [],
      },
    ],
    report: {
      stage1: {
        summary:
          'Complete three-paragraph structure directly answering all three prompt requirements, though vocabulary and sentence patterns remain basic.',
        strengths: [
          'Addresses phenomenon, causes, and recommendations with well-proportioned paragraphs',
          'Reliable baseline grammar with no major tense errors',
        ],
        weaknesses: [
          'Overuses basic expressions such as "very common", "lots of", and "hard"',
          'Causal explanation in paragraph 2 feels somewhat surface-level',
        ],
        dimensions: {
          content: {
            label: 'Content & Insight',
            comment: 'Covers phenomenon, causes, and suggestions accurately.',
          },
          structure: {
            label: 'Structure & Coherence',
            comment: 'Clear three-paragraph division with smooth transitions.',
          },
          vocabulary: {
            label: 'Vocabulary & Collocation',
            comment: 'Relies on everyday phrasing with few standout academic collocations.',
          },
          grammar: {
            label: 'Syntax & Accuracy',
            comment: 'Mostly simple and compound sentences; lacks participle or complex clause variety.',
          },
        },
      },
      stage2: {
        summary:
          'Reaches the optimal 194-word target range after AI revision, with major gains in lexical precision and syntactic conciseness.',
        strengths: [
          'Effective use of "gravitated toward", "instant gratification", and "algorithmic recommendation"',
          'Natural participle clauses improving sentence rhythm',
        ],
        weaknesses: [
          'Key idiomatic phrases should be drilled for unassisted recall in closed-book conditions',
        ],
        dimensions: {
          content: {
            label: 'Content & Insight',
            comment: 'Insightful critique linking fragmented media to independent thought.',
          },
          structure: {
            label: 'Structure & Coherence',
            comment: 'Tight causal progression and strong concluding resonance.',
          },
          vocabulary: {
            label: 'Vocabulary & Collocation',
            comment: 'Idiomatic, concise formal register with zero basic repetition.',
          },
          grammar: {
            label: 'Syntax & Accuracy',
            comment: 'Zero grammar errors with balanced sentence length variation.',
          },
        },
      },
      comparison: {
        usageStyleLabel: 'Lexical & Syntax Boost',
        usageAnalysis:
          'Stage 1 built a solid three-paragraph backbone independently; Stage 2 leveraged AI effectively for academic collocations and participle structures, delivering a +4 point gain.',
        keyImprovements: [
          {
            category: 'Lexical Upgrade',
            explanation: 'Replaces basic coordination with "instant gratification" and a participle clause.',
          },
        ],
        studyPlan: [
          'Build active recall flashcards for high-frequency tech & reading collocations to lift Stage 1 baseline.',
        ],
      },
    },
  },
};

export function localizeRecord(record: ExamSessionRecord, locale: Locale): ExamSessionRecord {
  if (locale === 'zh') return record;
  const ov = SAMPLE_EN_OVERRIDES[record.id];
  if (!ov) {
    return {
      ...record,
      scaleLabel: localizeScaleLabel(record.scaleLabel, locale),
    };
  }

  const hasCustomComment =
    record.teacherComment !== undefined &&
    record.teacherComment !== ov.defaultTeacherCommentZh;

  return {
    ...record,
    studentName: ov.studentName,
    examName: ov.examName,
    scaleLabel: ov.scaleLabel,
    promptTitle: ov.promptTitle,
    teacherComment: hasCustomComment
      ? record.teacherComment
      : (ov.teacherCommentEn ?? record.teacherComment),
    aiLogs: record.aiLogs.map((log, idx) => {
      const logOv = ov.aiLogs[idx];
      if (!logOv) return log;
      return {
        ...log,
        userQuery: logOv.userQuery,
        summary: logOv.summary,
        suggestions: log.suggestions.map((s, sIdx) => {
          const sOv = logOv.suggestions[sIdx];
          return sOv ? { ...s, title: sOv.title, explanation: sOv.explanation } : s;
        }),
      };
    }),
    report: {
      stage1: {
        ...record.report.stage1,
        summary: ov.report.stage1.summary,
        strengths: ov.report.stage1.strengths,
        weaknesses: ov.report.stage1.weaknesses,
        dimensions: record.report.stage1.dimensions.map((d) => {
          const dOv = ov.report.stage1.dimensions[d.key];
          return dOv ? { ...d, label: dOv.label, comment: dOv.comment } : d;
        }),
      },
      stage2: {
        ...record.report.stage2,
        summary: ov.report.stage2.summary,
        strengths: ov.report.stage2.strengths,
        weaknesses: ov.report.stage2.weaknesses,
        dimensions: record.report.stage2.dimensions.map((d) => {
          const dOv = ov.report.stage2.dimensions[d.key];
          return dOv ? { ...d, label: dOv.label, comment: dOv.comment } : d;
        }),
      },
      comparison: {
        ...record.report.comparison,
        usageStyleLabel: ov.report.comparison.usageStyleLabel,
        usageAnalysis: ov.report.comparison.usageAnalysis,
        keyImprovements: record.report.comparison.keyImprovements.map((imp, idx) => {
          const iOv = ov.report.comparison.keyImprovements[idx];
          return iOv ? { ...imp, category: iOv.category, explanation: iOv.explanation } : imp;
        }),
        studyPlan: ov.report.comparison.studyPlan,
      },
    },
  };
}
