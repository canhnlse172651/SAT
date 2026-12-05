/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, centreOn, closeOpened, evidence, openMap3d, seedHv, tapGround, village, waitStill, zoomTo } from './helpers';

test.afterEach(closeOpened);

const TOPIC_OF: Record<string, string> = {
  conv1: '/giai-tri/nha-hang',
  conv2: '/giai-tri/giao-tiep/khach-san',
  conv3: '/giai-tri/giao-tiep/sieu-thi-cho',
  conv4: '/giai-tri/giao-tiep/tra-sua-ca-phe',
  conv5: '/giai-tri/giao-tiep/di-lai',
  conv6: '/giai-tri/giao-tiep/benh-vien',
  conv7: '/giai-tri/giao-tiep/ngan-hang-buu-dien',
};

test('[022:AC-22.2] TC-150 each topic building behind its forecourt; door on the forecourt, reached from the street without crossing anything; labels; opens S31', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(page);
  // labels: the 7 names never overlap
  const boxes = await page.locator('.village-label').evaluateAll((els) =>
    els.filter((e) => /^conv/.test(e.getAttribute('data-item') ?? '')).map((e) => ({ id: e.getAttribute('data-item'), r: e.getBoundingClientRect().toJSON() })),
  );
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i]!.r;
      const b = boxes[j]!.r;
      const overlap = a.width > 0 && b.width > 0 && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      expect(overlap, `${boxes[i]!.id} / ${boxes[j]!.id} overlap`).toBe(false);
    }
  for (const id of Object.keys(TOPIC_OF)) {
    await expect(page.locator(`.village-label[data-item="${id}"] .village-label__count`)).toHaveText(/^Hôm nay \d\/[35]$/);
    const v0 = await village(page);
    const d = v0.doors[id];
    // the front faces south (+z), the restaurant east (+x): a street point ~9 m in front of the door
    const fx = id === 'conv1' ? d[0] + 9 : d[0];
    const fz = id === 'conv1' ? d[1] : d[1] + 9;
    await zoomTo(page, 0.5);
    await page.locator(`.village-label[data-item="${id}"]`).focus();
    await page.waitForTimeout(800);
    await page.locator(`.village-label[data-item="${id}"]`).blur();
    await tapGround(page, fx, fz);
    await page.waitForTimeout(300);
    await waitStill(page, 40_000);
    await evidence(page, 'TC-150', `${id}-street`);
    // the name: walks to the door — every sampled position on walkable ground
    const name = page.locator(`.village-label[data-item="${id}"]`);
    await name.focus();
    await page.waitForTimeout(600);
    await name.click();
    let off = 0;
    let n = 0;
    for (let i = 0; i < 300 && page.url().endsWith(MAP); i++) {
      const v = await village(page).catch(() => null);
      if (v?.player) {
        n++;
        if (!v.player.onWalk) off++;
      }
      await page.waitForTimeout(80);
    }
    console.log('[TC-150]', id, 'samples', n, 'off the walkable ground', off);
    expect(off, `${id}: never crosses an obstacle`).toBe(0);
    await expect(page).toHaveURL(new RegExp(`${TOPIC_OF[id]}$`), { timeout: 30_000 });
    await expect(page.locator('[data-screen="S31"]')).toBeVisible();
    await page.getByRole('button', { name: 'Quay lại' }).click();
    await expect(page).toHaveURL(new RegExp(`${MAP}$`));
    await expect.poll(async () => (await village(page).catch(() => ({}))).player?.x, { timeout: 60_000 }).not.toBeUndefined();
    const v1 = await village(page);
    expect(v1.player.onWalk, `${id}: the door point is walkable`).toBe(true);
  }
});
