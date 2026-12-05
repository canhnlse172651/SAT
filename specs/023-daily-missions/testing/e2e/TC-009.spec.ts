import { expect, test } from '@playwright/test';
import { closeOpened, newHv, today, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-2.3] TC-009 balance 9 → "temple-pray" + "run-1"; balance 99 → "temple", never "lucky"', async ({ browser }) => {
  test.setTimeout(600_000);
  const at9: string[][] = [];
  const at99: string[][] = [];
  for (const [balance, out] of [[9, at9], [99, at99]] as const) {
    for (let i = 0; i < 20; i++) {
      const hv = await newHv(browser);
      await wallet(hv.page, balance, 0);
      out.push((await today(hv.page)).missions.map((m: { id: string }) => m.id));
      await hv.ctx.close();
    }
  }
  console.log('9 xu:', at9.map((s) => s.join(',')).join(' | '));
  console.log('99 xu:', at99.map((s) => s.join(',')).join(' | '));
  for (const s of at9) {
    expect(s[1], s.join(',')).toBe('temple-pray');
    expect(s[2], s.join(',')).toBe('run-1');
  }
  for (const s of at99) expect(s[1], s.join(',')).toBe('temple');
});
