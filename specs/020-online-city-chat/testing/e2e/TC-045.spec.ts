import { expect, test } from '@playwright/test';
import { chatInput, city, closeOpened, openCity, rawClient, rawEvents, startChat } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-7.4] TC-045 a third HV\'s stream carries no private content, bubble or partner identity — only "busy" for A and B', async ({ browser }) => {
  test.setTimeout(150_000);
  const { hvs: [a, b, c] } = await city(browser, ['Trần An', 'Lê Bích', 'Phạm Cường']);
  await openCity(a!.page);
  await openCity(b!.page);
  await rawClient(c!.page);
  await startChat(a!, b!);
  const words = ['bí mật một', 'bí mật hai', 'bí mật ba', 'bí mật bốn', 'bí mật năm'];
  for (let i = 0; i < 5; i++) {
    const [from, other] = i % 2 ? [b!, 'Trần An'] : [a!, 'Lê Bích'];
    await chatInput(from.page, other).fill(words[i]!);
    await chatInput(from.page, other).press('Enter');
    await from.page.waitForTimeout(1150);
  }
  const ev = await rawEvents(c!.page);
  const raw = JSON.stringify(ev);
  for (const w of words) expect(raw).not.toContain(w);
  const types = new Set(ev.map((e) => e.type));
  for (const t of ['chatOpen', 'chatMessage', 'chatClosed', 'invite', 'inviteClosed']) expect(types.has(t), t).toBe(false);
  const busy = ev.filter((e) => e.type === 'busy');
  expect([...new Set(busy.filter((e) => e.busy).map((e) => e.id))].sort()).toEqual([a!.id, b!.id].sort());
  for (const e of busy) expect(Object.keys(e).sort()).toEqual(['busy', 'id', 'type']);
  console.log('TC-045 types', [...types].join(','));
});
