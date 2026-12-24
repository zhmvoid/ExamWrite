import test from 'node:test';
import assert from 'node:assert/strict';
import { parseApiJsonResponse } from './apiResponse.ts';

test('parseApiJsonResponse returns parsed JSON on 200 OK', async () => {
  const res = new Response(JSON.stringify({ summary: 'ok', suggestions: [] }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
  const data = await parseApiJsonResponse<{ summary: string; suggestions: unknown[] }>(res, 'zh', 'fallback');
  assert.equal(data.summary, 'ok');
});

test('parseApiJsonResponse propagates backend JSON error message', async () => {
  const res = new Response(JSON.stringify({ error: '自定义错误' }), {
    status: 502,
    headers: { 'content-type': 'application/json' },
  });
  await assert.rejects(() => parseApiJsonResponse(res, 'zh', 'fallback'), /自定义错误/);
});

test('parseApiJsonResponse explains HTML 404 from static hosting clearly', async () => {
  const res = new Response('<!doctype html><html>Not Found</html>', {
    status: 404,
    headers: { 'content-type': 'text/html' },
  });
  await assert.rejects(() => parseApiJsonResponse(res, 'zh', 'fallback'), /404.*node server\.ts/);
});

test('parseApiJsonResponse explains HTML 504 timeout cleanly', async () => {
  const res = new Response('<html>504 Gateway Timeout</html>', {
    status: 504,
    headers: { 'content-type': 'text/html' },
  });
  await assert.rejects(() => parseApiJsonResponse(res, 'en', 'fallback'), /504/);
});

test('parseApiJsonResponse rejects unexpected HTML on 200 OK', async () => {
  const res = new Response('<html><body>Login</body></html>', {
    status: 200,
    headers: { 'content-type': 'text/html' },
  });
  await assert.rejects(() => parseApiJsonResponse(res, 'zh', 'fallback'), /网页而非接口数据/);
});
