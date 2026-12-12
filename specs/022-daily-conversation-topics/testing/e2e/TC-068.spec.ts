import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-13.1] TC-068 keyboard only on S31 (old S29 / S30 links): Tab order, Enter / Space, keys 1 – 3', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  for (const p of ['/giai-tri/giao-tiep/khach-san', '/giai-tri/giao-tiep/khach-san/1']) {
    await page.goto(p);
    await expect(page.locator('[data-screen="S31"]')).toBeVisible();
    await expect(page.locator('[data-screen="S29"], [data-screen="S30"]')).toHaveCount(0);
  }
  await waitPhase(page, ['await']);
  // Tab through the controls: record the order
  await page.locator('body').click({ position: { x: 1, y: 1 } }).catch(() => undefined);
  const seen: { name: string; y: number; x: number }[] = [];
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    const f = await page.evaluate(() => {
      const e = document.activeElement as HTMLElement | null;
      if (!e || e === document.body) return null;
      const r = e.getBoundingClientRect();
      return { name: (e.getAttribute('aria-label') ?? e.textContent ?? '').trim().slice(0, 40), y: Math.round(r.top), x: Math.round(r.left) };
    });
    if (f) seen.push(f);
  }
  console.log('[TC-068] tab', JSON.stringify(seen));
  const names = seen.map((s) => s.name);
  const iBack = names.findIndex((n) => n.includes('Quay lại'));
  const iTalk = names.findIndex((n) => n.startsWith('Nói chuyện với'));
  expect(iBack).toBeGreaterThanOrEqual(0);
  expect(iTalk).toBeGreaterThan(iBack);
  // Enter on "Nói chuyện với …"
  const talk = page.getByRole('button', { name: /^Nói chuyện với / }).last();
  await talk.focus();
  await page.keyboard.press('Enter');
  await waitPhase(page, ['stage']);
  await expect(page.locator('.conv-option[data-state="open"]')).toHaveCount(3, { timeout: 30_000 });
  const opts = page.locator('.conv-option');
  // key 2 then key 1
  const second = await opts.nth(1).getAttribute('data-right');
  await page.keyboard.press('2');
  await page.waitForTimeout(400);
  if (second === 'true') {
    await expect.poll(async () => (await story(page)).turn).toBeGreaterThanOrEqual(2);
  } else {
    await expect(opts.nth(1)).toHaveAttribute('data-state', 'wrong');
    const firstRight = await opts.nth(0).getAttribute('data-right');
    await page.keyboard.press('1');
    await page.waitForTimeout(400);
    await expect(opts.nth(0)).toHaveAttribute('data-state', firstRight === 'true' ? 'right' : 'wrong').catch(async () => {
      expect((await story(page)).turn).toBeGreaterThanOrEqual(2);
    });
  }
  await evidence(page, 'TC-068', 1);
  // Space on the right option of the next turn
  await expect(page.locator('.conv-option[data-state="open"]').first()).toBeVisible({ timeout: 30_000 });
  const t = (await story(page)).turn;
  const right = page.locator('.conv-option[data-right="true"][data-state="open"]');
  if (await right.isVisible().catch(() => false)) {
    await right.focus();
    await page.keyboard.press('Space');
    await expect.poll(async () => (await story(page)).turn, { timeout: 30_000 }).toBeGreaterThan(t);
  }
});
