import { STORE_PATH } from '@sat/shared';
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NOT_FOUND_PATH } from '../lib/home-path';
import { renderRoutes } from '../test/render';
import { stubFetch } from '../test/stub-fetch';
import { ShellHeaderExtra } from './shell-header';
import { useShellFocus } from './shell-focus';
import { usePwaStore } from '../features/pwa/pwa-store';
import { StudentShell } from './StudentShell';
import { TeacherShell } from './TeacherShell';

const prefetch = vi.hoisted(() => ({ giaiTri: vi.fn() }));
vi.mock('../app/screen-pages', async (orig) => ({
  ...(await orig<object>()),
  prefetchGiaiTri: prefetch.giaiTri,
}));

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

describe('017 V26-105: no cart icon "Cửa hàng" in the HV header', () => {
  const open = (route: string, el = page) =>
    renderRoutes([{ element: <StudentShell />, children: [{ path: '*', element: el }] }], {
      route,
      session: { role: 'HV' },
    });

  it('[017:AC-17.1] shows no cart icon or "Cửa hàng" control in the header of S01 and S13', async () => {
    for (const route of ['/hv', '/tu-hoc']) {
      open(route);
      const header = await screen.findByRole('banner');
      expect(within(header).queryByRole('link', { name: 'Cửa hàng' })).toBeNull();
      expect(within(header).queryByRole('button', { name: 'Cửa hàng' })).toBeNull();
      expect(header.querySelector(`a[href="${STORE_PATH}"]`)).toBeNull();
      // the page's header content and the screen name stay in the bar
      expect(within(header).getByText('Kiểm tra Bài 1')).toBeInTheDocument();
      cleanup();
    }
  });

  it('[017:AC-17.5] has no cart icon while a page asks for focus (S23, S08 exam, S24)', async () => {
    open('/tu-hoc/tro-choi/luot-choi', <FocusPage on />);
    expect(await screen.findByText('Màn thi')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Cửa hàng' })).toBeNull();
  });

  it('[017:AC-17.5] has no cart icon on A05', async () => {
    open(NOT_FOUND_PATH);
    expect(await screen.findByRole('banner')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Cửa hàng' })).toBeNull();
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

const outbox = vi.hoisted(() => ({ stop: vi.fn(), start: vi.fn() }));
vi.mock('../features/game/outbox', () => ({
  startOutbox: (userId: string) => {
    outbox.start(userId);
    return outbox.stop;
  },
}));

describe('017 game result outbox', () => {
  afterEach(() => {
    outbox.start.mockClear();
    outbox.stop.mockClear();
    vi.unstubAllGlobals();
  });

  it('[017:AC-7.7] starts the outbox of the signed-in HV once per session', async () => {
    stubFetch({ 'GET /api/me/profile/notice': { body: { removedNotice: null } } });
    const { router } = renderRoutes(
      [{ element: <StudentShell />, children: [{ path: '*', element: page }] }],
      { route: '/hv', session: { role: 'HV' } },
    );
    await vi.waitFor(() => expect(outbox.start).toHaveBeenCalledWith('u1'));
    await router.navigate('/hv/ho-so');
    await screen.findByRole('navigation', { name: 'Thanh tab' });
    expect(outbox.start).toHaveBeenCalledTimes(1);
  });

  it('[017:AC-7.7] does not start it without a signed-in HV', async () => {
    stubFetch({});
    renderRoutes([{ path: '*', element: page }], { route: '/x', session: { role: 'GV' } });
    await screen.findByText('Nội dung trang');
    expect(outbox.start).not.toHaveBeenCalled();
  });
});

describe('019 tab "Giải trí"', () => {
  it('[019:AC-1.1] lists "Giải trí" after "Bài thi" ("Tự học" is not in release 2026-12, D-REL-1), linking to S26', async () => {
    renderRoutes(
      [{ element: <StudentShell />, children: [{ path: '*', element: <p>Trang</p> }] }],
      {
        route: '/hv',
        session: { role: 'HV', displayName: 'Minh' },
      },
    );
    const nav = await screen.findByRole('navigation', { name: 'Thanh tab' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((l) => l.textContent)).toEqual([
      'Lớp của tôi',
      'Bài thi',
      'Giải trí',
      'Xếp hạng',
      'Tài khoản',
    ]);
    expect(within(nav).getByRole('link', { name: 'Giải trí' })).toHaveAttribute(
      'href',
      '/giai-tri',
    );
  });

  it('[019:AC-1.4] never shows "Giải trí" in the GV shell', async () => {
    renderRoutes(
      [{ element: <TeacherShell />, children: [{ path: '*', element: <p>Trang GV</p> }] }],
      {
        route: '/gv',
        session: { role: 'GV', displayName: 'Cô Lan' },
      },
    );
    expect(await screen.findByText('Trang GV')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Giải trí' })).toBeNull();
    expect(screen.queryByText('Giải trí')).toBeNull();
  });
});

/** A browser install offer as Chrome / Edge send it (025 REQ-3); `prompt` and `userChoice` are the parts SAT uses. */
function offerInstall() {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompt: vi.fn(async () => {}),
    userChoice: Promise.resolve({ outcome: 'dismissed' as const, platform: 'web' }),
  });
  usePwaStore.getState().offer(event);
  return event;
}

function standaloneWindow() {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query === '(display-mode: standalone)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

describe('025 REQ-2: "Cài ứng dụng" button', () => {
  afterEach(() => {
    usePwaStore.setState({ prompt: null, guideOpen: false });
    vi.unstubAllGlobals();
  });

  const hv = (route = '/hv') =>
    renderRoutes(
      [{ element: <StudentShell />, children: [{ path: '*', element: <p>Trang HV</p> }] }],
      {
        route,
        session: { role: 'HV', displayName: 'Minh' },
      },
    );
  const gv = () =>
    renderRoutes(
      [{ element: <TeacherShell />, children: [{ path: '*', element: <p>Trang GV</p> }] }],
      {
        route: '/gv',
        session: { role: 'GV', displayName: 'Cô Lan' },
      },
    );

  it('HV: is the rightmost button of the header when the browser offers installing (AC-2.2, V26-105)', async () => {
    offerInstall();
    hv();
    const header = await screen.findByRole('banner');
    const install = within(header).getByRole('button', { name: 'Cài ứng dụng' });
    expect(install).toHaveAttribute('title', 'Cài ứng dụng');
    expect(within(header).queryByRole('link', { name: 'Cửa hàng' })).toBeNull();
    expect(header.lastElementChild).toBe(install);
  });

  it('GV: sits at the foot of the sidebar, right above the GV name, with its label (AC-2.1)', async () => {
    offerInstall();
    gv();
    const install = await screen.findByRole('button', { name: 'Cài ứng dụng' });
    expect(install).toHaveTextContent('Cài ứng dụng');
    const name = screen.getAllByText('Cô Lan')[0]!;
    expect(install.closest('aside')).not.toBeNull();
    expect(install.compareDocumentPosition(name) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('is absent when the browser does not offer installing on a non-iOS device (AC-2.4)', async () => {
    hv();
    expect(await screen.findByRole('banner')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cài ứng dụng' })).toBeNull();
    cleanup();
    gv();
    expect(await screen.findByText('Trang GV')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cài ứng dụng' })).toBeNull();
  });

  it('is absent while running as the installed app (AC-2.3)', async () => {
    standaloneWindow();
    offerInstall();
    hv();
    expect(await screen.findByRole('banner')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cài ứng dụng' })).toBeNull();
    cleanup();
    gv();
    expect(await screen.findByText('Trang GV')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cài ứng dụng' })).toBeNull();
  });

  it('is absent in focus mode (full-window screens, AC-2.5)', async () => {
    offerInstall();
    renderRoutes(
      [{ element: <StudentShell />, children: [{ path: '*', element: <FocusPage on /> }] }],
      { route: '/giai-tri', session: { role: 'HV' } },
    );
    expect(await screen.findByText('Màn thi')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cài ứng dụng' })).toBeNull();
  });
});

describe('025 AC-8.4 / AC-8.7: header "Quay lại" while running as the installed app', () => {
  afterEach(() => vi.unstubAllGlobals());

  const hv = (route: string) =>
    renderRoutes(
      [{ element: <StudentShell />, children: [{ path: '*', element: <p>Trang HV</p> }] }],
      { route, session: { role: 'HV' } },
    );
  const gv = (route: string) =>
    renderRoutes(
      [{ element: <TeacherShell />, children: [{ path: '*', element: <p>Trang GV</p> }] }],
      { route, session: { role: 'GV' } },
    );

  it('HV: shown on a screen that is not a tab, and opens its parent screen when opened directly', async () => {
    standaloneWindow();
    const { router } = hv('/hv/lop/abc');
    const back = await screen.findByRole('button', { name: 'Quay lại' });
    expect(within(screen.getByRole('banner')).getByRole('button', { name: 'Quay lại' })).toBe(back);
    back.click();
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/hv'));
  });

  it('HV: not on the tab screens nor on screens with their own way back (S05)', async () => {
    standaloneWindow();
    hv('/hv');
    expect(await screen.findByRole('banner')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Quay lại' })).toBeNull();
    cleanup();
    hv('/hv/lop/abc/bai-tap/s1');
    expect(await screen.findByRole('banner')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Quay lại' })).toBeNull();
  });

  it('GV: shown in the top bar of a detail screen, back to the list (T04 → T02)', async () => {
    standaloneWindow();
    const { router } = gv('/gv/lop-hoc/abc');
    const back = await screen.findByRole('button', { name: 'Quay lại' });
    back.click();
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/gv/lop-hoc'));
  });

  it('never in a browser tab (AC-8.7)', async () => {
    hv('/hv/lop/abc');
    expect(await screen.findByRole('banner')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Quay lại' })).toBeNull();
    cleanup();
    gv('/gv/lop-hoc/abc');
    expect(await screen.findByText('Trang GV')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Quay lại' })).toBeNull();
  });
});

describe('V26-99 P1-6: the Giải trí map is fetched ahead', () => {
  const open = (route: string) =>
    renderRoutes([{ element: <StudentShell />, children: [{ path: '*', element: page }] }], {
      route,
      session: { role: 'HV' },
    });
  afterEach(() => prefetch.giaiTri.mockReset());

  it('when the HV points at, touches or focuses the "Giải trí" tab', async () => {
    open('/hv');
    const tab = await screen.findByRole('link', { name: 'Giải trí' });
    expect(prefetch.giaiTri).not.toHaveBeenCalled();
    fireEvent.pointerEnter(tab);
    fireEvent.touchStart(tab);
    fireEvent.focus(tab);
    expect(prefetch.giaiTri).toHaveBeenCalledTimes(3);
    expect(prefetch.giaiTri).toHaveBeenCalledWith({ now: true });
  });

  it('when idle on S13 (Tự học), never on S01 (025 AC-6.6: no 3D at start-up)', async () => {
    open('/hv');
    await screen.findByRole('banner');
    expect(prefetch.giaiTri).not.toHaveBeenCalled();
    cleanup();
    open('/tu-hoc');
    await screen.findByRole('banner');
    expect(prefetch.giaiTri).toHaveBeenCalledWith();
  });
});
