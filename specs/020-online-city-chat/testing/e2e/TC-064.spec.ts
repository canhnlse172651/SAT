import { expect, test } from '@playwright/test';
import { api, city, closeOpened, rawEvents, rawJoin } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-10.1] TC-064 every stream event and answer an HV gets carries only HVs, names, positions, busy and messages of its own workspace', async ({ browser }) => {
  test.setTimeout(240_000);
  const w1 = await city(browser, ['W1 Một', 'W1 Hai', 'W1 Ba']);
  const w2 = await city(browser, ['W2 Một', 'W2 Hai', 'W2 Ba']);
  const all = [...w1.hvs, ...w2.hvs];
  const cids = [];
  for (const hv of all) cids.push(await rawJoin(hv));
  // traffic: a move, a channel message and an invitation in each workspace
  for (let i = 0; i < all.length; i++) {
    await api(all[i]!.page, 'POST', '/api/city/move', { cid: cids[i], to: { x: i, z: 4 } });
    await api(all[i]!.page, 'POST', '/api/city/channel', { cid: cids[i], text: `Tin của ${all[i]!.name}` });
  }
  await api(all[0]!.page, 'POST', '/api/city/invites', { cid: cids[0], to: all[1]!.id });
  await api(all[3]!.page, 'POST', '/api/city/invites', { cid: cids[3], to: all[4]!.id });
  await all[0]!.page.waitForTimeout(2000);
  for (const [ws, other] of [[w1.hvs, w2.hvs], [w2.hvs, w1.hvs]] as const) {
    for (const hv of ws) {
      const blob = JSON.stringify(await rawEvents(hv.page)) + JSON.stringify(await api(hv.page, 'GET', '/api/city/channel')) + JSON.stringify(await api(hv.page, 'GET', '/api/city/me'));
      for (const o of other) {
        expect(blob, `${hv.name} sees ${o.name}`).not.toContain(o.id);
        expect(blob).not.toContain(o.name);
      }
      for (const mate of ws) if (mate.id !== hv.id) expect(blob, `${hv.name} sees ${mate.name}`).toContain(mate.id);
    }
  }
});
