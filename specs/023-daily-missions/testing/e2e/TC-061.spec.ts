import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, notice, preset, quizAnswerUi, quizBet, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-12.3] [023:AC-3.7] TC-061 the notice during an 018 question: top edge, "Đóng", hides after 6 s, covers no answer / "Câu tiếp", focus and 30 s timer go on, role=status', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await wallet(page, 100, 0);
  await preset(page, ['topic@nha-hang', 'temple', 'quiz-5'], [0, 0, 4]);
  await quizBet(page, 10);
  await page.goto('/tu-hoc/tro-choi/ai-la-trieu-phu');
  const answers = page.getByRole('group', { name: 'Đáp án' });
  await expect(answers).toBeVisible({ timeout: 30_000 });
  // 1. the 5th right answer
  await quizAnswerUi(page, true);
  const n = notice(page);
  await expect(n).toHaveText('Hoàn thành nhiệm vụ "Trả lời đúng 5 câu trong AI là triệu phú"! Mở Nhiệm vụ trên bản đồ để nhận +50 xu.', { timeout: 3000 });
  const shown = Date.now();
  await evidence(page, 'TC-061', 1);
  // 2. position, "Đóng", no overlap, focus, status role
  const box = (await page.locator('.mission-notice').boundingBox())!;
  expect(box.y).toBeLessThan(120);
  await expect(page.locator('.mission-notice').getByRole('button', { name: 'Đóng' })).toHaveAttribute('tabindex', '-1');
  await expect(page.locator('.mission-notice-slot')).toHaveAttribute('role', 'status');
  const next = page.getByRole('button', { name: /Câu tiếp|Xem kết quả/ });
  for (const l of [...(await answers.getByRole('button').all()), next]) {
    const r = (await l.boundingBox())!;
    const overlap = !(r.x + r.width <= box.x || box.x + box.width <= r.x || r.y + r.height <= box.y || box.y + box.height <= r.y);
    expect(overlap).toBe(false);
  }
  const focusInNotice = await page.evaluate(() => !!document.activeElement?.closest('.mission-notice'));
  expect(focusInNotice).toBe(false);
  // the next question's 30 s timer runs while the notice shows
  await next.click();
  const clock = page.getByRole('timer').or(page.locator('[aria-label^="Còn "]')).first();
  await expect(clock).toBeVisible({ timeout: 10_000 });
  const a = await clock.getAttribute('aria-label');
  await page.waitForTimeout(2200);
  const b = await clock.getAttribute('aria-label');
  console.log('timer', a, '→', b);
  expect(a).not.toBe(b);
  // hides by itself after 6 s
  await expect(n).toHaveCount(0, { timeout: 8000 });
  const gone = Date.now() - shown;
  console.log('notice hidden after', gone, 'ms');
  expect(gone).toBeGreaterThanOrEqual(5000);
  await evidence(page, 'TC-061', 2);
});
