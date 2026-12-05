import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, newHv, openMap, openPanel, sameHvOtherDevice, today, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-2.4] TC-010 the same 3 missions and progress on another device after the balance changed; no way to swap / skip / add', async ({ browser }) => {
  test.setTimeout(120_000);
  const a = await newHv(browser, { viewport: PHONE });
  await wallet(a.page, 150, 0);
  // 1. the 3 ids
  const t1 = await today(a.page);
  // 2. balance 0
  await wallet(a.page, 0);
  // 3. S26 on a second browser of the same account
  const b = await sameHvOtherDevice(browser, a.ctx, { viewport: PHONE });
  await openMap(b.page);
  const panel = await openPanel(b.page);
  const t2 = await today(b.page);
  expect(t2.missions).toEqual(t1.missions);
  for (const m of t1.missions) await expect(panel.locator(`[data-mission="${m.id}"]`)).toHaveAttribute('data-state', m.state);
  const labels = (await panel.getByRole('button').allInnerTexts()).map((s) => s.trim());
  const names = await panel.getByRole('button').evaluateAll((bs) => bs.map((x) => x.getAttribute('aria-label') ?? (x as HTMLElement).innerText.trim()));
  console.log('panel buttons', names.join(' | '));
  for (const n of names) expect(['Đóng', 'Đi tới', 'Nhận thưởng']).toContain(n);
  expect(labels.some((l) => /Đổi|Bỏ|Thêm|Làm mới nhiệm vụ/.test(l))).toBe(false);
  await evidence(b.page, 'TC-010', 1);
});
