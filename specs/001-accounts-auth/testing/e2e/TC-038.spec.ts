import { test, expect } from '@playwright/test';
import { strToU8, zipSync } from 'fflate';
import { randomBytes } from 'node:crypto';
import { api, chooseFile, evidence, HEADER, openImport, seedGvPage } from './helpers';

const MSG = 'Chỉ chấp nhận tệp Excel (.xlsx) tối đa 2 MB.';

test('[001:AC-9.2] TC-038 Tệp hỏng hoặc > 2 MB bị từ chối', async ({ browser }) => {
  const { ctx, page } = await seedGvPage(browser);
  const before = (await api(page, 'GET', '/api/students')).workspaceTotal;
  await openImport(page);
  const dlg = page.getByRole('dialog');

  // 1. a .txt renamed to .xlsx
  await chooseFile(page, 'hoc-vien.xlsx', Buffer.from('Đây là một tệp văn bản, không phải Excel.\n'));
  await expect(dlg.getByText(MSG)).toBeVisible();
  await expect(dlg.getByRole('region', { name: 'Báo cáo kiểm tra' })).toHaveCount(0);
  await evidence(page, 'TC-038', 1);

  // 2. a real .xlsx larger than 2 MB (an uncompressed 2.2 MB part)
  const big = Buffer.from(
    zipSync(
      {
        '[Content_Types].xml': strToU8('<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>'),
        'xl/workbook.xml': strToU8(
          '<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Học viên" sheetId="1" r:id="rId1"/></sheets></workbook>',
        ),
        'xl/_rels/workbook.xml.rels': strToU8(
          '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
        ),
        'xl/worksheets/sheet1.xml': strToU8(
          `<?xml version="1.0"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1">${HEADER.map((h, i) => `<c r="${'ABCD'[i]}1" t="inlineStr"><is><t>${h}</t></is></c>`).join('')}</row><row r="2"><c r="A2" t="inlineStr"><is><t>Lớn Quá</t></is></c><c r="B2" t="inlineStr"><is><t>lon-qua@sat.dev</t></is></c></row></sheetData></worksheet>`,
        ),
        'xl/media/padding.bin': randomBytes(2_200_000),
      },
      { level: 0 },
    ),
  );
  expect(big.length).toBeGreaterThan(2 * 1024 * 1024);
  await openImport(page);
  await chooseFile(page, 'hoc-vien-lon.xlsx', big);
  await expect(dlg.getByText(MSG)).toBeVisible();
  await expect(dlg.getByRole('region', { name: 'Báo cáo kiểm tra' })).toHaveCount(0);
  await evidence(page, 'TC-038', 2);
  expect((await api(page, 'GET', '/api/students')).workspaceTotal).toBe(before);
  await ctx.close();
});
