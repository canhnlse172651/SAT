import { expect, test } from '@playwright/test';
import { S25, apiBet, apiNext, apiPlay, closeOpened, evidence, mcBubble, newHv, passwordOf, quizState, signInA01, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-1.4] TC-005 Hết phiên giữa lượt: đăng nhập lại mở đúng câu 3 đang diễn ra', async () => {
  const h = await newHv({ balance: 100 });
  const r = await apiBet(h.page, 10);
  expect(r.status).toBe(201);
  const id = r.body.roundId;
  await apiPlay(h.page, id, 0, true);
  await apiNext(h.page, id);
  await apiPlay(h.page, id, 1, true);
  await apiNext(h.page, id);
  const pw = await passwordOf(h.gvPage, h.email);
  await h.ctx.clearCookies({ name: 'sat_sid' });
  await h.page.goto(S25);
  await expect(h.page).toHaveURL(/\/dang-nhap\?returnTo=/, { timeout: 20_000 });
  await signInA01(h.page, h.email, pw);
  await expect(h.page).toHaveURL(new RegExp(`${S25}$`), { timeout: 20_000 });
  await expect(h.page.getByText('Câu 3/20')).toBeVisible({ timeout: 20_000 });
  await expect(stepChip(h.page)).toHaveCount(0);
  const s = await quizState(h.page);
  expect(s.panel).toBe('question');
  expect(s.i).toBe(2);
  await expect(mcBubble(h.page)).toHaveText('Chào mừng bạn quay lại! Chúng ta tiếp tục nhé.');
  await evidence(h.page, 'TC-005', 1);
});
