import { expect, test } from '@playwright/test';
import { apiBet, apiNext, apiSeq, closeOpened, evidence, newHv, openS25, quizState, samePerson, serverClock } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-11.3] TC-067 Rời đi khi "Sai 2/2" ở câu 9: câu 9 hết giờ khi vắng → thua; mở lại thấy "Kết quả" + lời báo', async () => {
  const h = await newHv({ balance: 100 });
  const r = await apiBet(h.page, 10);
  const id = r.body.roundId;
  await apiSeq(h.page, id, 0, 'ww' + 'r'.repeat(6));
  await apiNext(h.page, id);
  await openS25(h.page);
  await expect(h.page.getByText('Câu 9/20', { exact: true })).toBeVisible({ timeout: 20_000 });
  await expect(h.page.getByText('Sai 2/2', { exact: true })).toBeVisible();
  const again = await samePerson(h.ctx);
  await h.page.close();
  await serverClock(again.page, 60_000);
  await openS25(again.page);
  await expect(again.page.getByRole('heading', { name: 'Bạn đã thua' })).toBeVisible({ timeout: 20_000 });
  await expect(again.page.getByText('Lượt chơi này đã kết thúc khi bạn không ở trong trò chơi.')).toBeVisible();
  expect((await quizState(again.page)).panel).toBe('result');
  await evidence(again.page, 'TC-067', 1);
});
