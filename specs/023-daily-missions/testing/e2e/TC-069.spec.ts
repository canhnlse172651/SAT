import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, mission, newHv, openMap, openPanel, preset, row, village } from './helpers';

test.afterEach(closeOpened);

// V26-96: the 3D map only — an old place mission is recorded when the chibi arrives, never when "Đi tới" is chosen (AC-13.6).
for (const [place, label] of [
  ['bridge', 'Dạo qua cầu gỗ'],
  ['gazebo', 'Nghỉ chân ở chòi nghỉ mát'],
] as const) {
  test(`[023:AC-13.6] [023:AC-3.7] TC-069 3D: "Đi tới" of the old mission "${label}" counts only when the chibi arrives (${place})`, async ({ browser }) => {
    test.setTimeout(150_000);
    const { page } = await newHv(browser, { viewport: DESKTOP });
    await preset(page, [place, 'temple', 'run-1']);
    await openMap(page);
    await openPanel(page);
    await row(page, place).getByRole('button', { name: 'Đi tới' }).click();
    await expect(page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' })).toHaveCount(0);
    // 1. while walking (goal ≠ null): still 0/1, no "Bạn đã tới …" line
    await expect.poll(async () => (await village(page)).goal, { timeout: 10_000 }).not.toBeNull();
    const walking = await mission(page, place);
    console.log(place, 'while walking', JSON.stringify(walking), 'goal', JSON.stringify((await village(page)).goal));
    expect(walking).toMatchObject({ progress: 0, target: 1, state: 'doing' });
    expect((await village(page)).goal).not.toBeNull();
    await expect(page.getByText(/^Bạn đã tới /)).toHaveCount(0);
    await evidence(page, 'TC-069', `${place}-walking`);
    // 2. arrival: 1/1 done at once
    await expect.poll(async () => (await village(page)).goal, { timeout: 90_000 }).toBeNull();
    const t0 = Date.now();
    await expect.poll(async () => (await mission(page, place)).state, { timeout: 3000 }).toBe('done');
    console.log(place, 'done', Date.now() - t0, 'ms after the walk ended');
    expect(await mission(page, place)).toMatchObject({ progress: 1, target: 1 });
    await expect(page.getByText(/^Bạn đã tới /)).toHaveCount(0);
    await evidence(page, 'TC-069', place);
  });
}
