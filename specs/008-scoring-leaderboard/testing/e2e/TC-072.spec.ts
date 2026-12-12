import { expect, test } from '@playwright/test';
import { bigCourse, closeOpened, evidence, gvPage, hvPage, lessonOptions, myScore, openS09, people, timeLessonChange } from './helpers';
import { p95 } from '../../../005-exercises/testing/e2e/helpers';

test.afterEach(closeOpened);

test('[008:NFR-2] TC-072 changing the Bài shows its list within 300 ms (p95), without reload or API call', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page: gv } = await gvPage(browser);
  const { An } = await people(gv, ['An']);
  // A class whose course has 30 Bài × 10 sets, all with a Hạn nộp.
  const { cls } = await bigCourse(gv, [An]);

  // 1. "Điểm của tôi" at 360 px.
  const { page: hv } = await hvPage(browser, An, { width: 360, height: 740 });
  await openS09(hv, cls.id);
  await myScore(hv);
  const options = await lessonOptions(hv);
  expect(options).toHaveLength(30);
  await hv.evaluate(() => ((window as unknown as { __qa072: number }).__qa072 = 1));
  const apiCalls: string[] = [];
  hv.on('request', (r) => {
    if (r.url().includes('/api/')) apiCalls.push(r.url());
  });

  // 2. Change the Bài 20 times; time until the new Bài's 10 rows are shown.
  const ms: number[] = [];
  for (let i = 0; i < 20; i++) {
    const label = options[(i * 7 + 3) % 30]!;
    ms.push(await timeLessonChange(hv, label, `${label} · `, 10));
  }
  test.info().annotations.push({ type: 'timing', description: `Bài change ms: ${ms.map(Math.round).join(' ')}; p95 ${Math.round(p95(ms))}` });
  await evidence(hv, 'TC-072', 1);
  expect(p95(ms)).toBeLessThanOrEqual(300);
  expect(await hv.evaluate(() => (window as unknown as { __qa072?: number }).__qa072)).toBe(1); // no reload
  expect(apiCalls).toEqual([]); // no API call
});
