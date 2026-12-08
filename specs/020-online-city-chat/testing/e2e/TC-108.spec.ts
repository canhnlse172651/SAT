import { expect, test } from '@playwright/test';
import { HD, PHONE, city, closeOpened, evidence, inviteBox, openCity, player, village, within } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-6.9] TC-108 the invitation box never blocks the map: B taps / drags / zooms the map around it (not darkened) and can leave with "Quay lại" without answering — A sees "Lời mời đã bị hủy." within 2 s', async ({ browser }) => {
  test.setTimeout(300_000);
  for (const vp of [PHONE, HD]) {
    const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích'], { viewport: vp });
    await openCity(a!.page);
    await openCity(b!.page);
    const p = b!.page;
    // 1. A invites B
    await expect.poll(async () => (await player(a!.page, b!.id))?.near, { timeout: 10_000 }).toBe(true);
    await a!.page.getByRole('button', { name: 'Trò chuyện với Lê Bích' }).click();
    await expect(inviteBox(p)).toBeVisible();
    await expect(inviteBox(p)).toContainText('Trần An muốn trò chuyện với bạn.');
    const box = (await inviteBox(p).boundingBox())!;
    // 2. B taps a map point outside the box
    const before = await village(p);
    const pt = { x: Math.round(vp.width * 0.72), y: Math.round(Math.min(box.y - 60, vp.height * 0.3)) };
    if (pt.y > box.y - 10) pt.y = Math.round(box.y + box.height + 60);
    await p.mouse.click(pt.x, pt.y);
    await expect.poll(async () => JSON.stringify((await village(p)).goal), { timeout: 3000 }).not.toBe(JSON.stringify(before.goal ?? null));
    await expect.poll(async () => (await village(p)).player?.walking, { timeout: 3000 }).toBe(true);
    await expect(inviteBox(p)).toBeVisible();
    // the map around the box is not darkened: no scrim colour / blur outside the panel
    const shade = await inviteBox(p).evaluate((panel) => {
      let root: HTMLElement | null = panel as HTMLElement;
      while (root?.parentElement && root.parentElement !== document.body) root = root.parentElement;
      const out: string[] = [];
      for (const el of [root!, ...Array.from(root!.querySelectorAll<HTMLElement>('*'))]) {
        if (panel === el || panel.contains(el)) continue; // the box itself is dark by design (AC-12.1)
        const r = el.getBoundingClientRect();
        const c = getComputedStyle(el);
        const a = (c.backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
        const alpha = a.length === 4 ? a[3]! : a.length ? 1 : 0;
        if (r.width >= innerWidth * 0.9 && r.height >= innerHeight * 0.9 && (alpha > 0.02 || (c.backdropFilter && c.backdropFilter !== 'none'))) out.push(`${el.className}: ${c.backgroundColor} ${c.backdropFilter}`);
      }
      return out;
    });
    expect(shade, 'full-window shade behind the invitation box').toEqual([]);
    await evidence(p, 'TC-108', `${vp.width}-1`);
    // 3. drag the map 80 px, then "Phóng to"
    const t0 = (await village(p)).target;
    const z0 = (await village(p)).zoom;
    const from = { x: Math.round(vp.width * 0.3), y: Math.round(Math.max(box.y + box.height + 40, vp.height * 0.62)) };
    await p.mouse.move(from.x, from.y);
    await p.mouse.down();
    for (let k = 1; k <= 8; k++) await p.mouse.move(from.x + k * 10, from.y, { steps: 1 });
    await p.mouse.up();
    await expect.poll(async () => JSON.stringify((await village(p)).target), { timeout: 3000 }).not.toBe(JSON.stringify(t0));
    await p.getByRole('button', { name: 'Phóng to' }).click();
    await expect.poll(async () => (await village(p)).zoom, { timeout: 3000 }).toBeGreaterThan(z0);
    await expect(inviteBox(p)).toBeVisible();
    // 4. "Quay lại" while the box is showing
    await p.getByRole('button', { name: 'Quay lại', exact: true }).click();
    const t = await within(async () => a!.page.getByText('Lời mời đã bị hủy.').isVisible(), 5000, 25);
    console.log('TC-108', vp.width, 'cancelled line ms', t);
    expect(t).toBeLessThanOrEqual(2000);
    await expect(p).not.toHaveURL(/giai-tri/, { timeout: 5000 });
    await evidence(a!.page, 'TC-108', `${vp.width}-2`);
    await a!.ctx.close();
    await b!.ctx.close();
  }
});
