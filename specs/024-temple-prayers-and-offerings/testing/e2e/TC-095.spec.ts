import { expect, test } from '@playwright/test';
import { PRAYERS, closeOpened, gv, newHv, offerApi, prayApi, setBalance } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-14.2] [024:NFR-7] TC-095 nothing about offerings reaches the GV: T29 and the student list responses carry no offering field', async ({ browser }) => {
  test.setTimeout(90_000);
  // HV đã cúng dường (and prayed, so that T29 lists them)
  const hv = await newHv(browser);
  await setBalance(hv.page, 1000);
  expect((await offerApi(hv.page, 250)).status).toBe(201);
  expect((await offerApi(hv.page, 50)).status).toBe(201);
  expect((await prayApi(hv.page, 'Cầu cho kỳ thi')).status).toBe(201);
  // 1. GV mở T29 và kiểm tra mọi phản hồi mạng
  const t = await gv(browser);
  const bodies: { url: string; body: string }[] = [];
  t.page.on('response', async (r) => {
    if (!r.url().includes('/api/')) return;
    bodies.push({ url: r.url().replace(/^https?:\/\/[^/]+/, ''), body: await r.text().catch(() => '') });
  });
  await t.page.goto(PRAYERS);
  await expect(t.page.getByText('Cầu cho kỳ thi').first()).toBeVisible();
  await t.page.goto('/gv/hoc-vien');
  await t.page.getByRole('searchbox', { name: 'Tìm học viên' }).or(t.page.getByRole('textbox', { name: 'Tìm học viên' })).fill(hv.name);
  await t.page.waitForTimeout(1500);
  await t.page.goto(`/gv/hoc-vien/${hv.id}`);
  await t.page.waitForTimeout(1500);
  const seen = bodies.map((b) => b.url);
  console.log(JSON.stringify(seen));
  expect(seen.some((u) => u.startsWith('/api/temple-prayers'))).toBe(true);
  expect(seen.some((u) => u.startsWith('/api/students'))).toBe(true);
  for (const b of bodies) {
    expect(b.body, b.url).not.toMatch(/offer|cúng|dường|donat|merit|"offered"/i);
    expect(b.body, b.url).not.toMatch(/\b(250|300)\b(?![\d:])/);
  }
});
