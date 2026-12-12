import { expect, test } from '@playwright/test';
import { PHONE, api, closeOpened, evidence, newHv, openMap, openPanel, preset, row, sameHvOtherDevice } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-10.1] TC-049 two browsers claim the same reward at once (+ a double tap): one +30 xu; the other "Phần thưởng này đã được nhận."', async ({ browser }) => {
  test.setTimeout(120_000);
  const a = await newHv(browser, { viewport: PHONE });
  await preset(a.page, ['topic@khach-san', 'temple', 'run-1'], [0, 0, 1]);
  const b = await sameHvOtherDevice(browser, a.ctx, { viewport: PHONE });
  await openMap(a.page);
  await openMap(b.page);
  await openPanel(a.page);
  await openPanel(b.page);
  const ba = row(a.page, 'run-1').getByRole('button', { name: 'Nhận thưởng' });
  const bb = row(b.page, 'run-1').getByRole('button', { name: 'Nhận thưởng' });
  // 1. both almost at once; 2. a double tap on device 1
  await Promise.all([ba.dblclick({ force: true }).catch(() => undefined), bb.click()]);
  const lines = [a.page.locator('.missions-panel__line'), b.page.locator('.missions-panel__line')];
  await expect(lines[0]!).toBeVisible();
  await expect(lines[1]!).toBeVisible();
  const texts = [await lines[0]!.innerText(), await lines[1]!.innerText()];
  console.log('lines', texts);
  expect(texts.sort()).toEqual(['+30 xu đã được cộng vào ví.', 'Phần thưởng này đã được nhận.'].sort());
  for (const p of [a.page, b.page]) await expect(row(p, 'run-1').locator('.mission-row__state')).toHaveText('Đã nhận');
  const tx = (await api(a.page, 'GET', '/api/game/transactions')).items.filter((x: { kind: string }) => x.kind === 'mission');
  expect(tx).toHaveLength(1);
  expect((await api(a.page, 'GET', '/api/game')).wallet.balance).toBe(30);
  await evidence(a.page, 'TC-049', 1);
  await evidence(b.page, 'TC-049', 2);
});
