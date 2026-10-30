import { expect, test } from '@playwright/test';
import { T07, addStep, evidence, getLesson, gvPage, newCurriculum, newLesson } from './helpers';

/** A pasted table of 25 rows × 8 columns: merged cell, background colours, an image, a nested table and bold text. */
function dirtyTable(): string {
  const rows: string[] = [];
  for (let r = 0; r < 25; r++) {
    const cells: string[] = [];
    for (let c = 0; c < 8; c++) {
      if (r === 3 && c === 1) continue; // covered by the merged cell
      let inner = `r${r}c${c}`;
      if (r === 1 && c === 0) inner = '<b>đậm</b> <img src="x.png" alt="ảnh">';
      if (r === 2 && c === 1) inner = '<table><tr><td>lồng1</td><td>lồng2</td></tr></table>';
      const attrs = r === 3 && c === 0 ? ' colspan="2" style="background:#ff0"' : ' style="background-color:yellow"';
      cells.push(`<td${attrs}>${inner}</td>`);
    }
    rows.push(`<tr>${cells.join('')}</tr>`);
  }
  return `<table style="background:#eee" border="1">${rows.join('')}</table>`;
}

test('[004:AC-3.5] [004:AC-3.7] TC-114 a pasted table keeps 20 × 6 cells of text only', async ({ browser }) => {
  const { page } = await gvPage(browser);
  const cur = await newCurriculum(page);
  const les = await newLesson(page, cur.id);
  await addStep(page, les.id);
  await page.goto(T07(cur.id, les.id));
  const step = page.getByRole('region', { name: 'Bước học 1' });
  const box = step.getByRole('textbox', { name: 'Nội dung khối 1' });
  await box.click();
  await box.evaluate((el, html) => {
    const dt = new DataTransfer();
    dt.setData('text/html', html);
    dt.setData('text/plain', 'bảng');
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
  }, dirtyTable());
  await step.getByRole('button', { name: 'Lưu nháp' }).click();
  await expect(step.getByText('Chưa lưu', { exact: true })).toHaveCount(0);

  await page.reload();
  const box2 = page.getByRole('region', { name: 'Bước học 1' }).getByRole('textbox', { name: 'Nội dung khối 1' });
  await expect(box2.locator('table')).toHaveCount(1); // the nested table is gone
  const info = await box2.evaluate((el) => {
    const t = el.querySelector('table')!;
    return {
      rows: t.rows.length,
      cols: Math.max(...[...t.rows].map((r) => r.cells.length)),
      headerRow: [...t.rows[0]!.cells].every((c) => c.tagName === 'TH') && !!t.tHead,
      bold: [...el.querySelectorAll('b')].map((b) => b.textContent),
      images: el.querySelectorAll('img').length,
      decorated: el.querySelectorAll('[style],[colspan],[rowspan],[bgcolor],[border]').length,
      nestedCell: t.rows[2]!.cells[1]!.textContent,
    };
  });
  expect(info.rows).toBe(20);
  expect(info.cols).toBe(6);
  expect(info.headerRow).toBe(true);
  expect(info.bold).toEqual(['đậm']);
  expect(info.images).toBe(0);
  expect(info.decorated).toBe(0);
  expect(info.nestedCell).toContain('lồng1');
  expect(info.nestedCell).toContain('lồng2');
  const html: string = (await getLesson(page, les.id)).items[0].content.blocks[0].html;
  expect(html).not.toMatch(/<img|style=|colspan|background|<table>(?:(?!<\/table>).)*<table>/);
  await evidence(page, 'TC-114');
});
