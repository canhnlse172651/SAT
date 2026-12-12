import { describe, expect, it } from 'vitest';
import { clientEventSchema, SCENE3D_FAILURES } from './client-events.js';

// V26-99 P3-3: when a Giải trí screen shows "Không tải được hình 3D", the reason and the device class are logged — no PII.
describe('clientEventSchema (V26-99 P3-3)', () => {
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

  it('accepts a 3D error with screen, reason and device class', () => {
    expect(clientEventSchema.parse(event)).toEqual(event);
    for (const reason of SCENE3D_FAILURES)
      expect(clientEventSchema.safeParse({ ...event, reason }).success).toBe(true);
    expect(
      clientEventSchema.safeParse({ ...event, dpr: 1.25, ua: 'Chrome Windows 131' }).success,
    ).toBe(true);
  });

  it('knows the four reasons', () => {
    expect(SCENE3D_FAILURES).toEqual(['noWebGL', 'chunk', 'contextLost', 'init']);
  });

  it('refuses unknown fields, kinds and reasons', () => {
    expect(clientEventSchema.safeParse({ ...event, email: 'a@b.c' }).success).toBe(false);
    expect(clientEventSchema.safeParse({ ...event, kind: 'x' }).success).toBe(false);
    expect(clientEventSchema.safeParse({ ...event, reason: 'oops' }).success).toBe(false);
    expect(clientEventSchema.safeParse({ ...event, ua: undefined }).success).toBe(false);
  });

  it('refuses a screen that is not a screen id', () => {
    for (const screen of ['', 's26', 'S2', 'Nguyễn', 'S26 x', 'S1234'])
      expect(clientEventSchema.safeParse({ ...event, screen }).success).toBe(false);
  });

  it('refuses a full user agent or free text in ua', () => {
    const full =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
    for (const ua of [full, '', 'Nguyễn Văn A', 'a@b.c', 'x'.repeat(41)])
      expect(clientEventSchema.safeParse({ ...event, ua }).success).toBe(false);
  });

  it('refuses sizes and ratios out of range', () => {
    expect(clientEventSchema.safeParse({ ...event, dpr: 0 }).success).toBe(false);
    expect(clientEventSchema.safeParse({ ...event, dpr: 20 }).success).toBe(false);
    expect(clientEventSchema.safeParse({ ...event, width: -1 }).success).toBe(false);
    expect(clientEventSchema.safeParse({ ...event, width: 1.5 }).success).toBe(false);
    expect(clientEventSchema.safeParse({ ...event, height: 100_000 }).success).toBe(false);
    expect(clientEventSchema.safeParse({ ...event, coarse: 'yes' }).success).toBe(false);
  });
});
