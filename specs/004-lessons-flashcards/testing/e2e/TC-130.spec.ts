import { type Page, expect, test } from '@playwright/test';
import {
  GV_VIEW,
  HV_VIEW,
  S03,
  evidence,
  expectAtTop,
  gvPage,
  hvPage,
  lessonPage,
  lpProbe,
  scrollSettled,
  studentIds,
  tocCurrent,
} from './helpers';

/** Accessible-ish description of the focused element: role/tag + text. */
const focused = (p: Page) =>
  p.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    return {
      tag: el?.tagName ?? '',
      text: (el?.textContent ?? '').trim(),
      inDialog: !!el?.closest('[role="dialog"]'),
    };
  });

async function tabTo(p: Page, text: string, max = 120) {
  for (let i = 0; i < max; i++) {
    await p.keyboard.press('Tab');
    const f = await focused(p);
    if (f.tag === 'BUTTON' && f.text === text) return;
  }
  throw new Error(`Tab never reached "${text}"`);
}

test('[004:NFR-7] TC-130 table of contents by keyboard: focus, sheet focus trap, names, touch targets', async ({ browser }) => {
  const { page: gv } = await gvPage(browser);
  const [hv1] = await studentIds(gv);
  const { cls, steps } = await lessonPage(gv, 10, hv1!);
  const hv = await hvPage(browser, hv1);
  const p = hv.page;
  await lpProbe(p);

  // 1. (1280 px) Tab to "6. …" in the sidebar, Enter.
  await p.setViewportSize(GV_VIEW.viewport);
  await p.goto(S03(cls.id, steps[0]!));
  await expect(p.getByRole('heading', { level: 2, name: 'Chủ đề 1', exact: true })).toBeVisible();
  await tabTo(p, '6. Chủ đề 6');
  await p.keyboard.press('Enter');
  await scrollSettled(p);
  await expectAtTop(p, 'Chủ đề 6');
  expect(await focused(p)).toMatchObject({ tag: 'H2', text: 'Chủ đề 6' });
  const side = p.getByRole('complementary');
  for (const item of await side.getByRole('button').all()) expect((await item.getAttribute('aria-label')) ?? (await item.innerText())).not.toBe('');
  await expect(tocCurrent(side)).toHaveText('6. Chủ đề 6');
  await evidence(p, 'TC-130', 1);

  // 2. (390 px) Tab to "Mục lục", Enter; Tab many times inside the sheet; Esc.
  await p.setViewportSize(HV_VIEW.viewport);
  const tocButton = p.getByRole('button', { name: 'Mục lục' });
  await expect(tocButton).toBeVisible();
  await tabTo(p, 'Mục lục');
  await p.keyboard.press('Enter');
  const sheet = p.getByRole('dialog', { name: 'Mục lục' });
  await expect(sheet).toBeVisible();
  expect((await focused(p)).inDialog).toBe(true);
  const seen = new Set<string>();
  for (let i = 0; i < 25; i++) {
    await p.keyboard.press('Tab');
    const f = await focused(p);
    expect(f.inDialog, `Tab ${i + 1} left the sheet (${f.tag} "${f.text}")`).toBe(true);
    seen.add(f.text);
  }
  // 11 controls ("Đóng" + 10 items): 25 presses went round at least twice.
  expect(seen.size).toBe(11);
  await p.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  expect(await focused(p)).toMatchObject({ tag: 'BUTTON', text: 'Mục lục' });

  // 3. Open again, choose "4. …" with Enter.
  await p.keyboard.press('Enter');
  await expect(sheet).toBeVisible();
  for (let i = 0; i < 15; i++) {
    const f = await focused(p);
    if (f.text === '4. Chủ đề 4') break;
    await p.keyboard.press('Tab');
  }
  expect((await focused(p)).text).toBe('4. Chủ đề 4');
  await p.keyboard.press('Enter');
  await expect(sheet).toHaveCount(0);
  await scrollSettled(p);
  await expectAtTop(p, 'Chủ đề 4');
  expect(await focused(p)).toMatchObject({ tag: 'H2', text: 'Chủ đề 4' });

  // 4. Accessibility tree: names and the current item.
  await expect(tocButton).toHaveAccessibleName('Mục lục');
  await tocButton.click();
  const items = sheet.getByRole('navigation', { name: 'Mục lục' }).getByRole('button');
  await expect(items).toHaveCount(10);
  for (const [i, item] of (await items.all()).entries()) await expect(item).toHaveAccessibleName(`${i + 1}. Chủ đề ${i + 1}`);
  await expect(tocCurrent(sheet)).toHaveCount(1);
  await expect(tocCurrent(sheet)).toHaveAttribute('aria-current', 'location');
  await expect(tocCurrent(sheet)).toHaveText('4. Chủ đề 4');
  await evidence(p, 'TC-130', 2);

  // 4. Touch targets ("vùng chạm") at 390 px on a phone: a touch screen (coarse pointer), as the HV uses S03.
  const phone = await browser.newContext({ ...HV_VIEW, baseURL: p.url(), hasTouch: true, isMobile: true });
  const t = await phone.newPage();
  const signIn = await t.request.post('/api/dev/session', {
    data: { role: 'HV', userId: hv1 },
    headers: { Origin: new URL(p.url()).origin },
  });
  expect(signIn.status()).toBe(201);
  await t.goto(S03(cls.id, steps[0]!));
  const touchButton = t.getByRole('button', { name: 'Mục lục' });
  const tb = (await touchButton.boundingBox())!;
  expect(Math.round(tb.width)).toBeGreaterThanOrEqual(44);
  expect(Math.round(tb.height)).toBeGreaterThanOrEqual(44);
  await touchButton.tap();
  const touchItems = t.getByRole('dialog', { name: 'Mục lục' }).getByRole('navigation', { name: 'Mục lục' }).getByRole('button');
  await expect(touchItems).toHaveCount(10);
  for (const [i, item] of (await touchItems.all()).entries()) {
    const b = (await item.boundingBox())!; // CSS px, rounded (device-pixel snapping gives 43.99997 for 44)
    expect(Math.round(b.width), `item ${i + 1} width`).toBeGreaterThanOrEqual(44);
    expect(Math.round(b.height), `item ${i + 1} height`).toBeGreaterThanOrEqual(44);
  }
  await evidence(t, 'TC-130', 3);
  await phone.close();
});
