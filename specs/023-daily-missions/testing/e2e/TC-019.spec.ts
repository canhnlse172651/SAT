import { expect, test } from '@playwright/test';
import { DESKTOP, call, closeOpened, newHv, offer, openTopic, preset, quizAnswer, quizBet, stagesViaApi, story, today, waitPhase, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-3.3] TC-019 nothing that is not a finished activity counts: open round, left stage, refused offering, tryOn, other topic', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await wallet(page, 50, 0);
  await preset(page, ['topic@khach-san', 'temple', 'quiz-1']);
  // 1. AI là triệu phú: bet 10, 2 answers, the round stays open
  const id = await quizBet(page, 10);
  await quizAnswer(page, id, true);
  await quizAnswer(page, id, true);
  // 2. S31 Khách sạn: talk, answer one turn, leave before the last line
  await openTopic(page, 'khach-san');
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  const right = page.locator('.conv-option[data-right="true"][data-state="open"]').first();
  await right.waitFor({ timeout: 30_000 });
  await right.click();
  expect((await story(page)).phase).toBe('stage');
  await page.goto('/giai-tri');
  // 3. an offering over the balance: refused by 024
  const o = await offer(page, 5000);
  expect(o.status, JSON.stringify(o.body)).toBeGreaterThanOrEqual(400);
  // 4. a Store selection (not a mission of the day)
  const e = await call(page, 'POST', '/api/missions/events', { kind: 'tryOn', itemId: 'hat:cap' });
  console.log('tryOn →', e.status);
  expect(e.status).toBeLessThan(300);
  // 5. a stage of Nhà hàng
  await stagesViaApi(page, null, 1);
  // 6. GET
  const t = await today(page);
  console.log(JSON.stringify(t.missions));
  expect(t.missions[0]).toMatchObject({ id: 'topic@khach-san', progress: 0, target: 5 });
  expect(t.missions[1]).toMatchObject({ id: 'temple', progress: 0, target: 2 });
  expect(t.missions[2]).toMatchObject({ id: 'quiz-1', progress: 0, target: 1 });
});
