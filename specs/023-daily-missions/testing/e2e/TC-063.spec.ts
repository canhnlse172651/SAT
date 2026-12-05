import { expect, test } from '@playwright/test';
import { closeOpened, enterHall, evidence, newHv, notice, offerOnS32, openTemple, preset, sitOn, wallet } from './helpers';

test.afterEach(closeOpened);

const HD = { width: 1280, height: 720 };

test('[023:AC-12.5] TC-063 A and B in the hall: A\'s offering completes A\'s mission — B sees no notice / badge; A sees it once, not after a reload', async ({ browser }) => {
  test.setTimeout(240_000);
  const b = await newHv(browser, { viewport: HD });
  await openTemple(b.page);
  await enterHall(b.page);
  await sitOn(b.page, 14);
  const a = await newHv(browser, { viewport: HD });
  await wallet(a.page, 100, 0);
  await preset(a.page, ['topic@nha-hang', 'temple', 'run-1'], [0, 1, 0]);
  // 1. A gives 10 xu
  await offerOnS32(a.page, 10, 9);
  await expect(notice(a.page)).toBeVisible({ timeout: 3000 });
  await evidence(a.page, 'TC-063', 'A');
  // 2. B's screen
  for (let k = 0; k < 10; k++) {
    await expect(notice(b.page)).toHaveCount(0);
    await b.page.waitForTimeout(300);
  }
  await evidence(b.page, 'TC-063', 'B');
  // 3. A reloads S32
  await a.page.reload();
  await expect(a.page.locator('[data-screen="S32"]')).toBeVisible({ timeout: 30_000 });
  for (let k = 0; k < 15; k++) {
    await expect(notice(a.page)).toHaveCount(0);
    await a.page.waitForTimeout(300);
  }
  await evidence(a.page, 'TC-063', 'A-reload');
});
