import { expect, test } from '@playwright/test';
import { card, evidence, freshStudents, gvPage, holder, hvPage, newClass, S07, scheduledExam, start, submit, uid } from './helpers';

test('[006:AC-9.12] TC-122 S07, the lobby and the S08 of a submitted exam keep the HV navigation', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const [h] = await freshStudents(page, 1);
  const A = await newClass(page, [h!]);
  const open = `TC-122 mở ${uid()}`;
  const done = `TC-122 nộp ${uid()}`;
  await scheduledExam(page, { name: open, classIds: [A.id] });
  const sub = await scheduledExam(page, { name: done, classIds: [A.id] });
  const hv = await hvPage(browser, h!);
  const p = hv.page;
  // Precondition: the second exam is already submitted.
  const k = holder();
  expect((await start(p, sub.id, k)).status).toBe(200);
  expect((await submit(p, sub.id, k)).status).toBe(200);

  const nav = p.getByRole('navigation', { name: 'Thanh tab' });
  for (const [width, height] of [
    [390, 844],
    [1280, 800],
  ] as const) {
    await p.setViewportSize({ width, height });
    // 1. S07.
    await p.goto(S07);
    await expect(card(p, open)).toBeVisible();
    await expect(nav).toBeVisible();
    const b = (await nav.boundingBox())!;
    if (width === 390) expect(b.y + b.height, 'tab bar at the bottom').toBeGreaterThan(height - 80);
    else expect(b.x, 'sidebar at the left').toBeLessThan(10);
    // 2. "Vào thi" → the lobby.
    await card(p, open).getByRole('button', { name: 'Vào thi' }).click();
    await expect(p.getByRole('button', { name: 'Bắt đầu làm bài' })).toBeVisible();
    await expect(nav).toBeVisible();
    await evidence(p, 'TC-122', width === 390 ? 1 : 3);
    await p.getByRole('button', { name: 'Quay lại' }).click();
    // 3. S08 of the submitted exam.
    await card(p, done).getByRole('link', { name: done }).click();
    await expect(p.getByText(/^\d+\/100$/).first()).toBeVisible();
    await expect(nav).toBeVisible();
    await evidence(p, 'TC-122', width === 390 ? 2 : 4);
  }
});
