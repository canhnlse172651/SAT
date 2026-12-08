/* eslint-disable @typescript-eslint/no-explicit-any */
// Rewritten 2026-12-08 (V26-100): dark frame, destination rows name left + icon at the right edge, group rows ‹ · name · icon.
import { type Locator, type Page, expect, test } from '@playwright/test';
import { HD, MAIN_ROWS, TALK_ROWS, clickAt, closeExtra, closeOpened, evidence, guideButton, newHv, openMap, quizRound, setBalance, voc30 } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** Rows of one menu panel: text, children (left → right), icon right edge vs the panel's inner right edge, chevron vs row left. */
async function readPanel(panel: Locator) {
  return panel.evaluate((m) => {
    const ps = getComputedStyle(m);
    const pr = m.getBoundingClientRect();
    const innerRight = pr.right - parseFloat(ps.borderRightWidth);
    const rows = [...m.querySelectorAll('[role=menuitem]')].filter((e) => !e.classList.contains('village-guide__back'));
    return {
      bg: ps.backgroundColor,
      ink: ps.color,
      rows: rows.map((e) => {
        const r = e.getBoundingClientRect();
        const kids = [...e.children].sort((a, b) => a.getBoundingClientRect().x - b.getBoundingClientRect().x);
        const icon = e.querySelector('.village-guide__icon');
        const chev = e.querySelector('.village-guide__chevron');
        const name = e.querySelector('.village-guide__name');
        return {
          text: e.textContent?.trim(),
          kids: kids.map((c) => (c.getAttribute('class') ?? c.tagName).split(' ')[0]),
          iconGap: icon ? innerRight - icon.getBoundingClientRect().right : null,
          chevFromLeft: chev ? chev.getBoundingClientRect().x - r.x : null,
          nameColour: name ? getComputedStyle(name).color : null,
        };
      }),
    };
  });
}

function checkRows(read: Awaited<ReturnType<typeof readPanel>>, groups: string[], where: string) {
  const [r, g, b, a = 1] = (read.bg.match(/[\d.]+/g) ?? []).map(Number);
  expect(Math.max(r!, g!, b!), `${where}: dark frame (${read.bg})`).toBeLessThan(80);
  expect(a, `${where}: translucent dark frame (${read.bg})`).toBeLessThan(0.9);
  for (const row of read.rows) {
    const label = `${where} · ${row.text}`;
    expect(row.nameColour, `${label}: white text`).toBe('rgb(255, 255, 255)');
    if (groups.includes(row.text!)) {
      expect(row.kids, `${label}: ‹ left, name, 3D icon right`).toEqual(['village-guide__chevron', 'village-guide__name', 'village-guide__icon']);
      expect(row.chevFromLeft!, `${label}: the chevron at the left edge`).toBeLessThanOrEqual(12);
    } else expect(row.kids, `${label}: name left, 3D icon right`).toEqual(['village-guide__name', 'village-guide__icon']);
    expect(Math.abs(row.iconGap!), `${label}: icon at the inner right edge (gap ${row.iconGap})`).toBeLessThanOrEqual(1);
  }
}

async function noExtras(page: Page, panel: Locator) {
  await expect(panel.getByRole('heading')).toHaveCount(0);
  await expect(panel.getByRole('button', { name: 'Đóng' })).toHaveCount(0);
  await expect(panel.getByText(/Đang chơi dở|Sắp ra mắt|Hôm nay|\d+\/\d+/)).toHaveCount(0);
  await expect(panel.locator('svg[class*=lock], .village-guide__chip, [class*=badge], [class*=desc]')).toHaveCount(0);
  void page;
}

test('[019:AC-14.2] TC-080 the menu: dark frame, 8 rows, name left + 3D icon at the right edge, groups ‹ · name · icon', async ({ browser }) => {
  test.setTimeout(180000);
  const { page } = await newHv(browser, { viewport: HD });
  await voc30(page);
  await setBalance(page, 100);
  await quizRound(page); // an 018 round in progress
  await openMap(page);
  await clickAt(page, guideButton(page));
  const menu = page.locator('#village-guide-menu');
  await expect(menu).toBeVisible();
  await page.waitForTimeout(500);
  const rows = page.locator('#village-guide-menu > li > [role=menuitem]');
  expect(await rows.allInnerTexts()).toEqual(MAIN_ROWS);
  const panel = page.locator('.village-guide:not(.village-guide--sub)');
  // attached to the "Chỉ đường" button: the menu's right edge lines up with the button column, just above / beside it
  const gb = (await guideButton(page).boundingBox())!;
  const mb = (await panel.boundingBox())!;
  console.log('[TC-080] button', JSON.stringify(gb), 'menu', JSON.stringify(mb));
  expect(Math.abs(mb.x + mb.width - (gb.x + gb.width)) < 4 || Math.abs(mb.x + mb.width - gb.x) < 24, 'attached to the button').toBe(true);
  const radius = await panel.evaluate((e) => parseFloat(getComputedStyle(e).borderTopLeftRadius));
  expect(radius, 'rounded').toBeGreaterThan(10);
  const main = await readPanel(panel);
  console.log('[TC-080] main', JSON.stringify(main));
  checkRows(main, ['Công viên', 'Giao tiếp'], 'menu');
  await noExtras(page, panel);
  await evidence(page, 'TC-080', 1);
  // 3. the "Giao tiếp" submenu
  await clickAt(page, page.getByRole('menuitem', { name: 'Giao tiếp', exact: true }));
  const sub = page.locator('.village-guide--sub');
  await expect(sub).toBeVisible();
  await page.waitForTimeout(500);
  expect(await page.locator('#village-guide-submenu [role=menuitem]').allInnerTexts()).toEqual(TALK_ROWS);
  const subRead = await readPanel(sub);
  console.log('[TC-080] sub', JSON.stringify(subRead));
  checkRows(subRead, [], 'submenu');
  await noExtras(page, sub);
  await evidence(page, 'TC-080', 2);
});
