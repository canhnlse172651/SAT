import { expect, test } from '@playwright/test';
import { class100, closeOpened, hvPage } from './helpers';

test.afterEach(closeOpened);

test('[008:NFR-9] TC-079 the figure data adds at most 15 KB to the ranking answer of a 100-HV class', async ({ browser }) => {
  test.setTimeout(300_000);
  const d = await class100(browser, { figures: true });
  const { page: hv } = await hvPage(browser, d.students[0]!);

  // 1. GET /api/learn/ranking/<class>: body length with and without `figures`.
  const res = await hv.request.get(`/api/learn/ranking/${d.C.id}`);
  expect(res.status()).toBe(200);
  const raw = (await res.body()).toString('utf8');
  const body = JSON.parse(raw);
  expect(body.figures.podium.length + body.figures.crowd.length).toBe(100);
  for (const c of body.figures.crowd) expect(c.figure).toMatch(/^[0-9a-z]{13}$/);
  const full = Buffer.byteLength(JSON.stringify(body), 'utf8');
  const without = Buffer.byteLength(JSON.stringify({ ...body, figures: undefined }), 'utf8');
  test.info().annotations.push({ type: 'size', description: `response ${full} B, without figures ${without} B, figures ${full - without} B` });
  expect(full - without).toBeLessThanOrEqual(15 * 1024);
});
