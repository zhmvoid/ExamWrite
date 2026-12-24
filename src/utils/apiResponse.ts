/**
 * Safely parses JSON from fetch responses so HTML gateway/auth/404 pages
 * produce clear, actionable error messages instead of cryptic SyntaxErrors.
 */
export async function parseApiJsonResponse<T>(
  response: Response,
  locale: 'zh' | 'en',
  fallbackError: string,
): Promise<T> {
  const isEn = locale === 'en';
  const text = await response.text();
  const contentType = response.headers.get('content-type') || '';

  let parsed: (T & { error?: string }) | null = null;
  if (text.trim()) {
    try {
      parsed = JSON.parse(text) as T & { error?: string };
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    if (parsed && typeof parsed.error === 'string' && parsed.error.trim()) {
      throw new Error(parsed.error);
    }
    if (response.status === 404) {
      throw new Error(
        isEn
          ? 'Backend AI endpoint (/api/ai/*) was not found (404). Make sure the published app runs the full-stack server (node server.ts), not static files only.'
          : '未找到后端 AI 接口（404）。请确认发布环境正在运行全栈服务（node server.ts），而非仅部署了静态页面。',
      );
    }
    if (response.status === 504 || response.status === 502) {
      throw new Error(
        isEn
          ? `AI service gateway error (${response.status}). The request may have timed out — please retry.`
          : `AI 服务网关响应异常（${response.status}），可能是请求超时或服务重启中，请稍后重试。`,
      );
    }
    throw new Error(fallbackError);
  }

  if (parsed === null) {
    if (contentType.includes('text/html') || text.trim().startsWith('<')) {
      throw new Error(
        isEn
          ? 'The server returned an HTML page instead of JSON. Please refresh the page or verify backend API routing on the published site.'
          : '服务器返回了网页而非接口数据，请刷新页面重新登录，或检查发布环境的后端接口路由。',
      );
    }
    throw new Error(fallbackError);
  }

  return parsed;
}
