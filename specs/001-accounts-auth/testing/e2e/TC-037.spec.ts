import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { strFromU8, unzipSync } from 'fflate';
import { evidence, seedGvPage, T11 } from './helpers';

test('[001:AC-9.1] TC-037 Tệp mẫu .xlsx: một dòng tiêu đề, cột Số điện thoại dạng văn bản, trang "Hướng dẫn"', async ({ browser }) => {
  const { ctx, page } = await seedGvPage(browser);
  await page.goto(T11);
  await page.getByRole('button', { name: 'Import Excel' }).first().click();
  const dlg = page.getByRole('dialog');
  await expect(dlg.getByText('Tải tệp mẫu', { exact: true })).toBeVisible();
  const [download] = await Promise.all([page.waitForEvent('download'), dlg.getByRole('link', { name: /\.xlsx$/ }).click()]);
  expect(download.suggestedFilename()).toMatch(/\.xlsx$/);
  await evidence(page, 'TC-037', 1);

  const files = unzipSync(new Uint8Array(readFileSync(await download.path())));
  const text = (p: string) => strFromU8(files[p]!);
  const wb = text('xl/workbook.xml');
  const sheets = [...wb.matchAll(/<sheet [^>]*name="([^"]+)"/g)].map((m) => m[1]);
  expect(sheets).toHaveLength(2);
  expect(sheets[1]).toBe('Hướng dẫn');

  const sheet1 = text('xl/worksheets/sheet1.xml');
  const rows = [...sheet1.matchAll(/<row [^>]*>([\s\S]*?)<\/row>/g)];
  expect(rows).toHaveLength(1);
  const header = [...rows[0]![1]!.matchAll(/<t[^>]*>([^<]*)<\/t>/g)].map((m) => m[1]);
  expect(header).toEqual(['Họ tên', 'Email', 'Số điện thoại', 'Ghi chú']);
  // column C (Số điện thoại) carries a style with the text number format (numFmtId 49 = "@")
  const colC = /<col [^>]*min="3"[^>]*style="(\d+)"/.exec(sheet1);
  expect(colC).toBeTruthy();
  const xfs = [...text('xl/styles.xml').replace(/[\s\S]*<cellXfs[^>]*>([\s\S]*?)<\/cellXfs>[\s\S]*/, '$1').matchAll(/<xf [^>]*>/g)].map((m) => m[0]);
  expect(xfs[Number(colC![1])]).toContain('numFmtId="49"');

  const guide = text('xl/worksheets/sheet2.xml');
  for (const col of ['Họ tên', 'Email', 'Số điện thoại', 'Ghi chú']) expect(guide).toContain(col);
  await ctx.close();
});
