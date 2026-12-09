// "Trang bị của tôi" shows only the items of the figure's gender + Chung, following the base chosen in the dialog.
import { expect, test } from '@playwright/test';
import { PHONE, closeExtra, closeOpened, evidence, newHv, own } from './helpers';
import { body, openDialog, radio, saveFigure, tileNames } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-16.25] TC-080 tiles filtered by the figure\'s gender', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await own(page, ['hat:fedora', 'hat:bow', 'hat:cap', 'outfit:aoDai', 'outfit:aoDaiNam']);
  await saveFigure(page, body('male'));
  const nameOnly = async () => (await tileNames(page)).map((n) => n.split(',')[0]);
  // 1. Nam
  await openDialog(page);
  expect(await nameOnly()).toEqual(['Mũ lưỡi trai', 'Mũ phớt', 'Áo dài khăn đóng']);
  await evidence(page, 'TC-080', 1);
  // 2. Nữ
  await radio(page, 'Nữ').click();
  expect(await nameOnly()).toEqual(['Mũ lưỡi trai', 'Nơ cài tóc', 'Áo dài Việt Nam']);
  await evidence(page, 'TC-080', 2);
  // 3. Nam again
  await radio(page, 'Nam').click();
  expect(await nameOnly()).toEqual(['Mũ lưỡi trai', 'Mũ phớt', 'Áo dài khăn đóng']);
});
