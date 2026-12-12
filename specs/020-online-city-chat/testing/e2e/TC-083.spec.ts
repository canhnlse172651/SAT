import { expect, test } from '@playwright/test';
import { channelIcon, channelTab, chatIcon, chatTab, city, closeOpened, evidence, foldButton, openCity, optionsButton, panel, startChat } from './helpers';

test.afterEach(closeOpened);

const SIZES = [
  { width: 360, height: 640 }, { width: 390, height: 844 }, { width: 430, height: 932 },
  { width: 431, height: 800 }, { width: 1024, height: 768 }, { width: 1280, height: 720 }, { width: 1920, height: 1080 },
];
const LONG = 'Nguyễn Hoàng Thị Phương Thảo Minh Châu Anh'.slice(0, 40);

test('[020:NFR-9] TC-083 sizes and places: round buttons, panel box per width, open / switch ≤ 100 ms, one panel, tab bar on one row at 360 px, input and "Gửi" in the visual viewport with the keyboard (V26-96), names, touch targets, no horizontal scroll', async ({ browser }) => {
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
      const barBottom = bar ? bar.y + bar.height : 0;
      const want = Math.min(720, vp.height - 16 - barBottom);
      soft(Math.abs(vp.height - (box.y + box.height) - 16) <= 1, `${tag} 16 px from the bottom (${vp.height - box.y - box.height})`);
      soft(Math.abs(box.height - want) <= 1, `${tag} height ${box.height} ≠ min(720, bar→bottom−16) = ${want}`);
      if (vp.width < 1920) soft(!!bar && box.y - barBottom <= 16 && box.y >= barBottom - 1, `${tag} top ≤ 16 px under the bar (${box.y} vs ${barBottom})`);
      else soft(Math.abs(box.height - 720) <= 1, `${tag} height exactly 720 (${box.height})`);
      soft(box.width <= 400, `${tag} width ≤ 400 (${box.width})`);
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
    // 4. phones, input focused: virtual keyboard = viewport 360×640 → 360×340, 390×844 → 390×544; plus a low window 360×420
    if (vp.width === 360 || vp.width === 390) {
      const cases = vp.width === 360 ? [{ h: 340, want: 320 }, { h: 420, want: 320 }] : [{ h: 544, want: 381 }];
      for (const k of cases) {
        await p.getByRole('textbox', { name: 'Tin nhắn Kênh chung' }).focus();
        await p.setViewportSize({ width: vp.width, height: k.h });
        await p.waitForTimeout(500);
        const vv = await p.evaluate(() => ({ top: visualViewport!.offsetTop, h: visualViewport!.height }));
        const ib = (await p.getByRole('textbox', { name: 'Tin nhắn Kênh chung' }).boundingBox())!;
        const sb = (await p.locator('#city-tabpanel-channel button.city-send').boundingBox())!;
        const pb = (await panel(p).boundingBox())!;
        const kt = `${vp.width}x${k.h}`;
        for (const [n, r] of [['input', ib], ['Gửi', sb]] as const)
          soft(r.y >= vv.top - 0.5 && r.y + r.height <= vv.top + vv.h + 0.5, `${kt} ${n} not wholly visible (${r.y.toFixed(0)}–${(r.y + r.height).toFixed(0)} of ${vv.h})`);
        soft(Math.abs(vv.top + vv.h - (pb.y + pb.height)) <= 2, `${kt} panel not at the bottom of the visible part (${(pb.y + pb.height).toFixed(0)} vs ${vv.top + vv.h})`);
        soft(Math.abs(pb.height - k.want) <= 2, `${kt} panel height ${pb.height.toFixed(0)} ≠ ${k.want}`);
        await evidence(p, 'TC-083', `${kt}-kb`);
      }
      await p.setViewportSize(vp);
      await p.waitForTimeout(400);
    }
    // 5. targets, names, horizontal scroll
    const small = await p.locator('section.city-panel button:visible, [data-chat-icon]:visible').evaluateAll((els) =>
      els.map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && (r.width < 44 || r.height < 44)).length,
    );
    soft(small === 0, `${tag} ${small} buttons under 44 × 44`);
    await optionsButton(p).click();
    const smallMenu = await p.locator('#city-options-menu [role="menuitem"]:visible').evaluateAll((els) => els.filter((e) => { const r = e.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).length);
    soft(smallMenu === 0, `${tag} ${smallMenu} "Tùy chọn" items under 44 × 44`);
    await p.keyboard.press('Escape');
    // floating name of B: ≥ 12 px, 4,5:1 over its own pill, > 24 characters cut "…"
    const nt = await p.locator('.city-tag__name').first().evaluate((el) => {
      const c = getComputedStyle(el);
      // the visible name only: B is busy (in a chat with A), so the tag also holds the "Đang bận" label — leave it out
      const t = Array.from(el.childNodes).filter((n) => n.nodeType === Node.TEXT_NODE || !/Đang bận/.test(n.textContent ?? '')).map((n) => n.textContent ?? '').join('').trim();
      return { size: parseFloat(c.fontSize), color: c.color, bg: c.backgroundColor, text: t, cut: t.endsWith('…') || (c.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth) };
    }).catch(() => null);
    if (nt) {
      soft(nt.size >= 12, `${tag} name ${nt.size} px`);
      const nums = (v: string) => (v.match(/[\d.]+/g) ?? []).map(Number);
      const lum = (rgb: number[]) => { const [r, g, b] = rgb.slice(0, 3).map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!; };
      const bg = nums(nt.bg);
      if (bg.length < 4 || bg[3]! >= 0.9) {
        const [x, y] = [lum(nums(nt.color)), lum(bg)].sort((m, n) => n - m);
        soft((x! + 0.05) / (y! + 0.05) >= 4.5, `${tag} name contrast ${((x! + 0.05) / (y! + 0.05)).toFixed(2)}`);
      }
      if (vp.width === 360) soft(nt.cut, `${tag} 40-character name not cut "…" (${nt.text})`);
    } else soft(false, `${tag} no floating name of B`);
    const sw = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    soft(sw <= 0, `${tag} horizontal scroll ${sw}`);
    await evidence(p, 'TC-083', tag);
    await a!.ctx.close();
    await b!.ctx.close();
  }
  console.log('TC-083 problems', JSON.stringify(problems, null, 1));
  expect(problems).toEqual([]);
});
