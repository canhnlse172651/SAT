import { expect, test } from '@playwright/test';
import { closeOpened, evidence, LOBBY, newHv, openLobby, startRun } from './helpers';

test.afterAll(closeOpened);

const MSG = 'Bạn đã bắt đầu quá nhiều lượt trong một giờ. Vui lòng thử lại sau.';

// V26-95 / V26-96: sảnh chờ S27, không còn "Chế độ chơi".
test('[017:AC-7.10] TC-062 đã bắt đầu 120 lượt: ở lại sảnh chờ với thông báo', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser);
  // tiền điều kiện: 120 lượt trong 60 phút qua (API, từng nhóm 10)
  let ok = 0;
  for (let k = 0; k < 12; k++) {
    const rs = await Promise.all(Array.from({ length: 10 }, () => startRun(page, { level: 1, sound: false })));
    ok += rs.filter((r) => r.status === 201).length;
  }
  expect(ok, 'đã bắt đầu 120 lượt').toBe(120);
  await openLobby(page);
  const starts: number[] = [];
  page.on('response', (r) => {
    if (r.url().endsWith('/api/game/runs') && r.request().method() === 'POST') starts.push(r.status());
  });
  await page.getByRole('button', { name: 'Vào chơi' }).click();
  await expect(page.getByRole('alert')).toHaveText(MSG);
  await expect(page).toHaveURL(new RegExp(LOBBY + '$'));
  await expect(page.getByLabel('Cấp HSK')).toHaveValue('1');
  await expect(page.locator('[data-testid="run-stage"]')).toHaveCount(0);
  await evidence(page, 'TC-062', 1);
  expect(starts).toEqual([429]);
});
