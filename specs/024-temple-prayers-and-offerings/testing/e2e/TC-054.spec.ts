import { expect, test } from '@playwright/test';
import { HD, api, call, closeOpened, evidence, msToNextVnDay, newHv, openTemple, prayApi } from './helpers';

let page: import('@playwright/test').Page | null = null;
test.afterEach(async () => {
  if (page) await call(page, 'DELETE', '/api/dev/clock');
  await closeOpened();
});

const vnStamp = (iso: string) => {
  const d = new Date(Date.parse(iso) + 7 * 3600_000).toISOString();
  return `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)} ${d.slice(11, 16)}`;
};

test('[024:AC-8.4] TC-054 "Lời cầu nguyện của tôi": 20 newest first with "dd/MM/yyyy HH:mm", "Xem thêm" adds the 5 older ones, no edit / delete', async ({ browser }) => {
  test.setTimeout(150_000);
  const hv = await newHv(browser, { viewport: HD });
  page = hv.page;
  // HV có 25 lời (10 / ngày: 10 hôm nay, 10 ngày mai, 5 ngày kia — the server clock moved on between)
  let n = 0;
  for (const count of [10, 10, 5]) {
    if (n) await api(page, 'POST', '/api/dev/clock', { advanceMs: await msToNextVnDay(page, 5 + n) });
    for (let i = 0; i < count; i++) {
      n++;
      expect((await prayApi(page, `Lời ${n}`)).status).toBe(201);
    }
  }
  const all: { at: string; text: string }[] = [];
  let before: string | null = null;
  do {
    const r: any = await api(page, 'GET', `/api/temple/prayers${before ? `?before=${encodeURIComponent(before)}` : ''}`);
    all.push(...r.items);
    before = r.nextCursor;
  } while (before);
  expect(all).toHaveLength(25);
  await openTemple(page);
  // 1. "Lời cầu nguyện của tôi"
  await page.getByRole('button', { name: 'Lời cầu nguyện của tôi' }).click();
  const box = page.getByRole('dialog', { name: 'Lời cầu nguyện của tôi' });
  await expect(box).toBeVisible();
  const items = box.locator('.temple-mine__item');
  await expect(items).toHaveCount(20);
  const read = async () =>
    items.evaluateAll((els) =>
      els.map((e) => ({ time: e.querySelector('time')?.textContent ?? '', text: e.querySelector('.temple-mine__text')?.textContent ?? '' })),
    );
  const first = await read();
  expect(first.map((r) => r.text)).toEqual(Array.from({ length: 20 }, (_, i) => `Lời ${25 - i}`));
  for (const [i, r] of first.entries()) {
    expect(r.time).toMatch(/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/);
    expect(r.time).toBe(vnStamp(all[i]!.at));
  }
  const more = box.getByRole('button', { name: 'Xem thêm' });
  await expect(more).toBeVisible();
  await evidence(page, 'TC-054', 1);
  // 2. "Xem thêm"
  await more.click();
  await expect(items).toHaveCount(25);
  const full = await read();
  expect(full.map((r) => r.text)).toEqual(Array.from({ length: 25 }, (_, i) => `Lời ${25 - i}`));
  await expect(more).toHaveCount(0);
  // "Đóng", no edit / delete button
  const names = (await box.getByRole('button').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') ?? e.textContent ?? ''))).map((s) => s.trim());
  console.log('buttons in the box', JSON.stringify(names));
  expect(names).toContain('Đóng');
  for (const s of names) expect(s).not.toMatch(/sửa|xóa|xoá|chỉnh|edit|delete/i);
  await box.locator('.temple-mine__list').evaluate((e) => e.lastElementChild?.scrollIntoView());
  await evidence(page, 'TC-054', 2);
});
