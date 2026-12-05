import { expect, test } from '@playwright/test';
import { answerUi, api, closeOpened, evidence, nextUi, newHv, playUi, quizState, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-18.3] TC-126 Thông báo hoàn thành nhiệm vụ trên S25: mép trên, role="status", "Đóng"; không đổi tiêu điểm / bảng; đồng hồ không bị ảnh hưởng', async () => {
  const { page } = await newHv({ balance: 100 });
  await api(page, 'POST', '/api/dev/missions', { ids: ['topic@khach-san', 'temple', 'quiz-1'], boxSeen: true });
  await startRound(page, 10);
  await playUi(page, 'ww');
  await nextUi(page);
  const k = await (await import('./helpers')).key(page);
  const wrong = (k.questions[2]!.correct + 1) % 4;
  await page.getByRole('group', { name: 'Đáp án' }).locator('button').nth(wrong).click();
  const notice = page.locator('.mission-notice');
  await expect(notice).toBeVisible({ timeout: 15_000 });
  const info = await page.evaluate(() => {
    const e = document.activeElement as HTMLElement | null;
    return { active: `${e?.tagName}.${e?.className} ${e?.getAttribute('aria-label') ?? ''}`, inNotice: !!e?.closest('.mission-notice-slot') };
  });
  const text = await notice.locator('.mission-notice__text').innerText();
  console.log('notice', text, '| focus', info.active);
  expect(text).toMatch(/^Hoàn thành nhiệm vụ /);
  await expect(page.locator('.mission-notice-slot')).toHaveAttribute('role', 'status');
  await expect(notice.getByRole('button', { name: 'Đóng' })).toBeVisible();
  const nb = (await notice.boundingBox())!;
  expect(nb.y).toBeLessThan(page.viewportSize()!.height * 0.25);
  expect((await quizState(page)).panel).toBe('question');
  expect(info.inNotice, `tiêu điểm: ${info.active}`).toBe(false);
  await evidence(page, 'TC-126', 1);
  // step 3: quiz-5 at 4/5, a new round, question 1 answered right
  await api(page, 'POST', '/api/dev/missions', { ids: ['topic@khach-san', 'temple', 'quiz-5'], progress: [0, 0, 4], boxSeen: true });
  await page.getByRole('button', { name: 'Xem kết quả' }).click();
  await page.getByRole('button', { name: 'Chơi lại' }).click();
  await (await import('./helpers')).placeBet(page, 10);
  await expect(notice).toHaveCount(0, { timeout: 10_000 });
  const before = (await quizState(page)).remainingMs;
  await answerUi(page, true);
  await nextUi(page);
  const r1 = (await quizState(page)).remainingMs;
  await expect(notice).toBeVisible({ timeout: 15_000 });
  const r2 = (await quizState(page)).remainingMs;
  await page.waitForTimeout(2000);
  const r3 = (await quizState(page)).remainingMs;
  console.log('remainingMs before', before, 'next q', r1, 'notice', r2, '+2s', r3);
  expect(r3).toBeLessThan(r2);
  expect(r2).toBeLessThanOrEqual(r1);
  await evidence(page, 'TC-126', 2);
});
