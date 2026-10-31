import { expect, test } from '@playwright/test';
import {
  S03,
  S11,
  SMOOTH,
  evidence,
  fileBlock,
  gvPage,
  hvPage,
  lessonPage,
  longText,
  lpProbe,
  studentIds,
  tocCurrent,
  upload,
} from './helpers';
import type { QaWindow } from './helpers';

test.use(SMOOTH);

test('[004:AC-14.14] TC-125 opened at a step: its name at the top at once, kept there while images above load', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const [hv1] = await studentIds(gv);
  await gv.goto('/gv');
  // A real 400 × 600 picture: its height changes the page when it arrives.
  const b64 = await gv.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 400;
    c.height = 600;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(0, 0, 400, 600);
    return c.toDataURL('image/png').split(',')[1]!;
  });
  const img = (await upload(gv, 'image', 'lon.png', Buffer.from(b64, 'base64'))).body;
  const { les, cls, steps } = await lessonPage(gv, 12, hv1!, (k) =>
    k <= 7 ? [fileBlock('image', img, `Ảnh ${k}`, 'im'), longText(k, 4)] : [longText(k)],
  );
  const hv = await hvPage(browser, hv1);
  const p = hv.page;
  await lpProbe(p);
  // Every file of the steps answers 2 s late.
  let delayed = 0;
  await p.route('**/api/learn/classes/*/steps/*/files/**', async (route) => {
    delayed++;
    await new Promise((r) => setTimeout(r, 2000));
    await route.continue();
  });
  // Position of the names of steps 8 and 10 on every frame, from the first frame they exist.
  await p.addInitScript(() => {
    const w = window as unknown as QaWindow;
    w.__tops = { 'Chủ đề 8': [], 'Chủ đề 10': [] };
    const tick = () => {
      if (w.__lp) {
        for (const name of Object.keys(w.__tops)) {
          const t = w.__lp.top(name);
          if (t !== null) w.__tops[name]?.push(t);
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  const tops = (name: string) => p.evaluate((n) => (window as unknown as QaWindow).__tops[n] as number[], name);
  const tocButton = p.getByRole('button', { name: 'Mục lục' });
  const sheet = p.getByRole('dialog', { name: 'Mục lục' });

  // 1.–2. From S11 tap step 8; watch, then wait for the pictures above (no scrolling).
  await p.goto(S11(cls.id, les.id));
  await p.getByRole('link', { name: /Chủ đề 8$/ }).click();
  await expect(p.getByRole('heading', { level: 2, name: 'Chủ đề 8', exact: true })).toBeVisible();
  await expect(p).toHaveURL(new RegExp(`/buoc/${steps[7]}$`));
  await p.waitForTimeout(3500);
  // Pictures above step 8 arrived meanwhile (late), so the page grew above the step.
  expect(delayed).toBeGreaterThan(0);
  expect(
    await p.evaluate(() => Array.from(document.images).filter((i) => i.complete && i.naturalHeight === 600).length),
  ).toBeGreaterThan(0);
  const seen8 = await tops('Chủ đề 8');
  expect(seen8.length).toBeGreaterThan(10);
  // At the top from the first frame to the last — never an intermediate position, also after the pictures arrived.
  expect(Math.min(...seen8), `positions: ${[...new Set(seen8)].join(', ')}`).toBeGreaterThanOrEqual(0);
  expect(Math.max(...seen8), `positions: ${[...new Set(seen8)].join(', ')}`).toBeLessThanOrEqual(16);
  await tocButton.click();
  await expect(tocCurrent(sheet)).toHaveText('8. Chủ đề 8');
  await sheet.getByRole('button', { name: 'Đóng' }).click();
  await evidence(p, 'TC-125', 1);

  // 3. The S03 address of step 10 typed in the address bar.
  await p.goto(S03(cls.id, steps[9]!));
  await expect(p.getByRole('heading', { level: 2, name: 'Chủ đề 10', exact: true })).toBeVisible();
  await p.waitForTimeout(3500);
  const seen10 = await tops('Chủ đề 10');
  expect(seen10.length).toBeGreaterThan(10);
  expect(Math.min(...seen10), `positions: ${[...new Set(seen10)].join(', ')}`).toBeGreaterThanOrEqual(0);
  expect(Math.max(...seen10), `positions: ${[...new Set(seen10)].join(', ')}`).toBeLessThanOrEqual(16);
  await tocButton.click();
  await expect(tocCurrent(sheet)).toHaveText('10. Chủ đề 10');
  await sheet.getByRole('button', { name: 'Đóng' }).click();
  await evidence(p, 'TC-125', 2);
});
