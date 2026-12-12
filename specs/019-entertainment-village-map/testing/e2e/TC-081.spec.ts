/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { HD, clickAt, closeExtra, closeOpened, evidence, guideButton, inviteAndAccept, newHv, openMap } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const SIZES = [
  { width: 360, height: 640 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
];

type Box = { x: number; y: number; width: number; height: number };
const box = (page: Page, sel: string) =>
  page.evaluate((s) => { const r = document.querySelector(s)!.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }, sel);
const inside = (b: Box, vp: { width: number; height: number }) => b.x >= -0.5 && b.y >= -0.5 && b.x + b.width <= vp.width + 0.5 && b.y + b.height <= vp.height + 0.5;
const meets = (a: Box, b: Box) =>
  Math.max(0, Math.max(a.x, b.x) - Math.min(a.x + a.width, b.x + b.width)) + Math.max(0, Math.max(a.y, b.y) - Math.min(a.y + a.height, b.y + b.height));
const intersects = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** The corners (inside the rounded edge) and the middle of `sel`: is the top element there part of it? */
async function uncovered(page: Page, sel: string) {
  return page.evaluate((s) => {
    const el = document.querySelector(s) as HTMLElement;
    const r = el.getBoundingClientRect();
    const rad = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    const i = Math.ceil(rad * 0.3) + 3;
    const pts = [[r.left + i, r.top + i], [r.right - i, r.top + i], [r.left + i, r.bottom - i], [r.right - i, r.bottom - i], [(r.left + r.right) / 2, (r.top + r.bottom) / 2]];
    return pts.map(([x, y]) => { const t = document.elementFromPoint(x!, y!); return t && el.contains(t) ? 'ok' : `${Math.round(x!)},${Math.round(y!)}: ${t?.tagName}.${t?.className}`; });
  }, sel);
}
async function scrollbar(page: Page, sel: string) {
  return page.evaluate((s) => { const l = document.querySelector(s) as HTMLElement; return { gutter: l.offsetWidth - l.clientWidth, sw: getComputedStyle(l).scrollbarWidth }; }, sel);
}

async function check(page: Page, vp: { width: number; height: number }, tag: string) {
  await clickAt(page, guideButton(page));
  const panelSel = '.village-guide:not(.village-guide--sub)';
  await expect(page.locator('#village-guide-menu')).toBeVisible();
  await page.waitForTimeout(500);
  const menu = await box(page, panelSel);
  const btn = await box(page, '.village-zoom__guide');
  const missions = await box(page, '.missions-button');
  console.log(`[TC-081] ${tag}`, JSON.stringify({ menu, btn, missions }));
  expect(inside(menu, vp), `${tag}: menu inside the window`).toBe(true);
  expect(meets(menu, btn), `${tag}: menu attached to the button (gap px)`).toBeLessThanOrEqual(16);
  expect(menu.width < vp.width - 1 || menu.y + menu.height < vp.height - 1, `${tag}: not a sheet from the bottom edge`).toBe(true);
  expect(intersects(menu, missions), `${tag}: menu vs "Nhiệm vụ"`).toBe(false);
  for (const r of await uncovered(page, panelSel)) expect(r, `${tag}: top element on the menu`).toBe('ok');
  const sb = await scrollbar(page, '#village-guide-menu');
  expect(sb.gutter, `${tag}: no scrollbar`).toBe(0);
  console.log(`[TC-081] ${tag} scrollbar-width`, sb.sw);
  await evidence(page, 'TC-081', `${tag}-menu`);
  // 4. "Giao tiếp"
  await clickAt(page, page.getByRole('menuitem', { name: 'Giao tiếp', exact: true }));
  const subSel = '.village-guide--sub';
  await expect(page.locator('#village-guide-submenu')).toBeVisible();
  await page.waitForTimeout(400);
  const menu2 = await box(page, panelSel);
  const sub = await box(page, subSel);
  console.log(`[TC-081] ${tag} sub`, JSON.stringify({ menu2, sub }));
  for (const k of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(menu2[k] - menu[k]), `${tag}: menu ${k} with the submenu open`).toBeLessThanOrEqual(1);
  expect(inside(sub, vp), `${tag}: submenu inside the window`).toBe(true);
  for (const r of await uncovered(page, subSel)) expect(r, `${tag}: top element on the submenu`).toBe('ok');
  expect((await scrollbar(page, '#village-guide-submenu')).gutter, `${tag}: submenu scrollbar`).toBe(0);
  await evidence(page, 'TC-081', `${tag}-sub`);
  // "Công viên"
  const back = page.locator('.village-guide__back');
  if (await back.isVisible().catch(() => false)) await clickAt(page, back);
  await clickAt(page, page.getByRole('menuitem', { name: 'Công viên', exact: true }));
  await expect(page.getByRole('menu', { name: 'Công viên' })).toBeVisible();
  await page.waitForTimeout(400);
  const menu3 = await box(page, panelSel);
  const sub3 = await box(page, subSel);
  for (const k of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(menu3[k] - menu[k]), `${tag}: menu ${k} with "Công viên" open`).toBeLessThanOrEqual(1);
  expect(inside(sub3, vp), `${tag}: "Công viên" submenu inside the window`).toBe(true);
  for (const r of await uncovered(page, subSel)) expect(r, `${tag}: top element on "Công viên"`).toBe('ok');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
}

for (const vp of SIZES) {
  test(`[019:AC-14.3] TC-081 the menu stays attached, inside and uncovered at ${vp.width}×${vp.height}`, async ({ browser }) => {
    test.setTimeout(180000);
    const { page } = await newHv(browser, { viewport: vp });
    await openMap(page);
    await check(page, vp, `${vp.width}x${vp.height}`);
  });
}

test('[019:AC-14.3] TC-081 the menu at 1280×720 with "Kênh chung" open and a private chat', async ({ browser }) => {
  test.setTimeout(240000);
  const a = await newHv(browser, { viewport: HD });
  const b = await newHv(browser, { viewport: HD });
  await openMap(b.page);
  await openMap(a.page);
  await inviteAndAccept(b, a);
  await expect(a.page.getByRole('tab', { name: `Trò chuyện với ${b.name}` })).toBeVisible({ timeout: 10_000 });
  // fold the private chat (round button), then open "Kênh chung"
  await clickAt(a.page, a.page.getByRole('button', { name: 'Thu gọn' }).first());
  await expect(a.page.getByRole('button', { name: new RegExp(`^Trò chuyện với ${b.name}`) }).first()).toBeVisible();
  await clickAt(a.page, a.page.getByRole('button', { name: /^Kênh chung/ }).first());
  await expect(a.page.getByRole('tab', { name: /Kênh chung/ })).toBeVisible();
  await check(a.page, HD, '1280x720-chat');
});
