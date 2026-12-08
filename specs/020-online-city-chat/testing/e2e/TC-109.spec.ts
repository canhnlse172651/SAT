import { expect, test, type Page } from '@playwright/test';
import { HD, PHONE, chatInput, chatTab, chatTexts, city, closeOpened, dist, evidence, guideTo, openCity, player, startChat, state, village, waitWalk } from './helpers';

test.afterEach(closeOpened);

const gl = (page: Page, what: 'lose' | 'restore') =>
  page.evaluate((w) => {
    const ww = window as any;
    if (!ww.__qaLose) {
      for (const c of Array.from(document.querySelectorAll('canvas'))) {
        const ctx = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext | null;
        const ext = ctx?.getExtension('WEBGL_lose_context');
        if (ext) {
          ww.__qaLose = ext;
          break;
        }
      }
    }
    if (!ww.__qaLose) return false;
    if (w === 'lose') ww.__qaLose.loseContext();
    else ww.__qaLose.restoreContext();
    return true;
  }, what);

test('[020:AC-1.12] TC-109 a lost 3D context that comes back keeps A in the city: "Đang tải lại hình…", no error screen, no re-entry, others\' moves and the open private chat (tab, new message, typed text) kept, A walks again', async ({ browser }) => {
  test.setTimeout(360_000);
  for (const vp of [PHONE, HD]) {
    const { hvs: [a, b, c] } = await city(browser, ['Trần An', 'Lê Bích', 'Phạm Cường'], [{ viewport: vp }, { viewport: HD }, { viewport: HD }]);
    for (const hv of [a!, b!, c!]) await openCity(hv.page);
    await startChat(a!, b!);
    await expect(chatTab(a!.page)).toHaveAttribute('aria-selected', 'true');
    await chatInput(a!.page, 'Lê Bích').fill('chờ chút');
    const tag = `${vp.width}`;
    const conn: string[] = [];
    // 1. A loses its 3D context
    expect(await gl(a!.page, 'lose'), 'a 3D canvas to lose').toBe(true);
    const t0 = Date.now();
    // 2. meanwhile: B sends a private message, C walks ≥ 10 m; B and C still see A, "Đang online: 3"
    await chatInput(b!.page, 'Trần An').fill('Tin trong lúc mất hình');
    await chatInput(b!.page, 'Trần An').press('Enter');
    const cStart = (await state(c!.page)).own;
    await guideTo(c!.page, 'Chùa'); // ≥ 10 m away ("Cửa hàng" is only ~9 m from the plaza)
    let reloadingAt: number | null = null;
    while (Date.now() - t0 < 1500) {
      conn.push((await state(a!.page)).connection);
      if (reloadingAt === null && (await a!.page.getByText('Đang tải lại hình…').isVisible().catch(() => false))) reloadingAt = Date.now() - t0;
      for (const o of [b!, c!]) {
        const s = await state(o.page);
        expect((s.players ?? []).map((p: any) => p.id), `${tag} A still in players of ${o.name}`).toContain(a!.id);
        expect(s.online, `${tag} "Đang online" on ${o.name}`).toBe(3);
      }
      await expect(a!.page.locator('[data-scene3d="error"]')).toHaveCount(0);
      await a!.page.waitForTimeout(50);
    }
    console.log('TC-109', tag, '"Đang tải lại hình…" at', reloadingAt);
    expect(reloadingAt, `${tag} "Đang tải lại hình…" after ~1 s`).not.toBeNull();
    expect(reloadingAt!).toBeGreaterThanOrEqual(500);
    await evidence(a!.page, 'TC-109', `${tag}-1`);
    // 3. restore after ~1,5 s
    expect(await gl(a!.page, 'restore')).toBe(true);
    const t1 = Date.now();
    let redrawn: number | null = null;
    while (Date.now() - t1 < 5000) {
      conn.push((await state(a!.page)).connection);
      const hidden = !(await a!.page.getByText('Đang tải lại hình…').isVisible().catch(() => false));
      if (redrawn === null && hidden && (await village(a!.page)).scene === '3d') redrawn = Date.now() - t1;
      if (redrawn !== null && Date.now() - t1 > 2500) break;
      await a!.page.waitForTimeout(50);
    }
    console.log('TC-109', tag, 'redrawn after restore ms', redrawn, 'connection samples', JSON.stringify([...new Set(conn)]));
    // 4. checks on A
    await expect(a!.page.getByText('Không tải được hình 3D')).toHaveCount(0);
    await expect(a!.page.locator('[data-scene3d="error"]')).toHaveCount(0);
    expect(redrawn, `${tag} map redrawn`).not.toBeNull();
    expect(redrawn!, `${tag} redrawn within 2 s of the restore`).toBeLessThanOrEqual(2000);
    expect([...new Set(conn)], `${tag} connection all along`).toEqual(['online']);
    await expect(a!.page.getByRole('dialog', { name: /Quy tắc trò chuyện/ })).toHaveCount(0);
    await waitWalk(c!.page).catch(() => undefined);
    const cNow = (await state(c!.page)).own;
    expect(dist(cStart, cNow) / 1.656, `${tag} C walked ≥ 10 m`).toBeGreaterThanOrEqual(10);
    await expect.poll(async () => { const p = await player(a!.page, c!.id); return p ? dist(p, cNow) : 99; }, { timeout: 5000 }).toBeLessThanOrEqual(0.83);
    await expect(chatTab(a!.page)).toHaveAttribute('aria-selected', 'true');
    expect(await chatTexts(a!.page)).toContain('Tin trong lúc mất hình');
    await expect(chatInput(a!.page, 'Lê Bích')).toHaveValue('chờ chút');
    await evidence(a!.page, 'TC-109', `${tag}-2`);
    // A taps a map point: walks there
    const before = (await village(a!.page)).goal;
    const pt = vp.width > 430 ? { x: Math.round(vp.width * 0.72), y: Math.round(vp.height * 0.4) } : { x: Math.round(vp.width * 0.7), y: Math.round(vp.height * 0.2) };
    await a!.page.mouse.click(pt.x, pt.y);
    await expect.poll(async () => JSON.stringify((await village(a!.page)).goal), { timeout: 3000 }).not.toBe(JSON.stringify(before ?? null));
    await expect.poll(async () => (await village(a!.page)).player?.walking, { timeout: 3000 }).toBe(true);
    for (const hv of [a!, b!, c!]) await hv.ctx.close();
  }
});
