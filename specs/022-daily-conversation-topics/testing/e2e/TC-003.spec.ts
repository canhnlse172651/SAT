import { expect, test } from '@playwright/test';
import { DESKTOP, anonPage, call, closeOpened, evidence, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-1.3] TC-003 signed out: A01 with returnTo, then S31 of the topic (not straight into a stage)', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await anonPage(browser, { viewport: DESKTOP });
  const cases = [
    { path: '/giai-tri/giao-tiep/khach-san/2', title: 'Khách sạn · 酒店 jiǔdiàn', n: 5 },
    { path: '/giai-tri/giao-tiep/san-bay', title: 'Sân bay · 机场 jīchǎng', n: 4 },
    { path: '/giai-tri/nha-hang', title: 'Nhà hàng · 餐厅 cāntīng', n: 5 },
  ];
  for (const [i, c] of cases.entries()) {
    if (i > 0) await call(page, 'POST', '/api/auth/logout');
    await page.goto(c.path);
    await expect(page).toHaveURL(/\/dang-nhap\?returnTo=/);
    expect(decodeURIComponent(page.url())).toContain(`returnTo=${c.path}`);
    await page.getByLabel('Email').fill('hv1@sat.dev');
    await page.getByLabel('Mật khẩu').fill('HocVien2026');
    await page.getByRole('button', { name: 'Đăng nhập' }).click();
    await expect(page.locator('[data-screen="S31"]')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole('heading', { level: 1, name: c.title })).toBeVisible();
    await expect(page.locator('[data-screen="S29"], [data-screen="S30"]')).toHaveCount(0);
    await waitPhase(page, ['await', 'finished', 'review']);
    const st = await story(page);
    const talk = (await page.locator('.story-panel').last().innerText()).replace(/\s+/g, ' ');
    if (st.phase === 'await') {
      expect(talk).toMatch(new RegExp(`Chặng 1/${c.n}|Tiếp tục từ chặng \\d/${c.n}: `));
      if (!/Tiếp tục/.test(talk)) expect(st.stage, 'a new run starts at stage 1, never the stage of 2.2').toBe(1);
    }
    await evidence(page, 'TC-003', i + 1);
  }
});
