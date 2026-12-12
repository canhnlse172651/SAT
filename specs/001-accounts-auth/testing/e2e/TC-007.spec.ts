import { test, expect } from '@playwright/test';
import { api, newStudent, passwordOf, seedGvPage, waitMails, waitStatus } from './helpers';

test('[001:AC-2.5] [001:AC-2.6] TC-007 Mật khẩu kích hoạt: 10 ký tự, không ký tự dễ nhầm, không lộ qua API', async ({ browser }) => {
  const { ctx, page: gv } = await seedGvPage(browser);
  const hvs = [await newStudent(gv), await newStudent(gv), await newStudent(gv)];
  const responses: unknown[] = [];
  for (const hv of hvs) responses.push(await api(gv, 'POST', `/api/students/${hv.id}/activate`));
  for (const hv of hvs) await waitStatus(gv, hv.id, 'active');

  const passwords: string[] = [];
  for (const hv of hvs) {
    const [mail] = await waitMails(gv, hv.email, 'activation');
    passwords.push(passwordOf(mail!));
  }
  for (const pw of passwords) {
    expect(pw).toMatch(/^[A-Za-z0-9]{10}$/);
    expect(pw).toMatch(/[A-Za-z]/);
    expect(pw).toMatch(/[0-9]/);
    expect(pw).not.toMatch(/[0Oo1lI]/);
  }
  expect(new Set(passwords).size).toBe(3);

  for (const hv of hvs) responses.push(await api(gv, 'GET', `/api/students/${hv.id}`));
  responses.push(await api(gv, 'GET', '/api/students'));
  responses.push(await api(gv, 'GET', `/api/students?q=${encodeURIComponent(hvs[0]!.email)}`));
  for (const r of responses) {
    const json = JSON.stringify(r);
    for (const pw of passwords) expect(json).not.toContain(pw);
    expect(json).not.toMatch(/"[^"]*(password|matKhau|secret)[^"]*"\s*:/i);
  }
  await ctx.close();
});
