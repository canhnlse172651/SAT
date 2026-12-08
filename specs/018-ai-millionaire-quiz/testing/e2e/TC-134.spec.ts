import { expect, test } from '@playwright/test';
import { answerUi, api, balanceOf, closeOpened, evidence, MAP, mcBubble, newHv, nextUi, quietMap, quizState, S25, startRound, village } from './helpers';
import { recordClientEvents } from './ctx';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-14.11] [018:AC-11.4] TC-134 Phần 3D cũ (bản phát hành mới): 3 lần lỗi → trang tải lại 1 lần → trường quay hiện, lượt mở lại đúng câu 2', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  await expect.poll(async () => (await quizState(page)).scene, { timeout: 30_000 }).toBe('3d');
  await answerUi(page, true);
  await nextUi(page);
  const before = await quizState(page);
  // leave S25 for S26
  await quietMap(page);
  await page.goto(MAP);
  await expect.poll(async () => (await village(page).catch(() => ({}))).scene, { timeout: 40_000 }).toMatch(/^(3d|still)$/);
  expect(await page.evaluate(() => sessionStorage.getItem('sat.chunkReload'))).toBeNull();
  const events = recordClientEvents(page);
  const docs: number[] = [];
  page.on('request', (r) => {
    if (r.isNavigationRequest() && r.frame() === page.mainFrame() && r.resourceType() === 'document') docs.push(Date.now());
  });
  const tries: string[] = [];
  await page.route('**/studio-scene*', (r) => {
    const ok = docs.length >= 2; // after the page reloaded
    tries.push(`${docs.length}:${ok ? 'ok' : 'x'}`);
    return ok ? r.continue() : r.abort();
  });
  // 1. reopen S25 (direct link)
  const t0 = Date.now();
  await page.goto(S25);
  // 2.
  await expect.poll(async () => (await quizState(page).catch(() => ({}))).scene, { timeout: 15_000, intervals: [100] }).toBe('3d');
  const readyMs = Date.now() - t0;
  const reloadAfter = docs[1] ? docs[1] - docs[0]! : -1;
  const s = await quizState(page);
  const srv = (await api(page, 'GET', '/api/game/quiz')).round;
  const mc = await mcBubble(page).innerText();
  console.log('TC-134', JSON.stringify({ readyMs, reloads: docs.length - 1, reloadAfter, tries, i: s.i, rem: s.remainingMs, server: srv.question.remainingMs, graded: srv.question.graded?.result, mc }));
  await evidence(page, 'TC-134', 1);
  expect(docs.length - 1, 'trang tải lại đúng 1 lần').toBe(1);
  expect.soft(tries.filter((t) => t.endsWith('x')).length, '3 lần lỗi trước khi tải lại').toBe(3);
  expect(await page.locator('[data-scene3d="error"]').count()).toBe(0);
  expect(events.length, '0 POST /api/client-events').toBe(0);
  expect(s.roundId).toBe(before.roundId);
  expect(s.i).toBe(1);
  expect(s.wrong).toBe(before.wrong);
  expect(await balanceOf(page)).toBe(90);
  await expect(page.getByText('Câu 2/20', { exact: true })).toBeVisible();
  if (srv.question.graded) await expect(page.getByText('Hết giờ!')).toBeVisible();
  else expect(Math.abs(s.remainingMs - srv.question.remainingMs)).toBeLessThanOrEqual(1500);
  expect(mc).toBe('Chào mừng bạn quay lại! Chúng ta tiếp tục nhé.');
  // 3.
  const mark = await page.evaluate(() => sessionStorage.getItem('sat.chunkReload'));
  console.log('sat.chunkReload', mark);
  expect(mark).not.toBeNull();
});
