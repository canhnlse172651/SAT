import { expect, test } from '@playwright/test';
import { channelIcon, channelTab, chatIcon, chatTab, city, closeOpened, evidence, foldButton, openCity, optionsButton, panel, startChat } from './helpers';

test.afterEach(closeOpened);

const SIZES = [
  { width: 360, height: 640 }, { width: 390, height: 844 }, { width: 430, height: 932 },
  { width: 431, height: 800 }, { width: 1024, height: 768 }, { width: 1280, height: 720 }, { width: 1920, height: 1080 },
];
const LONG = 'Nguyễn Hoàng Thị Phương Thảo Minh Châu Anh'.slice(0, 40);

test('[020:NFR-9] TC-083 sizes and places: round buttons, panel box per width, open / switch ≤ 100 ms, one panel, tab bar on one row at 360 px, input visible with the keyboard, names, touch targets, no horizontal scroll', async ({ browser }) => {
  test.setTimeout(900_000);
  const problems: string[] = [];
  const soft = (ok: boolean, what: string) => {
    if (!ok) problems.push(what);
  };
  for (const vp of SIZES) {
    const { hvs: [a, b] } = await city(browser, ['Trần An', vp.width === 360 ? LONG : 'Lê Bích'], [{ viewport: vp }, { viewport: { width: 1280, height: 720 } }]);
    await openCity(a!.page);
    await openCity(b!.page);
    await startChat(a!, b!);
    await foldButton(a!.page).click();
    const p = a!.page;
    const tag = `${vp.width}x${vp.height}`;
    // 1. round buttons
    const c1 = (await channelIcon(p).boundingBox())!;
    const c2 = (await chatIcon(p).boundingBox())!;
    soft(Math.round(c1.width) === 48 && Math.round(c1.height) === 48, `${tag} round 48 px (${c1.width}×${c1.height})`);
    soft(Math.abs(c1.x - 16) <= 1 && Math.abs(vp.height - (c1.y + c1.height) - 16) <= 1, `${tag} round 16 px from left/bottom (${c1.x}, ${vp.height - c1.y - c1.height})`);
    soft(c2.x > c1.x + c1.width - 1 && Math.abs(c2.y - c1.y) < 2, `${tag} private round right of it`);
    // 2. panel box, open / switch time, counts
    const times: number[] = [];
    const switches: number[] = [];
    for (let i = 0; i < 20; i++) {
      times.push(await p.evaluate(async () => {
        const btn = document.querySelector<HTMLButtonElement>('button[data-chat-icon="channel"]')!;
        const t0 = performance.now();
        btn.click();
        for (;;) {
          const s = document.querySelector<HTMLElement>('section.city-panel');
          if (s && !s.hidden && s.getBoundingClientRect().height > 0) return performance.now() - t0;
          await new Promise((r) => requestAnimationFrame(r));
        }
      }));
      switches.push(await p.evaluate(async () => {
        const btn = document.querySelector<HTMLButtonElement>('button[role="tab"][data-tab="chat"]')!;
        const t0 = performance.now();
        btn.click();
        for (;;) {
          const s = document.getElementById('city-tabpanel-chat');
          if (s && !s.hidden) return performance.now() - t0;
          await new Promise((r) => requestAnimationFrame(r));
        }
      }));
      await channelTab(p).click();
      await foldButton(p).click();
    }
    const p95 = (v: number[]) => [...v].sort((x, y) => x - y)[Math.ceil(v.length * 0.95) - 1]!;
    soft(p95(times) <= 100, `${tag} open p95 ${p95(times).toFixed(0)} ms`);
    soft(p95(switches) <= 100, `${tag} switch p95 ${p95(switches).toFixed(0)} ms`);
    await channelIcon(p).click();
    const box = (await panel(p).boundingBox())!;
    const bar = await p.locator('.village-bar, header').first().boundingBox();
    if (vp.width > 430) {
      soft(!!bar && box.y - (bar.y + bar.height) <= 16 && box.y >= bar.y + bar.height - 1, `${tag} top ≤ 16 px under the bar (${box.y} vs ${bar && bar.y + bar.height})`);
      soft(Math.abs(vp.height - (box.y + box.height) - 16) <= 1, `${tag} 16 px from the bottom (${vp.height - box.y - box.height})`);
      soft(box.height <= 720 && box.width <= 400, `${tag} ≤ 720 × 400 (${box.width}×${box.height})`);
      const col = await p.locator('.village-controls, .village-zoom').first().boundingBox().catch(() => null);
      soft(!col || box.x + box.width <= col.x || box.x >= col.x + col.width || box.y + box.height <= col.y || box.y >= col.y + col.height, `${tag} overlaps 019's button column`);
    } else {
      soft(Math.abs(box.height / vp.height - 0.7) <= 0.02, `${tag} 70 % high (${(box.height / vp.height * 100).toFixed(1)} %)`);
      soft(Math.abs(box.width - vp.width) <= 1 && Math.abs(vp.height - (box.y + box.height)) <= 1, `${tag} full width at the bottom`);
    }
    soft((await p.locator('section.city-panel').count()) === 1, `${tag} one panel`);
    soft((await p.locator('[data-chat-icon]').count()) === 0, `${tag} no round buttons while open`);
    // 3. 360 px: tab bar, options and fold on one row; "Kênh chung" whole, the private tab cut
    if (vp.width === 360) {
      const ys = await Promise.all([p.locator('[role="tablist"]'), optionsButton(p), foldButton(p)].map(async (l) => (await l.boundingBox())!));
      soft(Math.max(...ys.map((r) => r.y + r.height / 2)) - Math.min(...ys.map((r) => r.y + r.height / 2)) < 6, `${tag} one row`);
      const cut = (l: import('@playwright/test').Locator) => l.evaluate((el) => {
        const t = (el.querySelector('.city-tab__name') ?? el) as HTMLElement;
        return t.scrollWidth > t.clientWidth;
      });
      soft(!(await cut(channelTab(p))), `${tag} "Kênh chung" whole`);
      soft(await cut(chatTab(p)), `${tag} private tab cut`);
    }
    // 4. phones: the virtual keyboard (viewport − 300 px)
    if (vp.width <= 430) {
      await p.setViewportSize({ width: vp.width, height: vp.height - 300 });
      await p.waitForTimeout(400);
      const ib = (await p.getByRole('textbox', { name: 'Tin nhắn Kênh chung' }).boundingBox())!;
      soft(ib.y >= 0 && ib.y + ib.height <= vp.height - 300, `${tag} input visible above the keyboard (${ib.y})`);
      await p.setViewportSize(vp);
    }
    // 5. targets, names, horizontal scroll
    const small = await p.locator('section.city-panel button:visible, [data-chat-icon]:visible').evaluateAll((els) =>
      els.map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && (r.width < 44 || r.height < 44)).length,
    );
    soft(small === 0, `${tag} ${small} buttons under 44 × 44`);
    const sw = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    soft(sw <= 0, `${tag} horizontal scroll ${sw}`);
    await evidence(p, 'TC-083', tag);
    await a!.ctx.close();
    await b!.ctx.close();
  }
  console.log('TC-083 problems', JSON.stringify(problems, null, 1));
  expect(problems).toEqual([]);
});
