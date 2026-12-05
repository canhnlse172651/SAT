import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, openMap3d, stagesViaApi } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-2.2] TC-008 map labels "Hôm nay {k}/{n}" per topic, outskirts independent, names never overlap', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await stagesViaApi(page, 'khach-san', 1);
  await stagesViaApi(page, 'san-bay', 2);
  await stagesViaApi(page, 'ga-tau-san-bay', 1);
  await openMap3d(page);
  const want: Record<string, string> = {
    conv1: 'Hôm nay 0/5',
    conv2: 'Hôm nay 1/5',
    conv3: 'Hôm nay 0/3',
    conv4: 'Hôm nay 0/3',
    conv5: 'Hôm nay 0/3',
    conv6: 'Hôm nay 0/3',
    conv7: 'Hôm nay 0/3',
    airport: 'Hôm nay 2/4',
    station: 'Hôm nay 1/3',
  };
  for (const [id, label] of Object.entries(want))
    await expect(page.locator(`.village-label[data-item="${id}"] .village-label__count`), id).toHaveText(label);
  // no per-situation "{x}/3" label left
  const counts = await page.locator('.village-label__count').allInnerTexts();
  for (const c of counts) expect(c).toMatch(/^Hôm nay \d\/\d$/);
  // no two names overlap (visible ones, measured on screen)
  await page.waitForTimeout(600);
  const boxes = await page.locator('.village-label').evaluateAll((els) =>
    els
      .filter((e) => getComputedStyle(e).visibility !== 'hidden' && !e.hasAttribute('data-under-bar'))
      .map((e) => {
        const n = e.querySelector('.village-label__name') ?? e;
        const r = (n.parentElement ?? e).getBoundingClientRect();
        const t = e.getBoundingClientRect();
        return { id: e.getAttribute('data-item'), x0: t.left, x1: t.right, y0: t.top, y1: Math.min(t.bottom, r.bottom) };
      })
      .filter((b) => b.x1 > 0 && b.x0 < innerWidth && b.y1 > 0 && b.y0 < innerHeight),
  );
  const overlaps: string[] = [];
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) {
      const p = boxes[i]!, q = boxes[j]!;
      if (p.x0 < q.x1 - 1 && q.x0 < p.x1 - 1 && p.y0 < q.y1 - 1 && q.y0 < p.y1 - 1) overlaps.push(`${p.id}×${q.id}`);
    }
  expect(overlaps).toEqual([]);
  await evidence(page, 'TC-008', 1);
});
