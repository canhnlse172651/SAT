import { expect, test } from '@playwright/test';
import { DESKTOP, buyLuckyUi, closeOpened, evidence, newHv, notice, offerOnS32, openTopic, playStage, preset, quizAnswerUi, quizBet, stagesViaApi, wallet } from './helpers';

test.afterEach(closeOpened);

const msg = (name: string, xu: number) => `Hoàn thành nhiệm vụ "${name}"! Mở Nhiệm vụ trên bản đồ để nhận +${xu} xu.`;

test('[023:AC-12.1] TC-059 S32: notice for "Cầu nguyện và cúng dường ở Chùa" ≤ 3 s', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: { width: 1280, height: 720 } });
  await wallet(page, 100, 0);
  await preset(page, ['topic@nha-hang', 'temple', 'run-1'], [0, 1, 0]);
  await offerOnS32(page, 10);
  await expect(notice(page)).toHaveText(msg('Cầu nguyện và cúng dường ở Chùa', 40), { timeout: 3000 });
  await expect(page.locator('[data-screen="S32"]')).toBeVisible();
  await evidence(page, 'TC-059', 'S32');
});

test('[023:AC-12.1] TC-059 S28: notice for "Mua số may mắn" ≤ 3 s', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await wallet(page, 300, 0);
  await preset(page, ['topic@nha-hang', 'lucky', 'run-1']);
  await buyLuckyUi(page, 8);
  await expect(notice(page)).toHaveText(msg('Mua số may mắn', 40), { timeout: 3000 });
  await expect(page).toHaveURL(/\/giai-tri\/so-may-man/);
  await evidence(page, 'TC-059', 'S28');
});

test('[023:AC-12.1] TC-059 S25: notice for "Chơi 1 lượt AI là triệu phú" ≤ 3 s when a round ends', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await wallet(page, 100, 0);
  await preset(page, ['topic@nha-hang', 'temple', 'quiz-1']);
  await quizBet(page, 10); // the round's bet (precondition); S25 reopens the open round
  await page.goto('/tu-hoc/tro-choi/ai-la-trieu-phu');
  for (let k = 0; k < 3; k++) {
    await expect(page.getByRole('group', { name: 'Đáp án' })).toBeVisible({ timeout: 30_000 });
    await quizAnswerUi(page, false);
    if (k < 2) await page.getByRole('button', { name: 'Câu tiếp' }).click({ timeout: 15_000 });
  }
  await expect(notice(page)).toHaveText(msg('Chơi 1 lượt AI là triệu phú', 30), { timeout: 3000 });
  await evidence(page, 'TC-059', 'S25');
});

test('[023:AC-12.1] TC-059 S31 Khách sạn: notice for "Hoàn thành chủ đề Khách sạn" ≤ 3 s', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['topic@khach-san', 'temple', 'run-1']);
  // stages 1 – 4 of today's run learnt (counted 4/5), stage 5 on S31
  await stagesViaApi(page, 'khach-san', 4);
  await openTopic(page, 'khach-san');
  await playStage(page);
  await expect(notice(page)).toHaveText(msg('Hoàn thành chủ đề Khách sạn', 50), { timeout: 3000 });
  await evidence(page, 'TC-059', 'S31');
});

test('[023:AC-12.1] [023:AC-3.7] TC-059 S24: notice for old "Mặc thử 3 món ở Cửa hàng" ≤ 3 s', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['try-on', 'run-10', 'restaurant'], [2, 0, 0]);
  await page.goto('/tu-hoc/cua-hang');
  const shelf = page.getByRole('list', { name: 'Kệ trưng bày' });
  await expect(shelf).toBeVisible({ timeout: 30_000 });
  await shelf.locator('.shelf-item').nth(3).click();
  await expect(notice(page)).toHaveText(msg('Mặc thử 3 món ở Cửa hàng', 30), { timeout: 3000 });
  await evidence(page, 'TC-059', 'S24');
});
