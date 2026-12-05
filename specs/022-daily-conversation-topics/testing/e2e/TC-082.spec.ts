/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openGuide, openMap3d, stagesViaApi, village } from './helpers';
import type { Page } from '@playwright/test';

test.afterEach(closeOpened);

const TOPIC_ITEMS = ['conv1', 'conv2', 'conv3', 'conv4', 'conv5', 'conv6', 'conv7', 'airport', 'station'];

async function overlaps(page: Page) {
  return page.locator('.village-label').evaluateAll((els, ids) => {
    const boxes = els
      .filter((e) => getComputedStyle(e).visibility !== 'hidden' && !e.hasAttribute('data-under-bar'))
      .map((e) => ({ id: e.getAttribute('data-item')!, r: e.getBoundingClientRect() }))
      .filter((b) => b.r.right > 0 && b.r.left < innerWidth && b.r.bottom > 0 && b.r.top < innerHeight && b.r.width > 0);
    const out: string[] = [];
    const small: string[] = [];
    for (const b of boxes) if ((ids as string[]).includes(b.id)) {
      // the touch area (::before) is at least 44 × 44
      const e = document.querySelector(`.village-label[data-item="${b.id}"]`)!;
      const bf = getComputedStyle(e, '::before');
      const h = Math.max(b.r.height, parseFloat(bf.height) || 0);
      const w = Math.max(b.r.width, parseFloat(bf.width) || 0);
      if (h < 44 - 0.5 || w < 44 - 0.5) small.push(`${b.id} ${Math.round(w)}×${Math.round(h)}`);
    }
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++) {
        const p = boxes[i]!, q = boxes[j]!;
        if (!(ids as string[]).includes(p.id) && !(ids as string[]).includes(q.id)) continue;
        if (p.r.left < q.r.right - 1 && q.r.left < p.r.right - 1 && p.r.top < q.r.bottom - 1 && q.r.top < p.r.bottom - 1) out.push(`${p.id}×${q.id}`);
      }
    return { out, small };
  }, TOPIC_ITEMS);
}

test('[022:NFR-9] TC-082 topic names never overlap at any zoom, 44 px targets; the "Giao tiếp" menu fits', async ({ browser }) => {
  test.setTimeout(600_000);
  const problems: string[] = [];
  for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 720 }, { width: 1920, height: 1080 }]) {
    const { page, ctx } = await newHv(browser, { viewport: vp });
    await stagesViaApi(page, 'khach-san', 5);
    const js: { url: string; size: number }[] = [];
    page.on('response', async (r) => {
      if (r.url().endsWith('.js')) js.push({ url: r.url().split('/').pop()!, size: (await r.body().catch(() => Buffer.alloc(0))).length });
    });
    await openMap3d(page);
    await expect(page.locator('.village-label[data-item="conv2"] .village-label__count')).toHaveText('Hôm nay 5/5');
    const out = page.getByRole('button', { name: 'Thu nhỏ' });
    const inn = page.getByRole('button', { name: 'Phóng to' });
    for (let k = 0; k < 30 && (await out.isEnabled()); k++) await out.click();
    for (let step = 0; step < 14; step++) {
      await page.waitForTimeout(500);
      const r = await overlaps(page);
      const z = (await village(page)).zoom;
      for (const o of r.out) problems.push(`${vp.width} zoom ${z}: ${o}`);
      for (const s of r.small) problems.push(`${vp.width} zoom ${z}: small ${s}`);
      if (!(await inn.isEnabled())) break;
      await inn.click();
    }
    // the outskirts in view
    await page.locator('.village-label[data-item="airport"]').focus();
    await page.waitForTimeout(800);
    const r = await overlaps(page);
    for (const o of r.out) problems.push(`${vp.width} outskirts: ${o}`);
    await evidence(page, 'TC-082', vp.width);
    if (vp.width === 1280) console.log('[TC-082] js', JSON.stringify(js));
    await ctx.close();
  }
  for (const vp of [{ width: 360, height: 640 }, { width: 430, height: 932 }]) {
    const { page, ctx } = await newHv(browser, { viewport: vp });
    await openMap3d(page);
    await openGuide(page);
    const menu = page.getByRole('menu', { name: 'Chỉ đường' });
    const rows = menu.getByRole('menuitem');
    expect(await rows.count()).toBe(8);
    for (const h of await rows.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) expect.soft(h, `${vp.width}×${vp.height} menu row`).toBeGreaterThanOrEqual(44);
    let sc = await menu.evaluate((e) => ({ s: e.scrollHeight, c: e.clientHeight, h: e.getBoundingClientRect().height }));
    expect(sc.s).toBeLessThanOrEqual(sc.c);
    expect(sc.h).toBeLessThanOrEqual(vp.height * 0.7);
    await menu.getByRole('menuitem', { name: 'Giao tiếp' }).click();
    const sub = page.getByRole('menu', { name: 'Giao tiếp' });
    await expect(sub).toBeVisible();
    const subRows = sub.getByRole('menuitem');
    const names = await subRows.allInnerTexts();
    expect(names.filter((n) => !n.includes('Quay lại')).length).toBe(9);
    for (const h of await subRows.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) expect.soft(h, `${vp.width}×${vp.height} group row`).toBeGreaterThanOrEqual(44);
    sc = await sub.evaluate((e) => ({ s: e.scrollHeight, c: e.clientHeight, h: e.getBoundingClientRect().height }));
    console.log('[TC-082] sub', vp.height, JSON.stringify(sc));
    expect.soft(sc.s, 'no scroll').toBeLessThanOrEqual(sc.c);
    expect.soft(sc.h, '≤ 70 % of the window').toBeLessThanOrEqual(vp.height * 0.7);
    await evidence(page, 'TC-082', `menu-${vp.width}`);
    await ctx.close();
  }
  console.log('[TC-082]', problems.join('\n'));
  expect(problems).toEqual([]);
});
