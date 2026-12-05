import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, newHv, setOption, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-17.1] TC-104 the bubble over the speaker: role, Hanzi, pinyin, "Nghe", "Nghe chậm", "Xem nghĩa"; the right reply over the HV with "Bạn"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, voice: true });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await setOption(page, 'Nghĩa', false);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  const bubble = page.locator('.story-bubble');
  await expect(bubble).toHaveAttribute('data-speaker', 'waiter');
  await expect(bubble.locator('.story-line__who')).toHaveText('Phục vụ');
  await expect(bubble.locator('.story-line__han')).toHaveText('欢迎光临！请问几位？');
  await expect(bubble.locator('.story-line__py')).toHaveText('Huānyíng guānglín! Qǐngwèn jǐ wèi?');
  for (const n of ['Nghe', 'Nghe chậm', 'Xem nghĩa']) await expect(bubble.getByRole('button', { name: n, exact: true })).toBeVisible();
  const above = async (who: string) => {
    const a = await anchors(page);
    const s = (await page.locator('.story-stage').boundingBox())!;
    const b = (await bubble.boundingBox())!;
    const x = a[who].x + s.x;
    const head = a[who].head + s.y;
    expect(x, `${who} x inside the bubble`).toBeGreaterThanOrEqual(b.x - 30);
    expect(x).toBeLessThanOrEqual(b.x + b.width + 30);
    expect(b.y + b.height, `${who}: the bubble above the head`).toBeLessThanOrEqual(head + 30);
  };
  await above('waiter');
  await evidence(page, 'TC-104', 1);
  await page.locator('.conv-option', { hasText: '两位。' }).click({ timeout: 30_000 });
  await expect(bubble).toHaveAttribute('data-speaker', 'you');
  await expect(bubble.locator('.story-line__who')).toHaveText('Bạn');
  await expect(bubble.locator('.story-line__han')).toHaveText('两位。');
  await above('you');
  await evidence(page, 'TC-104', 2);
});
