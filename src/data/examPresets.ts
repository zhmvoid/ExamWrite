import type { ExamPreset, ExamSessionRecord } from '../types/exam';

export const EXAM_PRESETS: ExamPreset[] = [
  {
    id: 'ielts_task2',
    name: 'IELTS Academic Task 2',
    shortName: '雅思大作文',
    scaleLabel: '9.0 分制',
    maxScore: 9,
    scoreStep: 0.5,
    targetWords: 250,
    recommendedStage1Min: 25,
    recommendedStage2Min: 15,
    description: '标准学术议论文考试，考察论证深度、段落逻辑、学术词汇及复杂句式运用。',
    dimensions: [
      {
        key: 'task_response',
        label: '任务回应',
        englishLabel: 'Task Response',
        description: '是否全面回应题目所有部分，立场清晰且有充分论据支撑。',
      },
      {
        key: 'coherence',
        label: '连贯与衔接',
        englishLabel: 'Coherence & Cohesion',
        description: '段落结构清晰，主题句明确，衔接词自然而不机械。',
      },
      {
        key: 'lexical',
        label: '词汇资源',
        englishLabel: 'Lexical Resource',
        description: '学术词汇准确度、搭配地道性及避免低级词汇重复的能力。',
      },
      {
        key: 'grammar',
        label: '语法多样性与准确性',
        englishLabel: 'Grammatical Range & Accuracy',
        description: '长难句、从句、非谓语结构的灵活使用以及零基础语法错误控制。',
      },
    ],
    prompts: [
      {
        id: 'ielts_remote_work',
        title: '远程办公与城市结构变革',
        topicTag: '职场与社会',
        promptText:
          'In many countries, more employees are working remotely from home rather than commuting to central offices. Do the advantages of this trend outweigh the disadvantages for society as a whole?',
        tips: '注意题目要求分析“对整个社会（for society as a whole）”的利弊权衡，不要仅局限于个人通勤便利。',
      },
      {
        id: 'ielts_ai_education',
        title: '人工智能工具与独立思考能力',
        topicTag: '教育与科技',
        promptText:
          'Some educators argue that generative AI writing assistants weaken students’ independent critical thinking, while others believe they improve learning efficiency. Discuss both views and give your own opinion.',
        tips: '双边讨论型题目（Discuss both views + opinion），需平衡阐述双方理由并在主体段或结尾明确个人立场。',
      },
      {
        id: 'ielts_public_space',
        title: '城市公共绿地与商业开发',
        topicTag: '城市规划',
        promptText:
          'As urban populations grow, some argue that city governments should prioritize building affordable housing over preserving public parks and green spaces. To what extent do you agree or disagree?',
        tips: '建议采取让步论证（承认住房紧缺的现实压力，同时论证绿地对长期公共健康与城市韧性的不可替代性）。',
      },
    ],
  },
  {
    id: 'toefl_independent',
    name: 'TOEFL iBT Academic Writing',
    shortName: '托福独立写作',
    scaleLabel: '30 分制',
    maxScore: 30,
    scoreStep: 1,
    targetWords: 300,
    recommendedStage1Min: 20,
    recommendedStage2Min: 15,
    description: '注重清晰例证展开、观点推进速度与地道美式学术表达。',
    dimensions: [
      {
        key: 'development',
        label: '论点展开与例证',
        englishLabel: 'Development & Support',
        description: '理由是否具体展开，举例是否有说服力且紧扣核心论点。',
      },
      {
        key: 'organization',
        label: '篇章结构与逻辑',
        englishLabel: 'Organization & Progression',
        description: '段落推进连贯性、因果递进关系及结论呼应。',
      },
      {
        key: 'language_use',
        label: '语言表达与词汇',
        englishLabel: 'Language Use & Vocabulary',
        description: '句式多样性、地道表达及用词精准度。',
      },
      {
        key: 'mechanics',
        label: '语法与拼写规范',
        englishLabel: 'Grammar & Mechanics',
        description: '时态、主谓一致、标点符号及拼写准确性。',
      },
    ],
    prompts: [
      {
        id: 'toefl_university_funding',
        title: '高校科研经费分配优先级',
        topicTag: '高等教育',
        promptText:
          'Universities often face limited budgets. Do you agree or disagree that universities should allocate more funding to practical STEM research than to humanities and arts programs? Use specific reasons and examples to support your answer.',
        tips: '托福写作重视具体细节与对比论证，可用真实学术或职业发展场景强化主体段。',
      },
      {
        id: 'toefl_lifelong_learning',
        title: '通才教育与专才培养',
        topicTag: '职业发展',
        promptText:
          'Some people believe university students should focus strictly on subjects directly related to their future career, while others think students should explore a wide range of disciplines. Which view do you support and why?',
        tips: '避免空泛口号，建议围绕跨学科创新能力与行业迭代速度展开对比。',
      },
    ],
  },
  {
    id: 'kaoyan_1',
    name: '考研英语（一）大作文',
    shortName: '考研大作文',
    scaleLabel: '20 分制',
    maxScore: 20,
    scoreStep: 1,
    targetWords: 180,
    recommendedStage1Min: 25,
    recommendedStage2Min: 12,
    description: '三段式现象阐释与寓意挖掘，强调核心主旨提炼、精准译写与高级模板之外的真实表达力。',
    dimensions: [
      {
        key: 'content',
        label: '内容切题与寓意挖掘',
        englishLabel: 'Content & Insight',
        description: '现象概括准确，寓意阐释深刻且与现实社会紧密结合。',
      },
      {
        key: 'structure',
        label: '三段式逻辑衔接',
        englishLabel: 'Structure & Coherence',
        description: '描述/引出主题、原因意义分析、展望建议三段比例协调。',
      },
      {
        key: 'vocabulary',
        label: '亮点词汇与搭配',
        englishLabel: 'Vocabulary & Collocation',
        description: '主题词汇丰富，避免通篇套话，具备地道动宾与介词搭配。',
      },
      {
        key: 'grammar',
        label: '句法复杂度与零失误',
        englishLabel: 'Syntax & Accuracy',
        description: '倒装、强调、定语从句与分词状语的稳健运用，避免中式英语硬伤。',
      },
    ],
    prompts: [
      {
        id: 'kaoyan_persistence',
        title: '数字化时代的深度阅读与专注力',
        topicTag: '文化与成长',
        promptText:
          'Write an essay discussing the phenomenon where young people increasingly prefer fragmented short videos over deep reading. In your essay, you should: (1) describe the phenomenon briefly, (2) interpret its underlying causes and impacts, and (3) give your comments or suggestions.',
        tips: '控制篇幅在 170–210 词，第二段原因分析建议采用“个人注意力习惯 + 算法推荐机制”双层推进。',
      },
    ],
  },
  {
    id: 'cet6',
    name: 'CET-6 大学英语六级写作',
    shortName: '英语六级',
    scaleLabel: '15 分制',
    maxScore: 15,
    scoreStep: 1,
    targetWords: 160,
    recommendedStage1Min: 20,
    recommendedStage2Min: 10,
    description: '考察紧扣题干、语言流畅度与适度高级句型的稳健输出能力。',
    dimensions: [
      {
        key: 'relevance',
        label: '切题度与完整度',
        englishLabel: 'Task Relevance',
        description: '紧扣题干核心概念，无偏题或遗漏要求。',
      },
      {
        key: 'coherence',
        label: '行文连贯性',
        englishLabel: 'Coherence',
        description: '逻辑顺畅，过渡词自然准确。',
      },
      {
        key: 'expression',
        label: '词汇与句式表现',
        englishLabel: 'Expression & Variety',
        description: '适当运用高级替换词与复合句，表达自然贴切。',
      },
      {
        key: 'accuracy',
        label: '语言准确性',
        englishLabel: 'Accuracy',
        description: '极少出现基础拼写、时态和单复数错误。',
      },
    ],
    prompts: [
      {
        id: 'cet6_innovation',
        title: '跨文化沟通与青年责任',
        topicTag: '社会与校园',
        promptText:
          'Directions: For this part, you are allowed 30 minutes to write an essay on the importance of cultivating critical thinking in an era of information abundance. You should write at least 150 words but no more than 200 words.',
        tips: '注意六级字数区间建议（150–200 词），开篇直接点题，避免过长铺垫。',
      },
    ],
  },
  {
    id: 'custom',
    name: '自定义英语写作模考',
    shortName: '自定义题目',
    scaleLabel: '100 分制',
    maxScore: 100,
    scoreStep: 1,
    targetWords: 250,
    recommendedStage1Min: 20,
    recommendedStage2Min: 15,
    description: '自由输入任意英语写作题干、目标词数与双阶段限时，适用于课堂练习或专项突破。',
    dimensions: [
      {
        key: 'task_response',
        label: '立意与任务完成度',
        englishLabel: 'Task Achievement',
        description: '观点鲜明，论据充分回应题干要求。',
      },
      {
        key: 'coherence',
        label: '结构与衔接',
        englishLabel: 'Coherence & Organization',
        description: '段落层次清楚，论证环环相扣。',
      },
      {
        key: 'lexical',
        label: '用词与地道性',
        englishLabel: 'Lexical Precision',
        description: '用词得体准确，表达自然丰富。',
      },
      {
        key: 'grammar',
        label: '语法与句法控制',
        englishLabel: 'Grammatical Accuracy',
        description: '语法严谨，句式富有变化。',
      },
    ],
    prompts: [],
  },
];

export const SAMPLE_EVALUATION_RECORD: ExamSessionRecord = {
  id: 'sample-ielts-remote-work',
  createdAt: '2026-12-16T14:30:00.000Z',
  isSample: true,
  studentName: '陈思远',
  teacherComment: '闭卷框架很稳，但词数偏少。下轮独立写作建议预留 3 分钟补足论证细节。',
  teacherReviewedAt: '2026-12-16T16:00:00.000Z',
  examPresetId: 'ielts_task2',
  examName: 'IELTS Academic Task 2',
  scaleLabel: '9.0 分制',
  maxScore: 9,
  targetWords: 250,
  promptTitle: '远程办公与城市结构变革',
  promptText:
    'In many countries, more employees are working remotely from home rather than commuting to central offices. Do the advantages of this trend outweigh the disadvantages for society as a whole?',
  strictNoPaste: true,
  stage1WordCount: 214,
  stage1DurationSec: 1320,
  stage1Essay: `Nowadays, more and more workers choose to work at home instead of going to the office every day. This trend has become very popular in many countries. In my opinion, although working from home brings some problems, its advantages for society are much bigger than its disadvantages.

On the one hand, remote work can cause some social problems. First, people have less face-to-face communication with their colleagues, which may make them feel lonely and reduce teamwork efficiency. Second, local shops and restaurants near office buildings may lose many customers because fewer employees commute to city centers.

On the other hand, the benefits for the whole society are more important. Most obviously, fewer cars and buses on the road during rush hours can greatly reduce traffic congestion and air pollution. For example, many big cities suffer from serious smog, and remote work offers a practical way to cut carbon emissions. Moreover, companies can hire talented workers from smaller towns, which helps reduce regional economic inequality and relieves housing pressure in overcrowded metropolises.

In conclusion, while remote working may weaken workplace socializing and hurt downtown businesses, the environmental protection and balanced regional development it creates are far more valuable for society.`,
  stage2WordCount: 276,
  stage2DurationSec: 680,
  stage2Essay: `In recent decades, a growing proportion of the workforce has transitioned from daily commutes to remote work arrangements. While this structural shift introduces certain economic and interpersonal friction, I firmly contend that its long-term societal benefits substantially outweigh the drawbacks.

Admittedly, widespread telecommuting presents tangible challenges for urban commerce and workplace cohesion. Reduced foot traffic in central business districts can depress revenue for transit operators, cafes, and service-sector small businesses that depend on daily commuters. Additionally, prolonged physical separation from colleagues may erode spontaneous collaboration and weaken mentorship for junior staff, potentially creating feelings of professional isolation.

Nevertheless, the macroeconomic and environmental dividends for society as a whole are far more consequential. Most notably, curbing peak-hour commuting markedly alleviates traffic congestion and lowers urban carbon emissions, directly mitigating air pollution in densely populated cities. Furthermore, decoupled from geographic proximity to corporate headquarters, employers can recruit skilled professionals from underdeveloped regions. This redistribution of opportunity not only narrows regional income disparities but also eases intense housing affordability pressures in overstretched metropolitan centers, fostering more sustainable urban growth.

In conclusion, although remote work requires traditional downtown economies and management practices to adapt, its decisive contributions to environmental sustainability, commuter well-being, and balanced regional development make it a net positive transformation for modern society.`,
  aiLogs: [
    {
      id: 'log-1',
      timestamp: '2026-12-16T14:15:00.000Z',
      mode: 'lexical',
      userQuery: '优化开头段“more and more / big”等口语化表达，提升学术感',
      summary: '将开头段口语高频词替换为学术书面表达，并明确“社会整体权衡”的核心立场。',
      appliedCount: 1,
      suggestions: [
        {
          title: '开头段学术词汇升级',
          original:
            'Nowadays, more and more workers choose to work at home instead of going to the office every day.',
          improved:
            'In recent decades, a growing proportion of the workforce has transitioned from daily commutes to remote work arrangements.',
          explanation: '用 a growing proportion of the workforce 与 transitioned from... 替代口语化表达。',
        },
      ],
    },
    {
      id: 'log-2',
      timestamp: '2026-12-16T14:21:00.000Z',
      mode: 'arguments',
      userQuery: '扩展第二段“市中心商户受损”与“团队协作”的论证具体性',
      summary: '补充了交通运营方、初级员工导师制（mentorship）等具体社会主体维度，使论证更具说服力。',
      appliedCount: 1,
      suggestions: [
        {
          title: '增强社会经济视角论证深度',
          original:
            'Second, local shops and restaurants near office buildings may lose many customers because fewer employees commute to city centers.',
          improved:
            'Reduced foot traffic in central business districts can depress revenue for transit operators, cafes, and service-sector small businesses that depend on daily commuters.',
          explanation: '明确指出中央商务区客流下降对公共交通与服务业小微商户的连锁影响。',
        },
      ],
    },
  ],
  activityLogs: [
    { id: 's1-1', timestamp: '2026-12-16T13:53:00.000Z', elapsedSec: 0, stage: 'stage1', type: 'exam_started', detail: '远程办公与城市结构变革', wordCount: 0 },
    { id: 's1-2', timestamp: '2026-12-16T13:53:22.000Z', elapsedSec: 22, stage: 'stage1', type: 'first_input', wordCount: 1 },
    { id: 's1-3', timestamp: '2026-12-16T13:56:40.000Z', elapsedSec: 220, stage: 'stage1', type: 'writing_milestone', wordCount: 52, meta: { milestone: 50 } },
    { id: 's1-4', timestamp: '2026-12-16T14:01:10.000Z', elapsedSec: 490, stage: 'stage1', type: 'writing_milestone', wordCount: 104, meta: { milestone: 100 } },
    { id: 's1-5', timestamp: '2026-12-16T14:06:15.000Z', elapsedSec: 795, stage: 'stage1', type: 'writing_milestone', wordCount: 155, meta: { milestone: 150 } },
    { id: 's1-6', timestamp: '2026-12-16T14:15:00.000Z', elapsedSec: 1320, stage: 'stage1', type: 'stage1_submitted', wordCount: 214 },
    { id: 's1-7', timestamp: '2026-12-16T14:15:40.000Z', elapsedSec: 1360, stage: 'stage2', type: 'ai_requested', detail: '优化开头段“more and more / big”等口语化表达', wordCount: 214 },
    { id: 's1-8', timestamp: '2026-12-16T14:15:43.000Z', elapsedSec: 1363, stage: 'stage2', type: 'ai_succeeded', wordCount: 214, meta: { suggestionCount: 1 } },
    { id: 's1-9', timestamp: '2026-12-16T14:16:12.000Z', elapsedSec: 1392, stage: 'stage2', type: 'ai_suggestion_applied', detail: '开头段学术词汇升级', wordCount: 230 },
    { id: 's1-10', timestamp: '2026-12-16T14:21:00.000Z', elapsedSec: 1680, stage: 'stage2', type: 'ai_requested', detail: '扩展第二段“市中心商户受损”与“团队协作”的论证具体性', wordCount: 245 },
    { id: 's1-11', timestamp: '2026-12-16T14:21:04.000Z', elapsedSec: 1684, stage: 'stage2', type: 'ai_succeeded', wordCount: 245, meta: { suggestionCount: 1 } },
    { id: 's1-12', timestamp: '2026-12-16T14:21:35.000Z', elapsedSec: 1715, stage: 'stage2', type: 'ai_suggestion_applied', detail: '增强社会经济视角论证深度', wordCount: 276 },
    { id: 's1-13', timestamp: '2026-12-16T14:24:10.000Z', elapsedSec: 1870, stage: 'stage2', type: 'diff_toggled', wordCount: 276 },
    { id: 's1-14', timestamp: '2026-12-16T14:26:20.000Z', elapsedSec: 2000, stage: 'stage2', type: 'stage2_submitted', wordCount: 276 },
    { id: 's1-15', timestamp: '2026-12-16T14:26:24.000Z', elapsedSec: 2004, stage: 'stage2', type: 'evaluation_completed', wordCount: 276 },
  ],
  report: {
    stage1: {
      totalScore: 6.5,
      cefrLevel: 'B2',
      summary:
        '第一阶段闭卷独立写作结构完整、立场鲜明，能够在 22 分钟内切中“社会整体利弊”核心要求；但字数略低于 250 词标准，且存在较明显的口语化高频词汇重复与论证展开偏浅的问题。',
      strengths: [
        '立意精准，有效聚焦交通拥堵、碳排放与区域住房压力等宏观社会维度',
        '段落结构清晰，让步段与核心立论段过渡自然',
      ],
      weaknesses: [
        '字数仅 214 词，未达到雅思 Task 2 最低 250 词要求，存在任务回应扣分风险',
        '高频使用 more and more、very popular、big、problems 等偏基础词汇，词汇丰富度受限',
      ],
      dimensions: [
        {
          key: 'task_response',
          label: '任务回应',
          score: 6.0,
          maxScore: 9,
          comment: '观点明确且覆盖利弊双方，但因总词数不足 250 词，第二段例证略显单薄。',
        },
        {
          key: 'coherence',
          label: '连贯与衔接',
          score: 6.5,
          maxScore: 9,
          comment: '使用 On the one hand / On the other hand 结构清楚，段内因果链条基本连贯。',
        },
        {
          key: 'lexical',
          label: '词汇资源',
          score: 6.0,
          maxScore: 9,
          comment: '能够使用 carbon emissions、regional economic inequality，但基础口语词偏多。',
        },
        {
          key: 'grammar',
          label: '语法多样性与准确性',
          score: 6.5,
          maxScore: 9,
          comment: '语法准确度较稳，包含非限定性定语从句与让步状语从句，但句型开篇略显单一。',
        },
      ],
    },
    stage2: {
      totalScore: 7.5,
      cefrLevel: 'C1',
      summary:
        '在第二阶段借助 AI 协同优化后，文章扩展至 276 词，满足字数规范；词汇精确度与句法成熟度显著跃升，同时完整保留了第一阶段原有的核心逻辑骨架。',
      strengths: [
        '学术搭配地道精准（如 interpersonal friction、macroeconomic dividends、housing affordability pressures）',
        '句式结构富有层次，灵活运用分词短语（decoupled from...）与平衡让步句',
      ],
      weaknesses: [
        '结尾段新增的 commuter well-being 在正文主体段未充分展开，建议保持前后严格呼应',
        '部分长句信息密度较高，考场限时手写时需注意控制书写稳定性',
      ],
      dimensions: [
        {
          key: 'task_response',
          label: '任务回应',
          score: 7.5,
          maxScore: 9,
          comment: '论证充分且达到 276 词，双视角对社会宏观层面的分析极具说服力。',
        },
        {
          key: 'coherence',
          label: '连贯与衔接',
          score: 7.5,
          maxScore: 9,
          comment: '摒弃机械连接词，采用 Admittedly / Nevertheless / Furthermore 自然推进。',
        },
        {
          key: 'lexical',
          label: '词汇资源',
          score: 8.0,
          maxScore: 9,
          comment: '高阶学术动词与名词化结构运用娴熟，几乎无低级重复。',
        },
        {
          key: 'grammar',
          label: '语法多样性与准确性',
          score: 7.5,
          maxScore: 9,
          comment: '零语法失误，复杂长短句交替控制良好。',
        },
      ],
    },
    comparison: {
      scoreDelta: 1.0,
      dependencyIndex: 38,
      usageStyleLabel: '精准靶向润色型',
      usageAnalysis:
        '本次双阶段模拟展现出非常健康的 AI 协同习惯：你的第一阶段独立原稿已经具备 6.5 分的扎实逻辑框架（核心论点 100% 为自主构思）。第二阶段仅调用 2 次 AI，重点解决了“词数不足”与“基础口语词替代”两项瓶颈，实现 +1.0 分跃升的同时保持了 62% 以上的自主思想主导权。',
      keyImprovements: [
        {
          category: '学术词汇升级',
          beforeQuote:
            'Nowadays, more and more workers choose to work at home instead of going to the office every day.',
          afterQuote:
            'In recent decades, a growing proportion of the workforce has transitioned from daily commutes to remote work arrangements.',
          explanation: '消除口语套话与笼统表达，以精确的群体指代与动态动词提升开篇学术基调。',
        },
        {
          category: '论证颗粒度深化',
          beforeQuote:
            'local shops and restaurants near office buildings may lose many customers because fewer employees commute to city centers.',
          afterQuote:
            'Reduced foot traffic in central business districts can depress revenue for transit operators, cafes, and service-sector small businesses that depend on daily commuters.',
          explanation: '将模糊的“小店丢客人”具体化为 CBD 客流与公共交通、服务业营收之间的经济传导链条。',
        },
      ],
      studyPlan: [
        '闭卷计时控字训练：下次第一阶段练习强制预留最后 3 分钟检查词数，确保独立草稿稳定超过 255 词。',
        '积累高频社会议题替换词库：整理“越来越多、问题、好处、大城市”等 20 组基础词的 C1 级学术替代方案，内化为闭卷肌肉记忆。',
        '主旨前后严格照应：在润色结尾段时避免引入主体段未曾讨论的新概念（如 commuter well-being），确保逻辑闭环。',
      ],
    },
  },
};

export const SAMPLE_EVALUATION_RECORD_2: ExamSessionRecord = {
  id: 'sample-kaoyan-reading',
  createdAt: '2026-12-17T09:15:00.000Z',
  isSample: true,
  studentName: '林嘉怡',
  examPresetId: 'kaoyan_1',
  examName: '考研英语（一）大作文',
  scaleLabel: '20 分制',
  maxScore: 20,
  targetWords: 180,
  promptTitle: '数字化时代的深度阅读与专注力',
  promptText:
    'Write an essay discussing the phenomenon where young people increasingly prefer fragmented short videos over deep reading. In your essay, you should: (1) describe the phenomenon briefly, (2) interpret its underlying causes and impacts, and (3) give your comments or suggestions.',
  strictNoPaste: true,
  stage1WordCount: 168,
  stage1DurationSec: 1260,
  stage1Essay: `In recent years, many young people spend lots of time watching short videos instead of reading books. This problem is very common in our daily life and deserves our attention.

There are two main reasons for this trend. First, short videos are fast and interesting, so people can relax quickly after work or study. Second, smart phone apps always push similar content to users, making it hard to stop. However, reading only short messages weakens our ability to think deeply and focus for a long time.

In my view, we should balance entertainment and deep reading. Young people can set a daily time limit for video apps and read meaningful books every week.`,
  stage2WordCount: 194,
  stage2DurationSec: 540,
  stage2Essay: `In recent years, an increasing number of young adults have gravitated toward fragmented short videos at the expense of sustained, deep reading. This pervasive shift warrants thoughtful reflection.

Two primary forces underlie this trend. First, short-form clips offer instant gratification, allowing individuals to unwind effortlessly amid hectic schedules. Second, algorithmic recommendation feeds continuously deliver tailored stimulation, eroding users' self-regulation. Over time, habitual exposure to fragmented information diminishes patience for complex reasoning and undermines sustained concentration.

Therefore, striking a balance between digital leisure and deliberate reading is imperative. Young people should establish clear screen-time boundaries while cultivating the habit of reading substantive works weekly to preserve independent thought.`,
  aiLogs: [
    {
      id: 'log-k1',
      timestamp: '2026-12-17T09:05:00.000Z',
      mode: 'lexical',
      userQuery: '升级“lots of time / very common / fast and interesting”等基础表达',
      summary: '替换口语化搭配，强化考研大作文书面语体。',
      appliedCount: 2,
      suggestions: [],
    },
  ],
  activityLogs: [
    { id: 's2-1', timestamp: '2026-12-17T08:45:00.000Z', elapsedSec: 0, stage: 'stage1', type: 'exam_started', detail: '数字化时代的深度阅读与专注力', wordCount: 0 },
    { id: 's2-2', timestamp: '2026-12-17T08:45:31.000Z', elapsedSec: 31, stage: 'stage1', type: 'first_input', wordCount: 1 },
    { id: 's2-3', timestamp: '2026-12-17T08:50:12.000Z', elapsedSec: 312, stage: 'stage1', type: 'window_blur', wordCount: 64 },
    { id: 's2-4', timestamp: '2026-12-17T08:50:29.000Z', elapsedSec: 329, stage: 'stage1', type: 'window_focus', wordCount: 64, meta: { awaySec: 17 } },
    { id: 's2-5', timestamp: '2026-12-17T08:53:05.000Z', elapsedSec: 485, stage: 'stage1', type: 'paste_blocked', wordCount: 92, meta: { chars: 118 } },
    { id: 's2-6', timestamp: '2026-12-17T09:06:00.000Z', elapsedSec: 1260, stage: 'stage1', type: 'stage1_submitted', wordCount: 168 },
    { id: 's2-7', timestamp: '2026-12-17T09:06:45.000Z', elapsedSec: 1305, stage: 'stage2', type: 'ai_requested', detail: '升级“lots of time / very common / fast and interesting”等基础表达', wordCount: 168 },
    { id: 's2-8', timestamp: '2026-12-17T09:06:49.000Z', elapsedSec: 1309, stage: 'stage2', type: 'ai_succeeded', wordCount: 168, meta: { suggestionCount: 2 } },
    { id: 's2-9', timestamp: '2026-12-17T09:15:00.000Z', elapsedSec: 1800, stage: 'stage2', type: 'stage2_submitted', wordCount: 194 },
    { id: 's2-10', timestamp: '2026-12-17T09:15:04.000Z', elapsedSec: 1804, stage: 'stage2', type: 'evaluation_completed', wordCount: 194 },
  ],
  report: {
    stage1: {
      totalScore: 13,
      cefrLevel: 'B1+',
      summary: '三段式结构齐全且切题，但句式与用词较为基础，存在口语化表达。',
      strengths: ['紧扣题目三项要求，段落比例得当', '语法基础较稳，无严重时态失误'],
      weaknesses: ['高频使用 very common / lots of / hard 等基础词汇', '第二段因果深度略显平淡'],
      dimensions: [
        { key: 'content', label: '内容切题与寓意挖掘', score: 13, maxScore: 20, comment: '覆盖现象、原因与建议，切题度较好。' },
        { key: 'structure', label: '三段式逻辑衔接', score: 14, maxScore: 20, comment: '三段划分清晰，衔接自然。' },
        { key: 'vocabulary', label: '亮点词汇与搭配', score: 12, maxScore: 20, comment: '偏重日常词汇，亮点学术搭配较少。' },
        { key: 'grammar', label: '句法复杂度与零失误', score: 13, maxScore: 20, comment: '简单句居多，缺少定语或分词句型变化。' },
      ],
    },
    stage2: {
      totalScore: 17,
      cefrLevel: 'B2+',
      summary: 'AI 协同后词数达到 194 词黄金区间，词汇精准度与句式紧凑度大幅跃升。',
      strengths: ['精准运用 gravitated toward、instant gratification、algorithmic recommendation 等核心表达', '分词结构自然流畅'],
      weaknesses: ['部分高频短语需通过默写内化为考场主动词汇'],
      dimensions: [
        { key: 'content', label: '内容切题与寓意挖掘', score: 17, maxScore: 20, comment: '寓意挖掘深刻，直指独立思考能力培养。' },
        { key: 'structure', label: '三段式逻辑衔接', score: 17, maxScore: 20, comment: '因果递进严密，首尾呼应有力。' },
        { key: 'vocabulary', label: '亮点词汇与搭配', score: 18, maxScore: 20, comment: '书面表达地道凝练，无低级重复。' },
        { key: 'grammar', label: '句法复杂度与零失误', score: 17, maxScore: 20, comment: '零语法失误，句型长短结合。' },
      ],
    },
    comparison: {
      scoreDelta: 4,
      dependencyIndex: 52,
      usageStyleLabel: '词汇句法进阶型',
      usageAnalysis: '第一阶段已构建完整三段骨架，第二阶段重点借助 AI 进行高阶词汇与分词句式替换，实现 +4 分跃升。',
      keyImprovements: [
        {
          category: '词汇升级',
          beforeQuote: 'short videos are fast and interesting, so people can relax quickly',
          afterQuote: 'short-form clips offer instant gratification, allowing individuals to unwind effortlessly',
          explanation: '以 instant gratification 与现在分词状语替代基础并列句。',
        },
      ],
      studyPlan: [
        '积累“即时满足、算法推荐、碎片化阅读”等考研高频议题词汇，减少闭卷阶段的低阶词依赖。',
      ],
    },
  },
};

export const SAMPLE_EVALUATION_RECORDS: ExamSessionRecord[] = [
  SAMPLE_EVALUATION_RECORD,
  SAMPLE_EVALUATION_RECORD_2,
];
