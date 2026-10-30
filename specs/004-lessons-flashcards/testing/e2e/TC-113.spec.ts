import { expect, test } from '@playwright/test';
import { T07, addStep, evidence, getLesson, gvPage, newCurriculum, newLesson, saveStep, text } from './helpers';

const grammar = {
  id: 'g',
  type: 'grammar',
  name: 'Mẫu',
  structure: '',
  explanation: '<p>Giải thích</p>',
  examples: [{ sentence: '吗', pinyin: 'ma', meaning: 'không' }],
};

test('[004:AC-3.5] TC-113 "Chèn bảng" and the row / column tools in the text block and "Giải thích"', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  const id = await addStep(page, les.id);
  await saveStep(page, les.id, id, 'Bảng', { goal: '', blocks: [text('<p>Từ loại</p>', 't1'), grammar] });
  await page.goto(T07(cur.id, les.id));
  const step = page.getByRole('region', { name: 'Bước học 1' });
  const box = step.getByRole('textbox', { name: 'Nội dung khối 1' });
  const tools = step.getByRole('group', { name: 'Bảng' });
  const size = () =>
    box.locator('table').evaluate((t: HTMLTableElement) => [t.rows.length, Math.max(...[...t.rows].map((r) => r.cells.length))]);

  // 1. "Chèn bảng": a table of 2 rows × 2 columns whose first row is the header row.
  await box.click();
  await page.keyboard.press('End');
  await expect(tools).toHaveCount(0);
  await step.getByRole('button', { name: 'Chèn bảng' }).first().click();
  expect.soft(await size(), '"Chèn bảng" inserts 2 rows × 2 columns').toEqual([2, 2]);
  expect(await box.locator('table thead th').count()).toBeGreaterThan(0);

  // 2. "刚", "刚才" in the header row, "Phó từ" (bold) in row 2.
  await page.keyboard.insertText('刚');
  if ((await box.locator('table tr').first().locator('th').count()) < 2) await tools.getByRole('button', { name: 'Thêm cột' }).click();
  else await box.locator('table th').nth(1).click();
  await page.keyboard.insertText('刚才');
  await box.locator('table td').first().click();
  await step.getByRole('button', { name: 'Đậm' }).first().click();
  await page.keyboard.insertText('Phó từ');
  await expect(box.locator('table th')).toHaveText(['刚', '刚才']);
  await expect(box.locator('table td b')).toHaveText('Phó từ');

  // 3. The table tools only while the caret is in the table.
  await box.locator('p').first().click();
  await expect(tools).toHaveCount(0);
  await box.locator('table td').first().click();
  await expect(tools.getByRole('button')).toHaveText(['Thêm hàng', 'Thêm cột', 'Xóa hàng', 'Xóa cột', 'Xóa bảng']);

  // 4. At most 20 rows × 6 columns.
  const addRow = tools.getByRole('button', { name: 'Thêm hàng' });
  const addCol = tools.getByRole('button', { name: 'Thêm cột' });
  for (let i = 0; i < 25 && (await addRow.isEnabled()); i++) await addRow.click();
  for (let i = 0; i < 10 && (await addCol.isEnabled()); i++) await addCol.click();
  expect(await size()).toEqual([20, 6]);
  await expect(addRow).toBeDisabled();
  await expect(addCol).toBeDisabled();

  // 5. "Xóa cột" / "Xóa hàng" remove the column / row of the caret.
  const cell = (r: number, c: number) => box.locator('table tr').nth(r).locator('th, td').nth(c);
  await cell(2, 2).click();
  await page.keyboard.insertText('X');
  await cell(3, 3).click();
  await page.keyboard.insertText('Y');
  await cell(2, 2).click();
  await tools.getByRole('button', { name: 'Xóa cột' }).click();
  expect(await size()).toEqual([20, 5]);
  await expect(box.locator('table')).not.toContainText('X');
  await expect(cell(3, 2)).toHaveText('Y'); // Y moved one column left
  await cell(3, 2).click();
  await tools.getByRole('button', { name: 'Xóa hàng' }).click();
  expect(await size()).toEqual([19, 5]);
  await expect(box.locator('table')).not.toContainText('Y');

  // 6. Saved and still there after a reload, with the bold text in its cell.
  await step.getByRole('button', { name: 'Lưu nháp' }).click();
  await expect(step.getByText('Chưa lưu', { exact: true })).toHaveCount(0);
  await page.reload();
  const again = page.getByRole('region', { name: 'Bước học 1' });
  const box2 = again.getByRole('textbox', { name: 'Nội dung khối 1' });
  await expect(box2.locator('table thead th').first()).toHaveText('刚');
  await expect(box2.locator('table thead th').last()).toHaveText('刚才');
  await expect(box2.locator('table tbody tr').first().locator('td').first()).toHaveJSProperty('innerHTML', '<b>Phó từ</b>');
  expect((await getLesson(page, les.id)).items[0].content.blocks[0].html).toContain('<td><b>Phó từ</b></td>');
  await evidence(page, 'TC-113', 1);

  // 7. "Giải thích" of the grammar block inserts and removes a table too.
  const ex = again.getByRole('textbox', { name: 'Giải thích' });
  const grammarBlock = again.locator('.st-block').nth(1);
  await ex.click();
  await page.keyboard.press('End');
  await grammarBlock.getByRole('button', { name: 'Chèn bảng' }).click();
  await expect(ex.locator('table')).toHaveCount(1);
  await expect(ex.locator('table thead th').first()).toBeVisible();
  await evidence(page, 'TC-113', 2);
  await grammarBlock.getByRole('group', { name: 'Bảng' }).getByRole('button', { name: 'Xóa bảng' }).click();
  await expect(ex.locator('table')).toHaveCount(0);
});
