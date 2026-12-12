import { expect, test } from '@playwright/test';
import { api, closeOpened, evidence, gv, hvOf, MAP, newHv, openLobby, play, S24 } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-1.2] TC-002 HV không lớp và HV lớp đã kết thúc dùng đủ trò chơi, xu, Cửa hàng', async ({ browser }) => {
  test.setTimeout(240_000);
  const a = await newHv(browser);
  // HV thứ hai thuộc một lớp đã "Kết thúc"
  const g = await gv(browser);
  const b = await hvOf(browser, g.page);
  const curriculumId = (await api(g.page, 'POST', '/api/curricula', { name: 'GT QA 017 ' + Date.now(), hsk: 1 })).id;
  const cls = await api(g.page, 'POST', '/api/classes', {
    name: `Lớp QA ${Date.now()}`, startDate: '2026-11-01', curriculumId, studentIds: [b.id], createKey: `qa-${Date.now()}-017`,
  });
  await api(g.page, 'POST', `/api/classes/${cls.id}/end`);
  let n = 0;
  for (const h of [a, b]) {
    const p = h.page;
    n++;
    await openLobby(p);
    await expect(p.getByLabel('Cấp HSK')).toBeVisible();
    await expect(p.getByRole('switch', { name: 'Âm thanh' }).or(p.getByLabel('Âm thanh'))).toBeVisible();
    // V26-96: không còn "Chế độ chơi"
    await expect(p.getByRole('radiogroup', { name: 'Chế độ chơi' })).toHaveCount(0);
    await expect(p.getByText('Chế độ chơi')).toHaveCount(0);
    await expect(p.getByRole('button', { name: 'Vào chơi' })).toBeEnabled();
    await play(p, '3D');
    await p.getByRole('button', { name: 'Tạm dừng' }).click();
    await p.getByRole('dialog', { name: 'Tạm dừng' }).getByRole('button', { name: 'Kết thúc lượt' }).click();
    await expect(p.getByRole('dialog', { name: 'Kết thúc lượt' })).toBeVisible();
    await evidence(p, 'TC-002', `${n}-run`);
    await p.goto(MAP);
    await p.getByRole('button', { name: 'Lịch sử xu' }).first().click();
    await expect(p.getByRole('dialog', { name: 'Lịch sử xu' })).toBeVisible();
    await evidence(p, 'TC-002', `${n}-history`);
    await p.goto(S24);
    await p.getByRole('radio', { name: 'Nón' }).click();
    await p.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button').first().click();
    await expect(p.getByRole('button', { name: /^(Mua|Mặc ngay|Cần thêm)/ }).first()).toBeVisible();
    await expect(p.getByText(/lớp|giáo trình/i)).toHaveCount(0);
    await evidence(p, 'TC-002', `${n}-store`);
  }
});
