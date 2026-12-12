import { describe, expect, it } from 'vitest';
import { afterSignIn } from './return-to';

describe('afterSignIn — back to the screen that asked for sign-in', () => {
  it.each([
    '/hv',
    '/tu-hoc/cua-hang',
    // 019 TC-006, 020 TC-065, 021 TC-003, 022 TC-003, 023 TC-004, 024 TC-003: every Giải trí screen
    '/giai-tri',
    '/giai-tri/chay-cung-chibi',
    '/giai-tri/so-may-man',
    '/giai-tri/nha-hang',
    '/giai-tri/giao-tiep/khach-san',
    '/giai-tri/chua',
    '/giai-tri?x=1',
  ])('HV returns to %s', (path) => {
    expect(afterSignIn('HV', path)).toBe(path);
  });

  it.each([
    '/gv',
    '/gv/lop-hoc',
    '//evil.example/giai-tri',
    'https://evil.example',
    '/giai-trixyz',
    null,
  ])('HV goes home for %s', (path) => {
    expect(afterSignIn('HV', path)).toBe('/hv');
  });

  it('GV never lands on an HV screen', () => {
    expect(afterSignIn('GV', '/giai-tri')).toBe('/gv');
    expect(afterSignIn('GV', '/gv/lop-hoc')).toBe('/gv/lop-hoc');
  });
});
