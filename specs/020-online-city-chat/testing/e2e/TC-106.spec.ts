import { expect, test } from '@playwright/test';
import { api, call, city, closeOpened, evidence, inviteBox, inviteFromList, MAP, openCity, player, startChat, state, within } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-1.9] TC-106 a session that ends (đăng xuất in another tab, the GV resets B\'s password on T11) removes B from A within 2 s, ends B\'s chat / invitation, B\'s S26 goes to A01', async ({ browser }) => {
  test.setTimeout(240_000);
  const { g, hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await startChat(a!, b!);
  const gone = async (label: string) => {
    const t = await within(async () => !(await player(a!.page, b!.id)) && (await state(a!.page)).online === 1, 15_000, 25);
    console.log(`TC-106 ${label} removal ms`, t);
    expect(t, label).toBeLessThanOrEqual(2000);
  };

  // B's S26 tab: every /api request (and its status) from the sign-out on, for the report
  const bReqs: string[] = [];
  let recording = false;
  b!.page.on('response', (r) => {
    if (recording && r.url().includes('/api/')) bReqs.push(`${r.request().method()} ${new URL(r.url()).pathname} ${r.status()}`);
  });
  b!.page.on('requestfailed', (r) => {
    if (recording && r.url().includes('/api/')) bReqs.push(`${r.method()} ${new URL(r.url()).pathname} failed`);
  });
  // 1. second tab of B: S10 → "Đăng xuất" → confirm "Đăng xuất khỏi SAT?"
  const other = await b!.ctx.newPage();
  await other.goto('/hv/ho-so');
  await other.getByRole('button', { name: 'Đăng xuất', exact: true }).first().click();
  const ask = other.getByRole('alertdialog').or(other.getByRole('dialog')).filter({ hasText: 'Đăng xuất khỏi SAT?' });
  await expect(ask).toBeVisible({ timeout: 5000 });
  recording = true;
  await ask.getByRole('button', { name: 'Đăng xuất', exact: true }).click();
  await gone('step 1 (đăng xuất)');
  await expect(a!.page.locator('#city-tabpanel-chat').getByText('Lê Bích đã rời cuộc trò chuyện.')).toBeVisible({ timeout: 3000 });
  await evidence(a!.page, 'TC-106', 1);
  await other.close();
  // B's S26 tab goes to A01 at its next request (its next city request answers 401); soft, so step 2 still runs
  await expect.soft(b!.page).toHaveURL(/dang-nhap/, { timeout: 15_000 });
  console.log('TC-106 B requests after the sign-out', JSON.stringify(bReqs));
  await evidence(b!.page, 'TC-106', 'B-after-signout');

  // 2. B signs in again, opens S26, invites A (A does not answer); in another context the GV resets B's password (T11
  // "Đặt lại mật khẩu" of 001, AC-12.1 — POST /api/students/:id/reset-password; test case step 2 changed 2026-12-08 after QA)
  await api(b!.page, 'POST', '/api/dev/session', { role: 'HV', userId: b!.id }, 201);
  await b!.page.goto(MAP);
  await openCity(b!.page);
  await expect.poll(async () => (await player(b!.page, a!.id))?.near, { timeout: 10_000 }).toBe(true);
  await inviteFromList(b!.page, a!.id);
  await expect(inviteBox(a!.page)).toBeVisible();
  await call(g.page, 'DELETE', '/api/dev/throttles');
  await api(g.page, 'POST', `/api/students/${b!.id}/reset-password`);
  await gone('step 2 (password reset)');
  await expect(inviteBox(a!.page)).toHaveCount(0);
  await expect(a!.page.getByText('Lời mời đã bị hủy.')).toBeVisible({ timeout: 3000 });
  await evidence(a!.page, 'TC-106', 2);
  await expect.soft(b!.page).toHaveURL(/dang-nhap/, { timeout: 15_000 });
});
