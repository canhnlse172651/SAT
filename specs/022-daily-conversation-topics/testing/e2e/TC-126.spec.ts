/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, playStage, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-21.3] TC-126 screen reader: live announcements of walks, lines, answers, stage end; the scene name updates; lang; option "Nghe" names', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, voice: true });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  // record every announcement of the polite live regions and every scene name
  await page.evaluate(() => {
    const w = window as any;
    w.__live = [];
    w.__names = [];
    const seen = new WeakSet<Node>();
    const scan = () => {
      for (const r of Array.from(document.querySelectorAll('[aria-live="polite"],[aria-live="assertive"]'))) {
        for (const c of Array.from(r.childNodes)) {
          if (seen.has(c)) continue;
          seen.add(c);
          const t = (c.textContent ?? '').trim();
          if (t) w.__live.push(t);
        }
      }
      const n = document.querySelector('.story-stage')?.getAttribute('aria-label') ?? '';
      if (n && w.__names[w.__names.length - 1] !== n) w.__names.push(n);
    };
    new MutationObserver(scan).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-label'] });
    scan();
  });
  await page.getByRole('button', { name: 'Nói chuyện với Phục vụ' }).click();
  // a wrong pick on the first turn, then right
  await waitPhase(page, ['stage'], 30_000);
  await expect(page.locator('.conv-option[data-state="open"]')).toHaveCount(3, { timeout: 30_000 });
  for (let k = 1; k <= 3; k++) await expect(page.getByRole('button', { name: `Nghe phương án ${k}` })).toBeVisible();
  await page.locator('.conv-option:not([data-right="true"])[data-state="open"]').first().click();
  await page.waitForTimeout(500);
  await playStage(page);
  await expect(page.getByText(/^Đã xong chặng 1\/5/).first()).toBeVisible({ timeout: 20_000 });
  await waitPhase(page, ['await'], 90_000);
  const nameAwait2 = await page.locator('.story-stage').getAttribute('aria-label');
  // step away from the table (a floor tap between the door and the table), so talking to the waiter is a walk
  const { anchors } = await import('./helpers');
  const a = await anchors(page);
  const box = (await page.locator('.story-stage').boundingBox())!;
  const door = a['meet:door'];
  const table = a['meet:table'];
  const p = { x: door.x + (table.x - door.x) * 0.4, y: door.y + (table.y - door.y) * 0.4 };
  await page.mouse.click(box.x + p.x, box.y + p.y);
  await page.waitForTimeout(3500);
  const moved = (await anchors(page)).you;
  console.log('[TC-126] stepped away to', JSON.stringify(moved), 'table', JSON.stringify(table));
  await page.getByRole('button', { name: 'Nói chuyện với Phục vụ' }).click();
  await playStage(page);
  await page.waitForTimeout(1500);
  const live: string[] = await page.evaluate(() => (window as any).__live);
  const names: string[] = await page.evaluate(() => (window as any).__names);
  console.log('[TC-126] live', JSON.stringify(live));
  console.log('[TC-126] names', JSON.stringify(names));
  const has = (re: RegExp) => live.some((t) => re.test(t));
  expect(has(/^Đang đi tới Phục vụ…$/), '"Đang đi tới Phục vụ…"').toBe(true);
  expect(has(/^Đã tới Bàn của bạn\.$/), '"Đã tới Bàn của bạn."').toBe(true);
  expect(has(/^Đúng/), '"Đúng"').toBe(true);
  expect(has(/^Chưa đúng/), '"Chưa đúng" + hint').toBe(true);
  expect(live.find((t) => /^Chưa đúng/.test(t))!.length, 'hint read with "Chưa đúng"').toBeGreaterThan('Chưa đúng.'.length + 3);
  expect(has(/^Đã xong chặng 1\/5: Vào quán và gọi món$/), '"Đã xong chặng 1/5: Vào quán và gọi món"').toBe(true);
  expect(has(/^Phục vụ/), 'lines announced with the role').toBe(true);
  // no line read twice in a row (old lines not re-read)
  for (let i = 1; i < live.length; i++) expect(live[i] === live[i - 1] && /[一-鿿]/.test(live[i]!), `repeat ${live[i]}`).toBe(false);
  // the scene's name
  expect(nameAwait2).toBe('Nhà hàng. Bạn đang ở Bàn của bạn. Tiếp theo: Phục vụ ở Bàn của bạn.');
  expect(names.length, 'scene name updates').toBeGreaterThan(1);
  for (const n of names) expect(n).toMatch(/^Nhà hàng\. (Bạn đang ở .+\. Tiếp theo: .+ ở .+\.|.+)$/);
  // lang of the Chinese text
  const langs = await page.evaluate(() =>
    Array.from(document.querySelectorAll('.story-line__han, .conv-option__han, .story-history [lang]')).map((e) => e.closest('[lang]')?.getAttribute('lang') ?? ''),
  );
  console.log('[TC-126] langs', JSON.stringify([...new Set(langs)]));
  for (const l of langs) expect(l).toMatch(/^zh/);
  expect((await story(page)).stage).toBeGreaterThanOrEqual(2);
  await evidence(page, 'TC-126', 1);
});
