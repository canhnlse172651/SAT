import { expect, test } from '@playwright/test';
import { LOBBY, MAP, closeOpened, evidence, gv, newHv, openMap, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 300_000 });
test.use({ actionTimeout: 20_000 });

const FORBIDDEN = /hủy cược|huỷ cược|đổi cược|hoàn xu|hoàn cược|hoàn lại xu|chuyển xu|tặng xu|cho xu|trừ xu|cộng xu/i;

test('[018:AC-12.5] TC-080 Không có cách nào hủy, hoàn, đổi cược hay chuyển xu (HV: S25, S26 / S27, "Lịch sử xu"; GV: T01 – T28)', async () => {
  const h = await newHv({ balance: 500 });
  await startRound(h.page, 100);
  const controls = async (p: import('@playwright/test').Page) =>
    (await p.locator('button, a, [role="button"], [role="menuitem"]').evaluateAll((els) =>
      els.map((e) => `${(e as HTMLElement).innerText} ${e.getAttribute('aria-label') ?? ''}`),
    )).join(' | ');
  const seen: Record<string, string> = {};
  seen.S25 = await controls(h.page);
  await openMap(h.page);
  seen.S26 = await controls(h.page);
  await h.page.getByRole('button', { name: 'Lịch sử xu' }).first().click();
  await expect(h.page.getByRole('dialog', { name: 'Lịch sử xu' })).toBeVisible();
  seen.history = await controls(h.page);
  await h.page.goto(LOBBY);
  await expect(h.page.getByRole('button', { name: 'Vào chơi' })).toBeVisible({ timeout: 20_000 });
  seen.S27 = await controls(h.page);
  await evidence(h.page, 'TC-080', 1);
  const g = await gv();
  const paths = ['/gv', '/gv/lop-hoc', '/gv/giao-trinh', '/gv/bai-thi', '/gv/hoc-vien', '/gv/bai-nop', `/gv/hoc-vien/${h.id}`, '/gv/tai-khoan', '/gv/kho-tu-hoc', '/gv/kho-tu-hoc/tu-vung', '/gv/kho-tu-hoc/nghe-hoi-thoai', '/gv/kho-tu-hoc/de-thi-thu', '/gv/kho-tu-hoc/chu-han', '/gv/kho-tu-hoc/gia-cua-hang'];
  for (const p of paths) {
    await g.page.goto(p);
    await g.page.waitForLoadState('networkidle').catch(() => undefined);
    await g.page.waitForTimeout(800);
    seen[p] = `${await controls(g.page)} ${await g.page.locator('body').innerText()}`;
  }
  for (const [where, text] of Object.entries(seen)) expect(text, where).not.toMatch(FORBIDDEN);
  expect(MAP).toBe('/giai-tri');
});
