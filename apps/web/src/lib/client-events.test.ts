import { clientEventSchema } from '@sat/shared';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { stubFetch } from '../test/stub-fetch';
import { reportClientEvent, scene3dErrorEvent, shortUserAgent } from './client-events';

// V26-99 P3-3: the 3D error screen reports its reason and the device class — never the full user agent.
describe('shortUserAgent', () => {
  const cases: [string, string][] = [
    [
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
      'Safari iOS 17',
    ],
    [
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1',
      'Chrome iOS 131',
    ],
    [
      'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36',
      'Samsung Android 25',
    ],
    [
      'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
      'Chrome Android 131',
    ],
    [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.2903.70',
      'Edge Windows 131',
    ],
    [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      'Chrome Windows 131',
    ],
    [
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 14.5; rv:133.0) Gecko/20100101 Firefox/133.0',
      'Firefox macOS 133',
    ],
    [
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
      'Safari macOS 17',
    ],
    ['Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0', 'Firefox Linux 128'],
    ['', 'Other'],
    ['curl/8.0 <script>', 'Other'],
  ];
  it.each(cases)('%s → %s', (ua, short) => {
    expect(shortUserAgent(ua)).toBe(short);
  });

  it('always fits the shared schema (short, plain ASCII)', () => {
    for (const [ua] of cases) expect(shortUserAgent(ua)).toMatch(/^[A-Za-z0-9 .]{1,40}$/);
  });
});

describe('scene3dErrorEvent', () => {
  it('builds a valid event from the window: screen, reason, pixel ratio, size, touch, short browser', () => {
    const e = scene3dErrorEvent('S26', 'contextLost', {
      dpr: 2.625,
      width: 411.5,
      height: 914,
      coarse: true,
      ua: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
    });
    expect(e).toEqual({
      kind: 'scene3dError',
      screen: 'S26',
      reason: 'contextLost',
      dpr: 2.625,
      width: 412,
      height: 914,
      coarse: true,
      ua: 'Chrome Android 131',
    });
    expect(clientEventSchema.safeParse(e).success).toBe(true);
  });

  it('reads the real window when no environment is given', () => {
    const e = scene3dErrorEvent('S32', 'chunk');
    expect(clientEventSchema.safeParse(e).success).toBe(true);
    expect(e.screen).toBe('S32');
  });
});

describe('reportClientEvent', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('posts the event to /api/client-events', async () => {
    const fetch = stubFetch({ 'POST /api/client-events': {} });
    await reportClientEvent(scene3dErrorEvent('S26', 'init'));
    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, init] = fetch.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/client-events');
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toMatchObject({
      kind: 'scene3dError',
      screen: 'S26',
      reason: 'init',
    });
  });

  it('never throws (a failed report must not break the error screen)', async () => {
    stubFetch({ 'POST /api/client-events': () => ({ status: 500, body: {} }) });
    await expect(reportClientEvent(scene3dErrorEvent('S26', 'init'))).resolves.toBeUndefined();
    stubFetch({ 'POST /api/client-events': () => ({ status: 401, body: {} }) });
    await expect(reportClientEvent(scene3dErrorEvent('S26', 'init'))).resolves.toBeUndefined();
  });
});
