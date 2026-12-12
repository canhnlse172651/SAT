import { expect, test, type Page } from '@playwright/test';
import { closeOpened, evidence, LOBBY, MAP, newHv, quietMap, wallet } from './helpers';

test.afterAll(closeOpened);

const cart = (p: Page) => p.getByRole('link', { name: 'Cửa hàng', exact: true }).or(p.getByRole('button', { name: 'Cửa hàng', exact: true }));

test('[017:AC-17.5] TC-199 S26, S27, S25, S28, S31, S32: không thanh đầu trang HV, không nút giỏ hàng', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 100 });
  await quietMap(page);
  const seen: Record<string, { cart: number; tabbar: number }> = {};
  for (const [id, path] of [['S26', MAP], ['S27', LOBBY], ['S27-quiz', '/giai-tri/ai-la-trieu-phu'], ['S25', '/tu-hoc/tro-choi/ai-la-trieu-phu'], ['S28', '/giai-tri/so-may-man'], ['S31', '/giai-tri/nha-hang'], ['S32', '/giai-tri/chua']] as const) {
    await page.goto(path);
    await page.waitForLoadState('networkidle').catch(() => undefined);
    await page.waitForTimeout(2500);
    seen[id] = { cart: await cart(page).count(), tabbar: await page.getByRole('navigation', { name: 'Thanh tab' }).count() };
    await evidence(page, 'TC-199', id);
  }
  console.log(JSON.stringify(seen));
  for (const [k, v] of Object.entries(seen)) expect(v, k).toEqual({ cart: 0, tabbar: 0 });
});
