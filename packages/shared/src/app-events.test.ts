import { describe, expect, it } from 'vitest';
import { appEventSchema } from './app-events.js';

// 025 NFR-8: launch mode, platform, version and install outcomes are counted with no personal data.
describe('appEventSchema (025 NFR-8)', () => {
  it('accepts a launch with mode, platform and version', () => {
    const e = {
      kind: 'launch',
      mode: 'standalone',
      platform: 'android',
      version: '2026-12-04T10:00',
    };
    expect(appEventSchema.parse(e)).toEqual(e);
  });

  it('accepts install prompt outcomes and the iOS guide', () => {
    for (const outcome of ['accepted', 'dismissed', 'failed']) {
      expect(
        appEventSchema.safeParse({
          kind: 'install-prompt',
          outcome,
          platform: 'windows',
          version: '1',
        }).success,
      ).toBe(true);
    }
    expect(
      appEventSchema.safeParse({ kind: 'ios-guide', platform: 'ios', version: '1' }).success,
    ).toBe(true);
  });

  it('refuses unknown fields so no free text (names, emails) can be logged', () => {
    const r = appEventSchema.safeParse({
      kind: 'launch',
      mode: 'browser',
      platform: 'windows',
      version: '1',
      email: 'a@b.c',
    });
    expect(r.success).toBe(false);
  });

  it('refuses unknown kinds, modes, platforms and odd versions', () => {
    expect(appEventSchema.safeParse({ kind: 'x', platform: 'ios', version: '1' }).success).toBe(
      false,
    );
    expect(
      appEventSchema.safeParse({ kind: 'launch', mode: 'tv', platform: 'ios', version: '1' })
        .success,
    ).toBe(false);
    expect(
      appEventSchema.safeParse({ kind: 'launch', mode: 'browser', platform: 'beos', version: '1' })
        .success,
    ).toBe(false);
    expect(
      appEventSchema.safeParse({ kind: 'ios-guide', platform: 'ios', version: 'Nguyễn Văn A' })
        .success,
    ).toBe(false);
    expect(
      appEventSchema.safeParse({ kind: 'ios-guide', platform: 'ios', version: 'x'.repeat(41) })
        .success,
    ).toBe(false);
  });
});
