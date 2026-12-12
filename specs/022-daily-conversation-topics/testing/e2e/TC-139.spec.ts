/* eslint-disable @typescript-eslint/no-explicit-any */
import { execSync } from 'node:child_process';
import { MongoClient, ObjectId } from 'mongodb';
import { expect, test } from '@playwright/test';
import { DESKTOP, api, call, closeOpened, gvPage, newHv, stagesViaApi } from './helpers';

test.afterEach(closeOpened);

/** The MongoDB the hermetic API on SAT_QA_PORT is connected to (Windows netstat: the API process's connection). */
function mongoUri(): string {
  const port = process.env['SAT_QA_PORT'] ?? '4173';
  const net = execSync('netstat -ano', { encoding: 'utf8' }).split(/\r?\n/);
  const pid = net.find((l) => new RegExp(`:${port}\\s.*LISTENING`).test(l))!.trim().split(/\s+/).pop();
  const conns = net.filter((l) => /ESTABLISHED/.test(l) && l.trim().split(/\s+/).pop() === pid).map((l) => l.trim().split(/\s+/)[2]!);
  const listening = new Set(net.filter((l) => /LISTENING/.test(l)).map((l) => l.trim().split(/\s+/)[1]));
  const remote = conns.find((r) => r.startsWith('127.0.0.1:') && listening.has(r) && r !== `127.0.0.1:${port}`);
  return `mongodb://${remote}/sat-e2e`;
}

test('[022:AC-12.4] TC-139 a deleted HV: progress unreachable at once, conversation_story purged within 24 h', async ({ browser }) => {
  test.setTimeout(120_000);
  const hv = await newHv(browser, { viewport: DESKTOP });
  await stagesViaApi(hv.page, 'nha-hang', 2);
  await stagesViaApi(hv.page, 'khach-san', 1);
  const client = new MongoClient(mongoUri());
  await client.connect();
  const col = client.db().collection('conversation_story');
  const before = await col.countDocuments({ userId: new ObjectId(hv.id) });
  console.log('[TC-139] story documents before', before);
  expect(before).toBeGreaterThan(0);
  const gv = await gvPage(browser);
  const del = await call(gv.page, 'DELETE', `/api/students/${hv.id}`);
  expect(del.status).toBeLessThan(300);
  // not reachable at once
  expect((await call(hv.page, 'GET', '/api/conversation/story?topic=nha-hang')).status).toBe(401);
  expect((await call(hv.page, 'POST', '/api/dev/session', { role: 'HV', userId: hv.id })).status).toBeGreaterThanOrEqual(400);
  // 24 h later (dev clock)
  try {
    await api(gv.page, 'POST', '/api/dev/clock', { advanceMs: 24 * 3600_000 + 60_000 });
    await gv.page.waitForTimeout(1000);
    const after = await col.countDocuments({ userId: new ObjectId(hv.id) });
    console.log('[TC-139] story documents after 24 h', after);
    expect(after).toBe(0);
  } finally {
    await call(gv.page, 'DELETE', '/api/dev/clock');
    await client.close();
  }
});
