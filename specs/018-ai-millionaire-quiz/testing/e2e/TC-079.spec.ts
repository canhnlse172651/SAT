import { expect, test } from '@playwright/test';
import { LOBBY, closeOpened, evidence, newHv, openMap, samePerson, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-12.4] TC-079 Số dư mới hiện ngay trên S25; S24, S26, sảnh chờ hiện "400 xu" sau khi tải lại', async () => {
  const h = await newHv({ balance: 500 });
  const tab2 = await samePerson(h.ctx, { sameContext: true });
  await tab2.page.goto('/tu-hoc/cua-hang');
  await expect(tab2.page.getByText('500 xu').first()).toBeVisible({ timeout: 30_000 });
  await h.page.bringToFront();
  await startRound(h.page, 100);
  const s25 = (await h.page.locator('.quiz').innerText()).replace(/\s+/g, ' ');
  await evidence(h.page, 'TC-079', 1);
  await tab2.page.bringToFront();
  await tab2.page.reload();
  await expect(tab2.page.getByText('400 xu').first()).toBeVisible({ timeout: 30_000 });
  await evidence(tab2.page, 'TC-079', 2);
  await openMap(tab2.page);
  await expect(tab2.page.getByText('400 xu').first()).toBeVisible({ timeout: 20_000 });
  await tab2.page.goto(LOBBY);
  await expect(tab2.page.locator('.lobby__balance')).toHaveText('400 xu', { timeout: 20_000 });
  await evidence(tab2.page, 'TC-079', 3);
  expect(/(^|\D)400 xu/.test(s25), `S25 phải hiện số dư mới "400 xu" ngay; thấy: ${s25}`).toBe(true);
});
