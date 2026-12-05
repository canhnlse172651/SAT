/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { ITEMS, clickAt, closeExtra, closeOpened, evidence, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const CONFIGS = [
  { width: 360, height: 640, chat: false },
  { width: 390, height: 844, chat: false },
  { width: 430, height: 932, chat: false },
  { width: 1280, height: 720, chat: false },
  { width: 1280, height: 720, chat: true },
  { width: 1920, height: 1080, chat: false },
];

/** The visible floating names in the window: box, raise, stem. */
const read = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.village-label[data-item]')]
      .filter((el) => getComputedStyle(el).visibility !== 'hidden' && el.offsetParent !== null && !el.hasAttribute('data-under-bar'))
      .map((el) => {
        const r = el.getBoundingClientRect();
        const stem = el.querySelector<HTMLElement>('.village-label__stem');
        const sr = stem?.getBoundingClientRect();
        return { id: el.dataset.item!, x: r.x, y: r.y, w: r.width, h: r.height, raised: el.hasAttribute('data-raised'), stem: sr && sr.height > 0 ? { x: sr.x + sr.width / 2, w: sr.width, top: sr.y, bottom: sr.bottom } : null };
      })
      .filter((b) => b.x + b.w > 0 && b.y + b.h > 0 && b.x < innerWidth && b.y < innerHeight),
  );
const ov = (a: any, b: any) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

async function check(page: Page, where: string, problems: string[]) {
  await page.waitForTimeout(600);
  const v = await village(page);
  const boxes = await read(page);
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) {
      const o = ov(boxes[i], boxes[j]);
      if (o > 0) problems.push(`${where}: ${boxes[i]!.id} × ${boxes[j]!.id} overlap ${o.toFixed(0)} px²`);
    }
  for (const b of boxes) {
    const up = Number(v.labels?.[b.id] ?? 0);
    if (up > 0) {
      if (!b.raised) problems.push(`${where}: ${b.id} raised ${up} px without data-raised`);
      if (!b.stem) problems.push(`${where}: ${b.id} raised without a stem`);
      else if (Math.abs(b.stem.x - (b.x + b.w / 2)) > 1.5 || b.stem.w > 3) problems.push(`${where}: ${b.id} stem not a thin line under the middle`);
      // raised because of an earlier name of §7: lowered, it would sit on an earlier one
      const low = { ...b, y: b.y + up };
      const hit = boxes.filter((o) => o !== b && ov(low, o) > 0);
      if (hit.length && !hit.some((o) => ITEMS.indexOf(o.id as any) < ITEMS.indexOf(b.id as any)))
        problems.push(`${where}: ${b.id} raised although only later names (${hit.map((o) => o.id).join(', ')}) were in the way`);
      if (!hit.length && !boxes.some((o) => o !== b && Math.abs(o.x + o.w / 2 - (b.x + b.w / 2)) < (o.w + b.w) / 2 && o.y > b.y && o.y < b.y + up + b.h))
        problems.push(`${where}: ${b.id} still raised ${up} px with room below`);
    } else if (b.raised) problems.push(`${where}: ${b.id} data-raised with 0 px`);
  }
  return boxes.length;
}

for (const c of CONFIGS) {
  const tag = `${c.width}x${c.height}${c.chat ? '-chat' : ''}`;
  test(`[019:AC-4.6] TC-078 floating names never overlap; raised names stay above their building on a stem (${tag})`, async ({ browser }) => {
    test.setTimeout(300000);
    const { page } = await newHv(browser, { viewport: { width: c.width, height: c.height } });
    await openMap(page);
    if (c.chat) await clickAt(page, page.getByRole('button', { name: /^Kênh chung/ }).first());
    const problems: string[] = [];
    let n = await check(page, `${tag} 50 %`, problems);
    await evidence(page, 'TC-078', `${tag}-50`);
    const out = page.getByRole('button', { name: 'Thu nhỏ' });
    const inn = page.getByRole('button', { name: 'Phóng to' });
    for (let k = 0; k < 20 && (await village(page)).zoom > 0; k++) {
      await clickAt(page, out);
      n += await check(page, `${tag} zoom ${(await village(page)).zoom.toFixed(2)}`, problems);
    }
    await evidence(page, 'TC-078', `${tag}-0`);
    for (let k = 0; k < 30 && (await village(page)).zoom < 1; k++) {
      await clickAt(page, inn);
      n += await check(page, `${tag} zoom ${(await village(page)).zoom.toFixed(2)}`, problems);
    }
    await evidence(page, 'TC-078', `${tag}-100`);
    console.log(`[TC-078] ${tag}: ${n} name boxes measured, ${problems.length} problems`, problems.slice(0, 8).join(' | '));
    expect(problems).toEqual([]);
  });
}
