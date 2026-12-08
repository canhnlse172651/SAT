import { expect, test } from '@playwright/test';
import { api, answerUi, apiStatus, closeOpened, evidence, mcBubble, newHv, nextUi, quizState, S25, samePerson, startRound } from './helpers';
import { loseStudio, recordClientEvents } from './ctx';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-14.6] [018:AC-14.8] [018:AC-11.4] TC-090 Mất ngữ cảnh đồ họa ở câu 2, không trả lại: màn hình lỗi sau ~3 giây (contextLost), lượt giữ nguyên', async () => {
  const { ctx, page } = await newHv({ balance: 100 });
  const events = recordClientEvents(page);
  await startRound(page, 10);
  await expect.poll(async () => (await quizState(page)).scene, { timeout: 30_000 }).toBe('3d');
  await answerUi(page, true);
  await nextUi(page);
  const before = await quizState(page);
  // 1.
  expect(await loseStudio(page)).toBe(true);
  const lostAt = Date.now();
  // 2a. after 1 s
  await page.waitForTimeout(1000 - (Date.now() - lostAt));
  await expect(page.locator('[data-scene3d="error"]')).toHaveCount(0);
  await expect(page.getByText('Câu 2/20', { exact: true })).toBeVisible();
  const t1 = await quizState(page);
  expect(t1.i).toBe(1);
  await page.waitForTimeout(500);
  const t1b = await quizState(page);
  console.log('after 1s remainingMs', t1.remainingMs, '→', t1b.remainingMs);
  expect(t1b.remainingMs).toBeLessThan(t1.remainingMs);
  await evidence(page, 'TC-090', '1s');
  // 2b. after 4 s
  await page.waitForTimeout(Math.max(0, 4000 - (Date.now() - lostAt)));
  await expect(page.locator('[data-scene3d="error"]')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Không tải được hình 3D' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Về trang chủ' })).toBeVisible();
  await expect(page.getByText(/^Câu \d+\/20$/)).toHaveCount(0);
  await expect(page.locator('[data-quiz-state]')).toHaveCount(0);
  await evidence(page, 'TC-090', '4s');
  await page.waitForTimeout(300);
  console.log('client-events', JSON.stringify(events.map((e) => ({ dt: e.at - lostAt, ...e.body }))));
  expect(events.length).toBe(1);
  expect(events[0]!.body['reason']).toBe('contextLost');
  expect(events[0]!.body['screen']).toBe('S25');
  expect(await apiStatus(page)).toBe(true);
  // remainingMs of question 2 by the server (round view without ?open=1 — not an action)
  const r1 = (await api(page, 'GET', '/api/game/quiz')).round;
  await page.waitForTimeout(1000);
  const r2 = (await api(page, 'GET', '/api/game/quiz')).round;
  console.log('server remainingMs', r1.question.remainingMs, '→', r2.question.remainingMs, 'i', r2.i);
  expect(r2.roundId).toBe(before.roundId);
  expect(r2.i).toBe(1);
  expect(r2.question.remainingMs).toBeLessThan(r1.question.remainingMs);
  // 3. a new tab (WebGL) within the 30 s of question 2
  const { page: p2 } = await samePerson(ctx, { sameContext: true });
  await p2.goto(S25);
  await expect(p2.locator('[data-quiz-state]')).toBeAttached({ timeout: 30_000 });
  await expect(p2.getByText('Câu 2/20', { exact: true })).toBeVisible({ timeout: 15_000 });
  const s2 = await quizState(p2);
  const srv = (await api(p2, 'GET', '/api/game/quiz')).round;
  console.log('new tab', JSON.stringify({ i: s2.i, remainingMs: s2.remainingMs, server: srv.question.remainingMs, scene: s2.scene }));
  expect(s2.roundId).toBe(before.roundId);
  expect(s2.i).toBe(1);
  if (srv.question.remainingMs > 0) expect(Math.abs(s2.remainingMs - srv.question.remainingMs)).toBeLessThanOrEqual(1500);
  else await expect(p2.getByText('Hết giờ!')).toBeVisible();
  await expect(mcBubble(p2)).toHaveText('Chào mừng bạn quay lại! Chúng ta tiếp tục nhé.');
  await evidence(p2, 'TC-090', 'tab-moi');
});
