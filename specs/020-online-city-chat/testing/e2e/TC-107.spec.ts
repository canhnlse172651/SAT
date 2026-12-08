import { expect, test, type Page } from '@playwright/test';
import { HD, PHONE, call, city, closeOpened, evidence, openCity, rawClose, senders, state } from './helpers';

test.afterEach(closeOpened);

/** Boxes of every floating name (+ its floating "Trò chuyện") and whether the element at their centre is the element itself. */
const tags = (page: Page) =>
  page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>('.city-tag__name')).filter((e) => e.getBoundingClientRect().width > 0).map((el, i) => {
      const r = el.getBoundingClientRect();
      const hit = (e: HTMLElement) => {
        const b = e.getBoundingClientRect();
        const at = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
        return !!at && (at === e || e.contains(at));
      };
      const chat = el.parentElement?.querySelector<HTMLElement>('.city-tag__chat') ?? null;
      return { i, text: (el.textContent ?? '').trim(), x: r.x, y: r.y, w: r.width, h: r.height, hit: hit(el), chatHit: chat && chat.getBoundingClientRect().width > 0 ? hit(chat) : null, chat: chat ? (() => { const b = chat.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; })() : null };
    }),
  );
const overlap = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

test('[020:AC-1.11] TC-107 floating names of HVs standing together never overlap: stacked upwards, each name and floating "Trò chuyện" is the element at its own centre, tapping a name opens that HV\'s card (9 and 4 HVs at the start point, 390×844 and 1280×720)', async ({ browser }) => {
  test.setTimeout(420_000);
  for (const vp of [PHONE, HD]) {
    const { g, hvs: [a] } = await city(browser, ['Trần An'], { viewport: vp });
    await openCity(a!.page);
    // The dev bots (POST /api/dev/city/bots, no wander) are dropped at random points all over the map, not at the start point,
    // so the precondition "9 HV đứng ở điểm xuất phát" is made with 9 real HVs of the workspace that enter the city (raw
    // stream, AC-1.3: they appear at the start point in the plaza) and stand still.
    const others = await senders(browser, g.page, 9, 'Người chơi');
    for (const n of [9, 4]) {
      if (n === 4)
        for (const o of others.splice(4)) {
          await rawClose(o.hv.page);
          await call(o.hv.page, 'POST', '/api/city/leave', { cid: o.cid });
        }
      await expect.poll(async () => ((await state(a!.page)).players ?? []).length, { timeout: 10_000 }).toBe(n);
      await expect.poll(async () => ((await state(a!.page)).players ?? []).every((p: any) => !p.walking), { timeout: 15_000 }).toBe(true);
      await a!.page.waitForTimeout(1500);
      const tag = `${vp.width}-${n}`;
      const t = await tags(a!.page);
      console.log('TC-107', tag, JSON.stringify(t.map((x) => [x.text.slice(0, 12), Math.round(x.x), Math.round(x.y), x.hit, x.chatHit])));
      expect(t.length, `${tag} floating names`).toBe(n);
      const problems: string[] = [];
      for (let i = 0; i < t.length; i++)
        for (let j = i + 1; j < t.length; j++) {
          const boxes = [t[i]!, t[j]!, ...(t[i]!.chat ? [] : []), ...(t[j]!.chat ? [] : [])];
          const o = overlap(boxes[0]!, boxes[1]!);
          if (o > 0) problems.push(`names ${i}/${j} overlap ${o.toFixed(0)} px²`);
          if (t[i]!.chat && t[j]!.chat && overlap(t[i]!.chat!, t[j]!.chat!) > 0) problems.push(`"Trò chuyện" ${i}/${j} overlap`);
          if (t[i]!.chat && overlap(t[i]!.chat!, t[j]!) > 0) problems.push(`"Trò chuyện" ${i} over name ${j}`);
          if (t[j]!.chat && overlap(t[j]!.chat!, t[i]!) > 0) problems.push(`"Trò chuyện" ${j} over name ${i}`);
        }
      for (const x of t) {
        if (!x.hit) problems.push(`name ${x.i} "${x.text}" not the element at its centre`);
        if (x.chatHit === false) problems.push(`"Trò chuyện" of ${x.i} not the element at its centre`);
      }
      // the one nearer the bottom of the screen keeps the lowest name, the others stacked above
      const ps = ((await state(a!.page)).players ?? []) as { name: string; sy: number | null }[];
      const syOf = (text: string) => ps.find((p) => p.name.startsWith(text.replace(/…$/, '')))?.sy ?? null;
      for (const x of t)
        for (const z of t) {
          const [sx, sz] = [syOf(x.text), syOf(z.text)];
          if (sx !== null && sz !== null && sx > sz + 3 && x.y < z.y - 0.5) problems.push(`"${x.text}" stands lower on screen but its name is above "${z.text}"`);
        }
      await evidence(a!.page, 'TC-107', tag);
      expect(problems, tag).toEqual([]);
      // tap each name: that HV's card opens
      for (const x of t) {
        await a!.page.locator('.city-tag__name').filter({ hasText: x.text }).first().click();
        const d = a!.page.getByRole('dialog').filter({ has: a!.page.getByRole('heading', { name: x.text.replace(/…$/, ''), exact: false }) });
        await expect(d, `${tag} card of "${x.text}"`).toBeVisible({ timeout: 3000 });
        await a!.page.keyboard.press('Escape');
        await expect(d).toHaveCount(0);
      }
    }
    for (const o of others) await o.hv.ctx.close();
    await a!.ctx.close();
  }
});
