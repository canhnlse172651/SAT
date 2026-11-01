import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderRoutes } from '../test/render';
import { stubFetch } from '../test/stub-fetch';
import { ShellHeaderExtra } from './shell-header';
import { useShellFocus } from './shell-focus';
import { StudentShell } from './StudentShell';

const page = (
  <>
    <ShellHeaderExtra>
      <span>Kiểm tra Bài 1</span>
    </ShellHeaderExtra>
    <p>Nội dung trang</p>
  </>
);

describe('ShellHeaderExtra (V26-3)', () => {
  it('puts the page’s header content into the HV shell header, after the screen name', async () => {
    renderRoutes([{ element: <StudentShell />, children: [{ path: '*', element: page }] }], {
      route: '/hv/bai-thi/x',
      session: { role: 'HV' },
    });
    const header = await screen.findByRole('banner');
    expect(within(header).getByText('Kiểm tra Bài 1')).toBeInTheDocument();
    expect(within(screen.getByRole('main')).queryByText('Kiểm tra Bài 1')).toBeNull();
    expect(within(screen.getByRole('main')).getByText('Nội dung trang')).toBeInTheDocument();
  });

  it('renders the content in place when there is no HV shell', () => {
    renderRoutes([{ path: '*', element: page }], { route: '/x', session: { role: 'HV' } });
    expect(screen.getByText('Kiểm tra Bài 1')).toBeInTheDocument();
    expect(screen.queryByRole('banner')).toBeNull();
  });
});

function FocusPage({ on }: { on: boolean }) {
  useShellFocus(on);
  return <p>Màn thi</p>;
}

describe('useShellFocus (V26-4, 006 AC-9.6, AC-9.12)', () => {
  const open = (on: boolean) =>
    renderRoutes(
      [{ element: <StudentShell />, children: [{ path: '*', element: <FocusPage on={on} /> }] }],
      { route: '/hv/bai-thi/x', session: { role: 'HV', displayName: 'Minh' } },
    );

  it('leaves only the page: no header, sidebar parts or tab bar while a page asks for focus', async () => {
    open(true);
    expect(await screen.findByText('Màn thi')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Thanh tab' })).toBeNull();
    expect(screen.queryByRole('banner')).toBeNull();
    expect(screen.queryByText('SAT')).toBeNull();
    expect(screen.queryByText('Minh')).toBeNull();
  });

  it('keeps the navigation when the page does not ask for focus', async () => {
    open(false);
    expect(await screen.findByText('Màn thi')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Thanh tab' })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });
});

describe('HV area marker (V26-9)', () => {
  it('marks the document with data-area="hv" while the HV shell is shown, so HV-only page rules also reach portalled dialogs', async () => {
    renderRoutes([{ element: <StudentShell />, children: [{ path: '*', element: page }] }], {
      route: '/hv',
      session: { role: 'HV' },
    });
    expect(await screen.findByText('Nội dung trang')).toBeInTheDocument();
    expect(document.documentElement.dataset['area']).toBe('hv');
    cleanup();
    expect(document.documentElement.dataset['area']).toBeUndefined();
  });
});

describe('011 AC-13.2: a dot on "Tài khoản" while a photo removal is unread', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('shows the dot when the GV removed a photo the HV has not acknowledged', async () => {
    stubFetch({
      'GET /api/me/profile/notice': { body: { removedNotice: { avatar: true, cover: false } } },
    });
    renderRoutes([{ element: <StudentShell />, children: [{ path: '*', element: page }] }], {
      route: '/hv',
      session: { role: 'HV' },
    });
    const nav = await screen.findByRole('navigation', { name: 'Thanh tab' });
    expect(
      await within(nav).findByRole('link', { name: 'Tài khoản (có thông báo mới)' }),
    ).toBeInTheDocument();
  });

  it('shows no dot without a notice', async () => {
    stubFetch({ 'GET /api/me/profile/notice': { body: { removedNotice: null } } });
    renderRoutes([{ element: <StudentShell />, children: [{ path: '*', element: page }] }], {
      route: '/hv',
      session: { role: 'HV' },
    });
    const nav = await screen.findByRole('navigation', { name: 'Thanh tab' });
    expect(await within(nav).findByRole('link', { name: 'Tài khoản' })).toBeInTheDocument();
  });
});
