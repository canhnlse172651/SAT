import { test, expect } from '@playwright/test';
import { api, call, devSession, freshEmail, getStudent, HV_VIEW, seedGvPage } from './helpers';

test.use({ viewport: HV_VIEW });

test('[001:AC-16.5] TC-066 HV xem/sửa thông tin tài khoản HV khác: 404 như không tồn tại', async ({ page, browser }) => {
  const gv = await seedGvPage(browser);
  const items = (await api(gv.page, 'GET', '/api/students?q=hv')).items as { id: string; email: string }[];
  const hv1 = items.find((s) => s.email === 'hv1@sat.dev')!;
  const hv2 = items.find((s) => s.email === 'hv2@sat.dev')!;
  const before = await getStudent(gv.page, hv2.id);

  await devSession(page, { role: 'HV', userId: hv1.id });
  const answers = [
    await call(page, 'GET', `/api/students/${hv2.id}`),
    await call(page, 'PATCH', `/api/students/${hv2.id}`, { displayName: 'Bị Sửa', email: 'hv2@sat.dev', phone: '0999999999' }),
    await call(page, 'POST', `/api/students/${hv2.id}/reset-password`),
    await call(page, 'POST', '/api/account/email', { email: freshEmail('hvdoi'), currentPassword: 'HocVien2026' }),
  ];
  const missing = await call(page, 'GET', '/api/students/ffffffffffffffffffffffff');
  for (const r of answers) {
    expect(r.status).toBe(404);
    expect(r.body.error.code).toBe('NOT_FOUND');
    expect(r.body.error.message).toBe(missing.body.error.message);
    const raw = JSON.stringify(r.body);
    for (const secret of ['hv2@sat.dev', before.phone ?? '§', before.note ?? '§']) expect(raw).not.toContain(secret);
  }
  const after = await getStudent(gv.page, hv2.id);
  expect([after.displayName, after.email, after.phone, after.status]).toEqual([before.displayName, before.email, before.phone, before.status]);
  expect((await api(gv.page, 'GET', `/api/students/${hv1.id}`)).email).toBe('hv1@sat.dev');
  await gv.ctx.close();
});
