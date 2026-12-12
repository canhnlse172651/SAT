/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, PHONE, api, closeOpened, evidence, gvPage, openMap3d, seedHv, stagesViaApi } from './helpers';

test.afterEach(closeOpened);

const PROGRESS = /Hôm nay \d\/\d|Chặng \d\/\d|Lần tốt nhất|Giao tiếp hằng ngày|Đi lại & hỏi đường/;

test('[022:AC-12.1] TC-063 the progress of hv1 shows nowhere: GV screens, classmates, the city', async ({ browser }) => {
  test.setTimeout(240_000);
  const hv1 = await seedHv(browser, 1, { viewport: DESKTOP });
  await stagesViaApi(hv1.page, 'di-lai', 3);
  const me = await api(hv1.page, 'GET', '/api/session');
  const hv1Id = me.user.id as string;
  const gv = await gvPage(browser);
  const classes = await api(gv.page, 'GET', '/api/classes');
  const classId = ((classes.items ?? classes)[0] ?? {}).id;
  for (const p of ['/gv', `/gv/lop-hoc/${classId}`, '/gv/hoc-vien', `/gv/hoc-vien/${hv1Id}`, '/gv/kho-tu-hoc', '/gv/kho-tu-hoc/tu-vung', '/gv/kho-tu-hoc/nghe-hoi-thoai', '/gv/kho-tu-hoc/de-thi-thu', '/gv/kho-tu-hoc/chu-han', '/gv/kho-tu-hoc/gia-cua-hang']) {
    await gv.page.goto(p);
    await gv.page.waitForLoadState('networkidle');
    await expect(gv.page.getByText(PROGRESS), p).toHaveCount(0);
  }
  await evidence(gv.page, 'TC-063', 'gv');
  const hv2 = await seedHv(browser, 2, { viewport: PHONE });
  for (const p of ['/hv/xep-hang', `/hv/hoc-vien/${hv1Id}`]) {
    await hv2.page.goto(p);
    await hv2.page.waitForLoadState('networkidle');
    await expect(hv2.page.getByText(PROGRESS), p).toHaveCount(0);
    await evidence(hv2.page, 'TC-063', p.split('/')[2]);
  }
  // the city: hv2 sees its own labels only (hv2 has never learnt Đi lại & hỏi đường)
  await openMap3d(hv2.page);
  await expect(hv2.page.locator('.village-label[data-item="conv5"] .village-label__count')).toHaveText('Hôm nay 0/3');
  const chat = hv2.page.getByRole('button', { name: /^Kênh chung/ });
  if (await chat.isVisible().catch(() => false)) {
    await chat.click();
    await hv2.page.waitForTimeout(800);
    await expect(hv2.page.getByText(/Hôm nay 3\/3|Chặng \d\/\d/)).toHaveCount(0);
  }
  await evidence(hv2.page, 'TC-063', 'city');
});
