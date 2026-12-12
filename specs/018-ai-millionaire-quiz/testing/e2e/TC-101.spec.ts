import { expect, test } from '@playwright/test';
import { api, closeOpened, evidence, newHv, quizState, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:NFR-4] TC-101 Đồng hồ thiết bị lệch +10 phút: đồng hồ câu hỏi lệch ≤ 1 giây so với máy chủ, kể cả sau tải lại', async () => {
  const { page } = await newHv({ balance: 100 });
  await page.clock.setSystemTime(new Date(Date.now() + 10 * 60_000));
  await startRound(page, 10);
  const compare = async (n: string) => {
    const server = (await api(page, 'GET', '/api/game/quiz')).round.question.remainingMs as number;
    const shown = Number(await page.locator('.quiz-timer').innerText());
    console.log(n, 'shown', shown, 'server', server);
    expect(Math.abs(shown - server / 1000)).toBeLessThanOrEqual(1);
  };
  await compare('start');
  await page.waitForTimeout(15_000);
  await page.reload();
  await expect(page.getByText('Câu 1/20', { exact: true })).toBeVisible({ timeout: 20_000 });
  await expect.poll(async () => (await quizState(page)).remainingMs).not.toBeNull();
  await compare('after reload');
  await evidence(page, 'TC-101', 1);
});
