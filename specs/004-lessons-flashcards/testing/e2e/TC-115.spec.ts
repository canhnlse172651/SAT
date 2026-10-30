import { type Page, expect, test } from '@playwright/test';
import {
  S03,
  T07,
  T21,
  evidence,
  gvPage,
  hvPage,
  newClass,
  newCurriculum,
  newLesson,
  publishLesson,
  publishedStep,
  text,
} from './helpers';

const LONG = 'Đây là một đoạn chữ rất dài để bảng rộng hơn khung nội dung';
const WIDE = `<p>Bảng rộng</p><table><thead><tr>${Array.from({ length: 6 }, (_, i) => `<th>Cột ${i + 1}</th>`).join('')}</tr></thead><tbody><tr>${Array.from({ length: 6 }, () => `<td>${LONG}</td>`).join('')}</tr></tbody></table>`;
const SMALL = '<p>Giải thích</p><table><thead><tr><th>刚</th><th>刚才</th></tr></thead><tbody><tr><td>Phó từ</td><td>Danh từ</td></tr></tbody></table>';

/** Every table of the page: ruled cells, bold header row, scrolling sideways only inside its own frame. */
async function checkTables(page: Page, viewport: number) {
  await expect(page.locator('main table')).toHaveCount(2);
  const tables = await page.locator('main table').evaluateAll((all) =>
    all.map((t) => {
      const td = t.querySelector('td')!;
      const th = t.querySelector('th')!;
      const frame = t.parentElement!;
      return {
        border: `${getComputedStyle(td).borderTopWidth} ${getComputedStyle(td).borderTopStyle}`,
        headWeight: Number(getComputedStyle(th).fontWeight),
        frameScrolls: frame.scrollWidth <= frame.clientWidth || ['auto', 'scroll'].includes(getComputedStyle(frame).overflowX),
      };
    }),
  );
  for (const t of tables) {
    expect(t.border).not.toMatch(/^0px|none$/);
    expect(t.headWeight).toBeGreaterThanOrEqual(600);
    expect(t.frameScrolls).toBe(true);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport);
}

test('[004:AC-3.9] TC-115 tables are ruled, have a bold header row and scroll only inside their frame', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  const grammar = {
    id: 'g',
    type: 'grammar',
    name: 'Mẫu',
    structure: '',
    explanation: SMALL,
    examples: [{ sentence: '吗', pinyin: 'ma', meaning: 'không' }],
  };
  const step = await publishedStep(page, les.id, 'Bảng', [text(WIDE, 't1'), grammar]);
  await publishLesson(page, les.id);
  const hv = await hvPage(browser);
  const cls = await newClass(page, cur.id, [hv.who.user.id]);

  // S03 at 360 px: the wide table scrolls sideways inside its frame, the page does not.
  await hv.page.setViewportSize({ width: 360, height: 800 });
  await hv.page.goto(S03(cls.id, step));
  await expect(hv.page.getByText('Cột 1')).toBeVisible();
  await checkTables(hv.page, 360);
  const frame = hv.page.locator('main table').first().locator('xpath=..');
  expect(await frame.evaluate((f) => f.scrollWidth > f.clientWidth)).toBe(true);
  await frame.evaluate((f) => {
    f.scrollLeft = 400;
  });
  expect(await frame.evaluate((f) => f.scrollLeft)).toBeGreaterThan(0);
  expect(await hv.page.evaluate(() => window.scrollX)).toBe(0);
  await evidence(hv.page, 'TC-115', 1);

  // T21 (Mobile) and T07.
  await page.goto(T21(cur.id, les.id));
  await page.getByRole('radio', { name: 'Mobile' }).click();
  await expect(page.getByText('Cột 1')).toBeVisible();
  await checkTables(page, 1280);
  await evidence(page, 'TC-115', 2);
  await page.goto(T07(cur.id, les.id));
  await expect(page.getByText('Cột 1')).toBeVisible();
  await checkTables(page, 1280);
  await evidence(page, 'TC-115', 3);
});
