/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped API / data-attribute JSON */
// Shared steps of the 023 QA scripts (missions that count S31 story stages). Sessions, S31 and S26 helpers come from the
// 022 QA helpers (same server, same rules); the mission presets are test-cases.md "Dữ liệu và tài khoản dùng chung". Not a test.
import { type Page, expect } from '@playwright/test';
import { api } from '../../../022-daily-conversation-topics/testing/e2e/helpers';

export {
  DESKTOP,
  PHONE,
  afterInterlude,
  api,
  call,
  closeOpened,
  evidence,
  newHv,
  openMap,
  openTopic,
  playStage,
  runId,
  stagesViaApi,
  story,
  village,
  waitPhase,
} from '../../../022-daily-conversation-topics/testing/e2e/helpers';

/** Presets today's 3 missions of the signed-in HV (dev only). */
export async function preset(page: Page, ids: [string, string, string], progress?: [number, number, number]) {
  return api(page, 'POST', '/api/dev/missions', { ids, ...(progress ? { progress } : {}), boxSeen: true });
}
export async function today(page: Page): Promise<any> {
  return api(page, 'GET', '/api/missions/today');
}
export async function mission(page: Page, id: string): Promise<any> {
  const t = await today(page);
  const m = t.missions.find((x: any) => x.id === id);
  expect(m, `${id} in ${JSON.stringify(t.missions)}`).toBeTruthy();
  return m;
}

/** Opens "Nhiệm vụ hằng ngày" on S26 and returns the row of mission `id`. */
export async function openPanel(page: Page) {
  const panel = page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' });
  if (!(await panel.isVisible().catch(() => false))) await page.getByRole('button', { name: /^Nhiệm vụ/ }).click();
  await expect(panel).toBeVisible();
  return panel;
}
export const row = (page: Page, id: string) => page.locator(`[data-mission="${id}"]`);
