import { Logger } from '@nestjs/common';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createTestApp, loginAs, type TestApp } from '../../test/index.js';

// V26-99 P3-3: "Không tải được hình 3D" reports its reason and the device class — one log line, nothing stored.
let kit: TestApp;
beforeAll(async () => {
  kit = await createTestApp();
});
afterAll(async () => {
  await kit.close();
});
afterEach(() => {
  vi.restoreAllMocks();
});

const event = {
  kind: 'scene3dError',
  screen: 'S26',
  reason: 'contextLost',
  dpr: 3,
  width: 390,
  height: 844,
  coarse: true,
  ua: 'Safari iOS 17',
};

/** A plain request (not the shared agent: its cookie jar keeps the cookie a 401 clears). */
const post = (cookie?: string) => {
  const req = request(kit.app.getHttpServer()).post('/api/client-events').set('Origin', kit.origin);
  return cookie ? req.set('Cookie', cookie) : req;
};

const linesOf = (spy: { mock: { calls: unknown[][] } }) =>
  spy.mock.calls
    .map((c) => c[0])
    .filter(
      (l: unknown): l is Record<string, unknown> =>
        typeof l === 'object' &&
        l !== null &&
        (l as { action?: unknown }).action === 'client.scene3dError',
    );

describe('POST /api/client-events (V26-99 P3-3)', () => {
  it('204 for an HV and writes one structured log line', async () => {
    const spy = vi.spyOn(Logger.prototype, 'log');
    const { cookie } = await loginAs(kit.app, 'HV');
    const res = await post(cookie).send(event);
    expect(res.status).toBe(204);
    const lines = linesOf(spy);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toEqual({
      action: 'client.scene3dError',
      screen: 'S26',
      reason: 'contextLost',
      dpr: 3,
      width: 390,
      height: 844,
      coarse: true,
      ua: 'Safari iOS 17',
    });
  });

  it('204 for a GV too', async () => {
    const { cookie } = await loginAs(kit.app, 'GV');
    const res = await post(cookie).send({
      ...event,
      screen: 'S32',
      reason: 'chunk',
      coarse: false,
      ua: 'Chrome Windows 131',
    });
    expect(res.status).toBe(204);
  });

  it('400 VALIDATION_ERROR for an invalid event, nothing logged', async () => {
    const spy = vi.spyOn(Logger.prototype, 'log');
    const { cookie } = await loginAs(kit.app, 'HV');
    for (const body of [
      { ...event, reason: 'boom' },
      { ...event, ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)' },
      { ...event, email: 'a@b.c' },
      {},
    ]) {
      const res = await post(cookie).send(body);
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    }
    expect(linesOf(spy)).toHaveLength(0);
  });

  it('401 without a session', async () => {
    const res = await post().send(event);
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('429 RATE_LIMITED after 20 events a minute from one session, again after the minute', async () => {
    const { cookie } = await loginAs(kit.app, 'HV');
    for (let i = 0; i < 20; i++) {
      const ok = await post(cookie).send(event);
      expect(ok.status).toBe(204);
    }
    const refused = await post(cookie).send(event);
    expect(refused.status).toBe(429);
    expect(refused.body.error.code).toBe('RATE_LIMITED');
    // another session is not affected
    const other = await loginAs(kit.app, 'HV');
    const fine = await post(other.cookie).send(event);
    expect(fine.status).toBe(204);
    kit.clock.advance(61_000);
    const again = await post(cookie).send(event);
    expect(again.status).toBe(204);
  });
});
