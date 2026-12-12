import { expect, test } from '@playwright/test';
import { type Page } from '@playwright/test';
import { answerUi, btn, closeOpened, evidence, key, makeWords, newHv, nextUi, openS25, placeBet, quizState, setWallet, stepChip, words } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 360_000 });
test.use({ actionTimeout: 20_000 });

async function playRound(page: Page, sound: boolean) {
  await openS25(page);
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  const s = page.getByRole('button', { name: 'Âm thanh' }).first();
  if ((await s.getAttribute('aria-pressed')) !== String(sound)) await s.click();
  await expect(s).toHaveAttribute('aria-pressed', String(sound));
  for (let k = 0; k < 8; k++) await btn(page, 'Tiếp').click();
  await placeBet(page, 10);
  const bars: string[] = [];
  for (let i = 0; i < 20; i++) {
    await expect.poll(async () => (await quizState(page)).remainingMs, { timeout: 10_000 }).not.toBeNull();
    bars.push((await page.locator('.quiz-bar').innerText()).replace(/\s+/g, ' ').trim());
    await answerUi(page, true);
    if (i < 19) await nextUi(page);
  }
  return { bars, types: (await key(page)).questions };
}

test('[018:AC-5.4] TC-036 Âm thanh tắt: không câu nghe; từ không có âm thanh không bao giờ ở dạng nghe', async () => {
  const h = await newHv({ vocab: false, balance: 100 });
  await words(h.gvPage, makeWords(1, 30, { audio: true }), true);
  const one = await playRound(h.page, false);
  expect(one.types.filter((q) => q.type === 'listenToHanzi')).toHaveLength(0);
  expect(one.bars.filter((b) => b.startsWith('Nghe và chọn chữ Hán'))).toHaveLength(0);
  await evidence(h.page, 'TC-036', 1);
  // step 2: sound on, 10 of the 30 words without audio
  const list = makeWords(1, 30, { audio: (i) => i >= 10, tag: 'x' });
  await words(h.gvPage, list, true);
  await setWallet(h.page, 100);
  const two = await playRound(h.page, true);
  const silent = new Set(list.filter((w) => !w.audio).map((w) => w.hanzi));
  const listen = two.types.filter((q) => q.type === 'listenToHanzi');
  console.log('listen questions', listen.length, 'silent words asked', two.types.filter((q) => silent.has(q.hanzi)).length);
  expect(listen.filter((q) => silent.has(q.hanzi))).toHaveLength(0);
  await evidence(h.page, 'TC-036', 2);
});
