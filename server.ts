import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const ASSIST_MODELS: Array<{ model: string; thinkingLevel: 'minimal' | 'low' }> = [
  { model: 'gemini-3.5-flash-lite', thinkingLevel: 'minimal' },
  { model: 'gemini-helium', thinkingLevel: 'minimal' },
];

const EVALUATE_MODELS: Array<{ model: string; thinkingLevel: 'minimal' | 'low' }> = [
  { model: 'gemini-3.5-flash-lite', thinkingLevel: 'low' },
  { model: 'gemini-helium', thinkingLevel: 'low' },
];

function isRetryableGeminiError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('503') ||
    lower.includes('504') ||
    lower.includes('500') ||
    lower.includes('429') ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('unavailable') ||
    lower.includes('timeout') ||
    lower.includes('timed out') ||
    lower.includes('resource_exhausted') ||
    lower.includes('deadline_exceeded')
  );
}

function formatGeminiErrorMessage(rawMessage: string, isEn: boolean, context: 'assist' | 'evaluate'): string {
  const lower = rawMessage.toLowerCase();
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403') || lower.includes('api key not valid')) {
    return isEn
      ? 'Gemini API key is invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.'
      : 'Gemini API 密钥无效或无权限，请在 Settings > Secrets 中检查 GEMINI_API_KEY。';
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return isEn
      ? 'API quota exceeded or rate-limited (429). Please wait briefly or select a billing-enabled API key in Settings > Secrets.'
      : 'API 调用配额已满或触发限流（429），请稍后重试，或在 Settings > Secrets 中切换已启用计费的 API 密钥。';
  }
  if (lower.includes('503') || lower.includes('high demand') || lower.includes('unavailable') || lower.includes('overloaded')) {
    return isEn
      ? 'The AI service is temporarily experiencing high demand (503). Please try again in a moment.'
      : 'AI 服务当前请求高峰繁忙（503），请稍等片刻后重试。';
  }
  if (lower.includes('timeout') || lower.includes('timed out') || lower.includes('deadline_exceeded') || lower.includes('504')) {
    return isEn
      ? 'The AI request timed out. Please try again.'
      : 'AI 请求超时，请稍后重试。';
  }
  return context === 'assist'
    ? isEn
      ? `AI Copilot request failed: ${rawMessage}`
      : `AI 助手调用失败：${rawMessage}`
    : isEn
      ? `Dual evaluation failed: ${rawMessage}`
      : `双阶段测评生成失败：${rawMessage}`;
}

function parseJsonResponseText(raw: string): unknown {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return JSON.parse(fenced ? fenced[1].trim() : trimmed);
}

async function createJsonInteractionWithFallback(
  ai: GoogleGenAI,
  params: {
    systemInstruction: string;
    input: string;
    schema: Record<string, unknown>;
    candidates: Array<{ model: string; thinkingLevel: 'minimal' | 'low' }>;
    timeoutMs?: number;
  },
): Promise<{ raw: string; model: string }> {
  const timeoutMs = params.timeoutMs ?? 25000;
  let lastError: unknown;

  for (let i = 0; i < params.candidates.length; i++) {
    const candidate = params.candidates[i];
    const maxTries = i === 0 ? 2 : 1;

    for (let attempt = 1; attempt <= maxTries; attempt++) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        const timeoutPromise = new Promise<never>((_, reject) => {
          timer = setTimeout(() => {
            reject(new Error(`Request timed out after ${Math.round(timeoutMs / 1000)}s`));
          }, timeoutMs);
        });

        const interaction = await Promise.race([
          ai.interactions.create({
            model: candidate.model,
            system_instruction: params.systemInstruction,
            input: params.input,
            generation_config: { thinking_level: candidate.thinkingLevel },
            store: false,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: params.schema,
            },
          }),
          timeoutPromise,
        ]);

        const raw = interaction.output_text?.trim();
        if (!raw) {
          throw new Error('Empty model response');
        }
        return { raw, model: candidate.model };
      } catch (err: unknown) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        if (!isRetryableGeminiError(msg)) {
          throw err;
        }
        if (attempt < maxTries) {
          await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
        }
      } finally {
        if (timer) clearTimeout(timer);
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Unknown Gemini API error');
}

function clampString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

interface AssistRequestBody {
  locale?: string;
  mode?: string;
  customPrompt?: string;
  examName?: string;
  promptTitle?: string;
  promptText?: string;
  stage1Essay?: string;
  currentEssay?: string;
}

interface EvaluateRequestBody {
  locale?: string;
  examName?: string;
  scaleLabel?: string;
  maxScore?: number;
  targetWords?: number;
  promptTitle?: string;
  promptText?: string;
  stage1Essay?: string;
  stage2Essay?: string;
  stage1DurationSec?: number;
  stage2DurationSec?: number;
  dimensions?: Array<{ key: string; label: string; englishLabel: string }>;
  aiLogs?: Array<{
    mode: string;
    userQuery: string;
    appliedCount: number;
    summary: string;
  }>;
}

const MODE_INSTRUCTIONS: Record<string, string> = {
  grammar:
    'Focus on diagnosing grammatical errors, subject-verb agreement, tense consistency, article usage, punctuation, and sentence fragments/run-ons in the current essay.',
  lexical:
    'Focus on upgrading repetitive or informal vocabulary into precise academic collocations, idiomatic phrasing, and varied sentence structures.',
  arguments:
    'Focus on strengthening thesis clarity, logical depth, concrete examples, counter-arguments, and analytical reasoning relevant to the exam prompt.',
  coherence:
    'Focus on improving paragraph transitions, topic sentences, cohesive devices, and overall essay flow without altering the writer’s core voice.',
  custom:
    'Respond directly to the writer’s specific instruction below while maintaining academic exam standards.',
};

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const hasKey = Boolean(getAiClient());
    res.json({ ok: true, aiConfigured: hasKey });
  });

  app.post('/api/ai/assist', async (req: Request, res: Response) => {
    const body = (req.body || {}) as AssistRequestBody;
    const isEn = body.locale === 'en';

    const ai = getAiClient();
    if (!ai) {
      res.status(500).json({
        error: isEn
          ? 'Gemini API key is not configured. Please set GEMINI_API_KEY in Settings > Secrets.'
          : 'Gemini API 密钥未配置，请在 Settings > Secrets 中配置 GEMINI_API_KEY 后重试。',
      });
      return;
    }

    const mode = clampString(body.mode, 40) || 'custom';
    const customPrompt = clampString(body.customPrompt, 1200);
    const examName = clampString(body.examName, 120) || 'English Writing Exam';
    const promptTitle = clampString(body.promptTitle, 240);
    const promptText = clampString(body.promptText, 2500);
    const currentEssay = clampString(body.currentEssay, 16000);

    if (!currentEssay) {
      res.status(400).json({
        error: isEn
          ? 'Your essay is currently empty. Write a draft before calling the AI Copilot.'
          : '当前作文内容为空，请先输入正文再调用 AI 助手。',
      });
      return;
    }

    if (mode === 'custom' && !customPrompt) {
      res.status(400).json({
        error: isEn ? 'Please enter a specific AI instruction.' : '请输入具体的 AI 辅导指令。',
      });
      return;
    }

    const feedbackLang = isEn ? 'English' : 'Chinese';
    const modeDirective = MODE_INSTRUCTIONS[mode] || MODE_INSTRUCTIONS.custom;
    const systemInstruction = [
      'You are a rigorous English writing exam coach assisting a student during Stage 2 (AI-Assisted Revision Phase) of a two-stage exam simulator.',
      `Provide concise, high-value ${feedbackLang} explanations paired with exact English quotes from the student draft and concrete improved English rewrites.`,
      'CRITICAL: In every suggestion item, `original` MUST be an exact verbatim substring copied from the student current essay whenever you propose editing an existing sentence (or empty string "" if proposing a brand-new sentence/argument to add). Never invent or paraphrase `original` text.',
      'Return valid JSON matching the requested schema.',
    ].join('\n');

    const userInput = [
      `Exam Type: ${examName}`,
      promptTitle ? `Prompt Title: ${promptTitle}` : '',
      promptText ? `Exam Prompt:\n${promptText}` : '',
      `Selected Coaching Mode: ${mode}`,
      `Mode Focus: ${modeDirective}`,
      customPrompt ? `Student Specific Request: ${customPrompt}` : '',
      `Student Current Essay (Stage 2 Draft):\n"""\n${currentEssay}\n"""`,
      `Provide 1 concise overall ${feedbackLang} summary (\`summary\`) and 2 to 4 actionable suggestions (\`suggestions\`).`,
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const { raw } = await createJsonInteractionWithFallback(ai, {
        systemInstruction,
        input: userInput,
        candidates: ASSIST_MODELS,
        timeoutMs: 25000,
        schema: {
          type: 'object',
          properties: {
            summary: {
              type: 'string',
              description: `Concise diagnostic overview in ${feedbackLang} (2-3 sentences).`,
            },
            suggestions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: {
                    type: 'string',
                    description: `Short ${feedbackLang} label for this suggestion.`,
                  },
                  original: {
                    type: 'string',
                    description:
                      'Exact verbatim English substring from the current essay to replace, or empty string if adding new content.',
                  },
                  improved: {
                    type: 'string',
                    description: 'Polished English sentence or paragraph.',
                  },
                  explanation: {
                    type: 'string',
                    description: `Clear ${feedbackLang} explanation of why this improvement works for the exam.`,
                  },
                },
                required: ['title', 'original', 'improved', 'explanation'],
              },
            },
          },
          required: ['summary', 'suggestions'],
        },
      });

      const parsed = parseJsonResponseText(raw);
      res.json(parsed);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown Gemini API error';
      console.error('[/api/ai/assist] Error:', message);
      res.status(502).json({
        error: formatGeminiErrorMessage(message, isEn, 'assist'),
      });
    }
  });

  app.post('/api/ai/evaluate', async (req: Request, res: Response) => {
    const body = (req.body || {}) as EvaluateRequestBody;
    const isEn = body.locale === 'en';
    const feedbackLang = isEn ? 'English' : 'Chinese';

    const ai = getAiClient();
    if (!ai) {
      res.status(500).json({
        error: isEn
          ? 'Gemini API key is not configured. Please set GEMINI_API_KEY in Settings > Secrets.'
          : 'Gemini API 密钥未配置，请在 Settings > Secrets 中配置 GEMINI_API_KEY 后重试。',
      });
      return;
    }

    const examName = clampString(body.examName, 120) || 'IELTS Academic Writing Task 2';
    const scaleLabel = clampString(body.scaleLabel, 40) || (isEn ? '9.0 Band' : '9.0 分制');
    const maxScore = Number(body.maxScore) > 0 ? Number(body.maxScore) : 9;
    const targetWords = Number(body.targetWords) > 0 ? Number(body.targetWords) : 250;
    const promptTitle = clampString(body.promptTitle, 240);
    const promptText = clampString(body.promptText, 2500);
    const stage1Essay = clampString(body.stage1Essay, 16000);
    const stage2Essay = clampString(body.stage2Essay, 16000);
    const stage1DurationSec = Math.max(0, Number(body.stage1DurationSec) || 0);
    const stage2DurationSec = Math.max(0, Number(body.stage2DurationSec) || 0);
    const dimensions = Array.isArray(body.dimensions) ? body.dimensions.slice(0, 6) : [];
    const aiLogs = Array.isArray(body.aiLogs) ? body.aiLogs.slice(0, 30) : [];

    if (!stage1Essay || !stage2Essay) {
      res.status(400).json({
        error: isEn
          ? 'Both Stage 1 and Stage 2 essays are required to generate a comparative evaluation.'
          : '第一阶段与第二阶段作文均不能为空，无法生成对比测评。',
      });
      return;
    }

    const dimensionPromptList =
      dimensions.length > 0
        ? dimensions.map((d) => `- key="${d.key}", label="${isEn ? d.englishLabel : `${d.label} (${d.englishLabel})`}"`).join('\n')
        : [
            '- key="task_response", label="Task Response"',
            '- key="coherence", label="Coherence & Cohesion"',
            '- key="lexical", label="Lexical Resource"',
            '- key="grammar", label="Grammatical Range & Accuracy"',
          ].join('\n');

    const aiLogsSummary =
      aiLogs.length === 0
        ? 'No AI calls were made during Stage 2.'
        : aiLogs
            .map(
              (log, idx) =>
                `${idx + 1}. [mode=${log.mode}] query="${log.userQuery}" | appliedSuggestions=${log.appliedCount}`,
            )
            .join('\n');

    const systemInstruction = [
      'You are a senior official English writing examiner and educational assessment specialist.',
      'You must evaluate TWO versions of an exam essay written in a controlled two-stage simulation:',
      '1) Stage 1 Essay: Written strictly closed-book WITHOUT any AI assistance or spellcheck.',
      '2) Stage 2 Essay: Revised and upgraded WITH optional AI Writing Copilot assistance.',
      `Score BOTH Stage 1 and Stage 2 rigorously on a 0 to ${maxScore} scale (${scaleLabel}) against the target word count (${targetWords} words).`,
      'Be calibrated and objective: if Stage 1 is short, incomplete, or has grammar errors, reflect that honestly in Stage 1 scores. If Stage 2 improved meaningfully, reflect the exact score delta; if Stage 2 barely changed or became unnatural, reflect that honestly too.',
      `Write all summaries, strengths, weaknesses, dimension comments, usageAnalysis, explanations, and studyPlan items in crisp, professional ${feedbackLang}, while keeping direct English quotes (\`beforeQuote\`, \`afterQuote\`) verbatim from the two drafts.`,
      'Return strictly valid JSON matching the schema.',
    ].join('\n');

    const userInput = [
      `Exam: ${examName} (Scale: 0-${maxScore}, ${scaleLabel}, Target Words: ${targetWords})`,
      promptTitle ? `Topic: ${promptTitle}` : '',
      promptText ? `Prompt:\n${promptText}` : '',
      `Rubric Dimensions (use these exact keys and labels):\n${dimensionPromptList}`,
      `Stage 1 Duration: ${stage1DurationSec}s\nStage 1 Independent Essay (NO AI):\n"""\n${stage1Essay}\n"""`,
      `Stage 2 Duration: ${stage2DurationSec}s\nStage 2 AI-Assisted Essay:\n"""\n${stage2Essay}\n"""`,
      `Stage 2 AI Usage Telemetry (${aiLogs.length} calls):\n${aiLogsSummary}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const stageSchema = {
      type: 'object',
      properties: {
        totalScore: { type: 'number', description: `Overall score out of ${maxScore}` },
        cefrLevel: { type: 'string', description: 'Estimated CEFR level e.g. B1, B2, B2+, C1, C2' },
        summary: { type: 'string', description: `Overall assessment in ${feedbackLang} (2-3 sentences).` },
        strengths: { type: 'array', items: { type: 'string' }, description: `2-3 key strengths in ${feedbackLang}.` },
        weaknesses: { type: 'array', items: { type: 'string' }, description: `2-3 key weaknesses in ${feedbackLang}.` },
        dimensions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              key: { type: 'string' },
              label: { type: 'string' },
              score: { type: 'number' },
              maxScore: { type: 'number' },
              comment: { type: 'string', description: `Specific ${feedbackLang} feedback for this dimension.` },
            },
            required: ['key', 'label', 'score', 'maxScore', 'comment'],
          },
        },
      },
      required: ['totalScore', 'cefrLevel', 'summary', 'strengths', 'weaknesses', 'dimensions'],
    };

    try {
      const { raw } = await createJsonInteractionWithFallback(ai, {
        systemInstruction,
        input: userInput,
        candidates: EVALUATE_MODELS,
        timeoutMs: 35000,
        schema: {
          type: 'object',
          properties: {
            stage1: stageSchema,
            stage2: stageSchema,
            comparison: {
              type: 'object',
              properties: {
                scoreDelta: {
                  type: 'number',
                  description: 'stage2.totalScore minus stage1.totalScore',
                },
                dependencyIndex: {
                  type: 'number',
                  description: '0 to 100 indicating how much the final quality relied on AI revisions vs independent baseline.',
                },
                usageStyleLabel: {
                  type: 'string',
                  description: `Short ${feedbackLang} label describing AI collaboration pattern.`,
                },
                usageAnalysis: {
                  type: 'string',
                  description: `Detailed ${feedbackLang} analysis comparing Stage 1 independent capability vs Stage 2 AI-assisted ceiling and how AI was used.`,
                },
                keyImprovements: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      category: { type: 'string', description: `Category label in ${feedbackLang}.` },
                      beforeQuote: { type: 'string', description: 'Verbatim quote from Stage 1 essay.' },
                      afterQuote: { type: 'string', description: 'Corresponding improved quote from Stage 2 essay.' },
                      explanation: { type: 'string', description: `${feedbackLang} explanation of why this change improved the score.` },
                    },
                    required: ['category', 'beforeQuote', 'afterQuote', 'explanation'],
                  },
                },
                studyPlan: {
                  type: 'array',
                  items: { type: 'string' },
                  description: `3 concrete ${feedbackLang} training recommendations to bridge Stage 1 independent writing toward Stage 2 quality.`,
                },
              },
              required: [
                'scoreDelta',
                'dependencyIndex',
                'usageStyleLabel',
                'usageAnalysis',
                'keyImprovements',
                'studyPlan',
              ],
            },
          },
          required: ['stage1', 'stage2', 'comparison'],
        },
      });

      const parsed = parseJsonResponseText(raw);
      res.json(parsed);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown Gemini API error';
      console.error('[/api/ai/evaluate] Error:', message);
      res.status(502).json({
        error: formatGeminiErrorMessage(message, isEn, 'evaluate'),
      });
    }
  });

  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build artifacts not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ExamWrite server running at http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
