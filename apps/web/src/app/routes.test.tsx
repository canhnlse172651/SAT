import { screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderRoutes, type RenderOptions } from '../test/render';
import { stubFetch, unauthenticated } from '../test/stub-fetch';
import { createAppRoutes } from './routes';
import { STORE_PATH, WARDROBE_PATH, WARDROBE_QUERY } from '@sat/shared';
import { RELEASE_FALLBACK, SCREENS, UNRELEASED_SCREENS } from './screens';

afterEach(() => {
  vi.unstubAllGlobals();
});

const gv: RenderOptions['session'] = { role: 'GV' };
const hv: RenderOptions['session'] = { role: 'HV', displayName: 'Minh' };

const open = (route: string, session?: RenderOptions['session']) =>
  renderRoutes(createAppRoutes(), { route, session });

describe('route guard (RequireRole)', () => {
  it('[001:AC-16.3] sends a signed-out visitor to A01 with returnTo', async () => {
    stubFetch({ 'GET /api/session': unauthenticated });
    const { router } = open('/gv/lop-hoc?x=1');
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/dang-nhap'));
    expect(router.state.location.search).toBe(`?returnTo=${encodeURIComponent('/gv/lop-hoc?x=1')}`);
  });

  it('[001:AC-20.10] sends an HV opening a teacher screen to S01', async () => {
    const { router } = open('/gv/giao-trinh', hv);
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/hv'));
    // S01 is a real page now (003); the HV shell shows it under the student tab bar.
    expect(await screen.findByRole('navigation', { name: 'Thanh tab' })).toBeInTheDocument();
  });

  it('[001:AC-16.4] sends a GV opening S01–S12 to the GV home (T01, which this release opens as T02)', async () => {
    stubFetch({});
    const { router } = open('/hv/lop/k12', gv);
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/gv/lop-hoc'));
  });

  it('[001:AC-20.4] sends a GV opening S13–S20 to A05', async () => {
    open('/tu-hoc/tu-vung', gv);
    expect(
      await screen.findByRole('heading', { name: 'Không tìm thấy nội dung bạn yêu cầu.' }),
    ).toBeInTheDocument();
  });

  it('[001:AC-20.2] an HV opening S13–S20 passes the guard (this release then sends them to S01)', async () => {
    stubFetch({});
    const { router } = open('/tu-hoc/thi-thu', hv);
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/hv'));
  });

  it('loads the session once and lets a signed-in GV through', async () => {
    const fetchMock = stubFetch({
      'GET /api/session': {
        body: {
          user: { id: 'u1', role: 'GV', displayName: 'Cô Lan' },
          workspace: { id: 'w1', name: 'Lớp cô Lan' },
        },
      },
    });
    open('/gv/tai-khoan');
    expect(await screen.findByRole('main')).toBeInTheDocument();
    const sessionCalls = fetchMock.mock.calls.filter(([url]) =>
      String(url).endsWith('/api/session'),
    );
    expect(sessionCalls).toHaveLength(1);
  });

  it('"/" goes to the role home', async () => {
    const { router } = open('/', hv);
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/hv'));
  });
});

describe('route table', () => {
  it('has unique screen ids and paths', () => {
    expect(new Set(SCREENS.map((s) => s.id)).size).toBe(SCREENS.length);
    expect(new Set(SCREENS.map((s) => s.path)).size).toBe(SCREENS.length);
  });

  it('renders a released screen without a page as a placeholder', async () => {
    const { PlaceholderPage } = await import('../pages/PlaceholderPage');
    renderRoutes([{ path: '/x', element: <PlaceholderPage id="T99" name="Thử" /> }], {
      route: '/x',
    });
    expect(
      await screen.findByRole('heading', { name: 'Đang xây dựng · T99 Thử' }),
    ).toBeInTheDocument();
  });

  it('shows A05 for an unknown URL', async () => {
    open('/khong-co-trang-nay', gv);
    expect(
      await screen.findByRole('heading', { name: 'Không tìm thấy nội dung bạn yêu cầu.' }),
    ).toBeInTheDocument();
  });
});

describe('shells', () => {
  it('TeacherShell lists the sidebar in order, with workspace name, screen name and disabled search', async () => {
    stubFetch({});
    open('/gv/lop-hoc', { role: 'GV', workspaceName: 'Lớp cô Lan' });
    const nav = await screen.findByRole('navigation', { name: 'Điều hướng chính' });
    expect(
      within(nav)
        .getAllByRole('link')
        .map((a) => a.textContent),
    ).toEqual(['Lớp học', 'Giáo trình', 'Bài thi', 'Học viên', 'Kho tự học', 'Tài khoản']);
    expect(within(nav).getByRole('link', { name: 'Lớp học' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByText('Lớp cô Lan')).toBeInTheDocument();
    expect(
      within(screen.getByRole('navigation', { name: 'Vị trí' })).getByText('Lớp học'),
    ).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Tìm kiếm' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Thông báo' })).toBeDisabled();
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('[005:NFR-7] the scrolling content area of TeacherShell is keyboard-focusable (read-only pages like T14)', async () => {
    stubFetch({});
    open('/gv/tai-khoan', { role: 'GV' });
    expect(await screen.findByRole('main')).toHaveAttribute('tabindex', '0');
  });

  it('[019:AC-1.1] StudentShell lists the tab bar in order', async () => {
    open('/hv', hv);
    const nav = await screen.findByRole('navigation', { name: 'Thanh tab' });
    expect(
      within(nav)
        .getAllByRole('link')
        .map((a) => a.textContent),
    ).toEqual(['Lớp của tôi', 'Bài thi', 'Giải trí', 'Xếp hạng', 'Tài khoản']);
    expect(screen.getByRole('heading', { level: 1, name: 'Lớp của tôi' })).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('StudentShell carries the desktop sidebar parts on every HV screen (V26-1): brand, workspace, HV name', async () => {
    stubFetch({});
    for (const route of ['/hv', '/hv/lop/6ae48f299628dbb1ab749655/buoc/6ae48f309628dbb1ab749656']) {
      const { unmount } = open(route, {
        role: 'HV',
        displayName: 'Minh',
        workspaceName: 'Workspace của Cô Lan',
      });
      const shell = (await screen.findByRole('main')).parentElement as HTMLElement;
      expect(shell).toHaveClass('hv-shell');
      expect(within(shell).getByText('SAT')).toBeInTheDocument();
      expect(within(shell).getByText('Workspace của Cô Lan')).toBeInTheDocument();
      expect(within(shell).getByText('Minh')).toBeInTheDocument();
      // One navigation for both layouts: the bottom tab bar on phones is the sidebar menu from 1024 px.
      expect(screen.getAllByRole('navigation', { name: 'Thanh tab' })).toHaveLength(1);
      unmount();
    }
  });
});

describe('401 handling', () => {
  it('[001:AC-16.3] a 401 from any API call clears the session and goes to A01 with returnTo', async () => {
    const { apiRequest } = await import('../lib/api-client');
    const { useSessionStore } = await import('../features/session/session-store');
    stubFetch({ 'GET /api/classes': unauthenticated });
    const { router } = open('/gv/tai-khoan', gv);
    await screen.findByRole('main');

    await expect(apiRequest('/classes')).rejects.toMatchObject({ status: 401 });
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/dang-nhap'));
    expect(router.state.location.search).toBe(`?returnTo=${encodeURIComponent('/gv/tai-khoan')}`);
    expect(useSessionStore.getState().user).toBeNull();
  });

  it('[001:AC-5.4] [001:AC-12.3] the 401 reason reaches A01 as a notice', async () => {
    const { apiRequest } = await import('../lib/api-client');
    const { useSessionStore } = await import('../features/session/session-store');
    stubFetch({
      'GET /api/classes': {
        status: 401,
        body: {
          error: {
            code: 'UNAUTHENTICATED',
            message: 'x',
            details: { reason: 'locked' },
            requestId: 'r',
          },
        },
      },
    });
    const { router } = open('/gv/tai-khoan', gv);
    await screen.findByRole('main');
    await expect(apiRequest('/classes')).rejects.toMatchObject({ status: 401 });
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/dang-nhap'));
    expect(router.state.location.state).toEqual({
      notice: 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ giáo viên của bạn.',
    });
    expect(useSessionStore.getState().reason).toBe('locked');
  });
});

describe('017 routes: S22 / S23 / S24 / T28', () => {
  const byId = (id: string) => SCREENS.find((s) => s.id === id);
  const selfStudy = [
    { id: 'S22', name: 'Trò chơi', path: '/tu-hoc/tro-choi' },
    { id: 'S23', name: 'Lượt chơi', path: '/tu-hoc/tro-choi/luot-choi' },
    { id: 'S24', name: 'Cửa hàng', path: '/tu-hoc/cua-hang' },
  ];

  it('[017:AC-1.3] [017:AC-1.4] SCREENS declares S22, S23, S24 in area selfStudy and T28 in area gv', () => {
    for (const { id, name, path } of selfStudy) {
      expect(byId(id), id).toMatchObject({ id, name, path, area: 'selfStudy' });
    }
    expect(byId('T28')).toMatchObject({
      id: 'T28',
      name: 'Giá Cửa hàng',
      path: '/gv/kho-tu-hoc/gia-cua-hang',
      area: 'gv',
    });
  });

  it('[017:AC-10.3] S24 path is STORE_PATH and S10 path + ? + WARDROBE_QUERY is WARDROBE_PATH', () => {
    expect(byId('S24')?.path).toBe(STORE_PATH);
    expect(`${byId('S10')?.path}?${WARDROBE_QUERY}`).toBe(WARDROBE_PATH);
  });

  for (const { id, name, path } of selfStudy) {
    it(`[017:AC-1.4] sends a GV opening ${id} to A05`, async () => {
      expect(byId(id)).toBeDefined();
      open(path, gv);
      expect(
        await screen.findByRole('heading', { name: 'Không tìm thấy nội dung bạn yêu cầu.' }),
      ).toBeInTheDocument();
    });

    it(`[017:AC-1.3] sends a signed-out visitor on ${id} to A01 with returnTo`, async () => {
      expect(byId(id)).toBeDefined();
      stubFetch({ 'GET /api/session': unauthenticated });
      const { router } = open(path);
      await vi.waitFor(() => expect(router.state.location.pathname).toBe('/dang-nhap'));
      expect(router.state.location.search).toBe(`?returnTo=${encodeURIComponent(path)}`);
    });

    if (id === 'S23') {
      // AC-1.3: S23 opened directly (no run in memory) goes back to S22 — which 019 replaced by S26 (019 AC-3.2)
      it('[017:AC-1.3] [019:AC-3.2] an HV opening S23 directly lands on S26 (S22 is replaced)', async () => {
        stubFetch({});
        const { router } = open(path, hv);
        expect(byId(id)).toBeDefined();
        await vi.waitFor(() => expect(router.state.location.pathname).toBe(byId('S26')?.path));
      });
      continue;
    }
    if (id === 'S22') {
      it('[019:AC-3.2] an HV opening S22 lands on S26 "Giải trí"', async () => {
        stubFetch({});
        const { router } = open(path, hv);
        await vi.waitFor(() => expect(router.state.location.pathname).toBe(byId('S26')?.path));
      });
      continue;
    }
    it(`[017:AC-1.3] lets an HV open ${id} (its page, or the placeholder until built)`, async () => {
      stubFetch({});
      const { router } = open(path, hv);
      expect(byId(id)).toBeDefined();
      // built pages title themselves with the screen name; placeholders read "<id> <name>"
      expect(
        await screen.findByRole('heading', { level: 1, name: new RegExp(`^(?:${id} )?${name}$`) }),
      ).toBeInTheDocument();
      expect(router.state.location.pathname).toBe(path);
    });
  }

  it('[017:AC-15.5] sends an HV opening T28 to S01', async () => {
    expect(byId('T28')).toBeDefined();
    stubFetch({});
    const { router } = open('/gv/kho-tu-hoc/gia-cua-hang', hv);
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/hv'));
    expect(await screen.findByRole('navigation', { name: 'Thanh tab' })).toBeInTheDocument();
  });

  it('[017:AC-15.5] sends a signed-out visitor on T28 to A01 with returnTo', async () => {
    expect(byId('T28')).toBeDefined();
    stubFetch({ 'GET /api/session': unauthenticated });
    const path = '/gv/kho-tu-hoc/gia-cua-hang';
    const { router } = open(path);
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/dang-nhap'));
    expect(router.state.location.search).toBe(`?returnTo=${encodeURIComponent(path)}`);
  });

  it('[017:AC-15.5] [017:AC-14.1] lets a GV open T28 inside Kho tự học', async () => {
    stubFetch({});
    open('/gv/kho-tu-hoc/gia-cua-hang', gv);
    expect(
      await screen.findByRole('heading', { level: 1, name: /^(?:T28 )?Giá Cửa hàng$/ }),
    ).toBeInTheDocument();
  });
});

describe('018 route: S25 "AI là triệu phú"', () => {
  const path = '/tu-hoc/tro-choi/ai-la-trieu-phu';
  const byId = (id: string) => SCREENS.find((s) => s.id === id);

  it('[018:AC-1.2] SCREENS declares S25 in area selfStudy next to S22', () => {
    expect(byId('S25')).toMatchObject({
      id: 'S25',
      name: 'AI là triệu phú',
      path,
      area: 'selfStudy',
    });
  });

  it('[018:AC-1.5] sends a GV opening S25 to A05', async () => {
    open(path, gv);
    expect(
      await screen.findByRole('heading', { name: 'Không tìm thấy nội dung bạn yêu cầu.' }),
    ).toBeInTheDocument();
  });

  it('[018:AC-1.4] sends a signed-out visitor on S25 to A01 with returnTo', async () => {
    stubFetch({ 'GET /api/session': unauthenticated });
    const { router } = open(path);
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/dang-nhap'));
    expect(router.state.location.search).toBe(`?returnTo=${encodeURIComponent(path)}`);
  });

  it('[018:AC-1.3] lets an HV open S25 (its page, or the placeholder until built)', async () => {
    stubFetch({});
    const { router } = open(path, hv);
    expect(
      await screen.findByRole('heading', { level: 1, name: /^(?:S25 )?AI là triệu phú$/ }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(path);
  });
});

describe('019 routes: S26 "Giải trí", S27 "Sảnh chờ"', () => {
  const byId = (id: string) => SCREENS.find((s) => s.id === id);
  const lobby = '/giai-tri/ai-la-trieu-phu';

  it('[019:AC-1.2] SCREENS declares S26 and S27 in area selfStudy', () => {
    expect(byId('S26')).toMatchObject({
      id: 'S26',
      name: 'Giải trí',
      path: '/giai-tri',
      area: 'selfStudy',
    });
    expect(byId('S27')).toMatchObject({
      id: 'S27',
      name: 'Sảnh chờ',
      path: '/giai-tri/:game',
      area: 'selfStudy',
    });
  });

  for (const path of ['/giai-tri', lobby]) {
    it(`[019:AC-2.3] sends a GV opening ${path} to A05`, async () => {
      open(path, gv);
      expect(
        await screen.findByRole('heading', { name: 'Không tìm thấy nội dung bạn yêu cầu.' }),
      ).toBeInTheDocument();
    });

    it(`[019:AC-2.2] sends a signed-out visitor on ${path} to A01 with returnTo`, async () => {
      stubFetch({ 'GET /api/session': unauthenticated });
      const { router } = open(path);
      await vi.waitFor(() => expect(router.state.location.pathname).toBe('/dang-nhap'));
      expect(router.state.location.search).toBe(`?returnTo=${encodeURIComponent(path)}`);
    });
  }

  it('[019:AC-1.2] lets an HV open S26 (its page, or the placeholder until built)', async () => {
    stubFetch({});
    const { router } = open('/giai-tri', hv);
    expect(
      await screen.findByRole('heading', { level: 1, name: /^(?:S26 )?Giải trí$/ }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/giai-tri');
  });

  it('[V26-96] without 3D (no WebGL here) S26 shows the 3D error screen; "Về trang chủ" opens S01', async () => {
    stubFetch({});
    const { router } = open('/giai-tri', hv);
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Không tải được hình 3D' }),
    ).toBeInTheDocument();
    const message = screen.getByText(/Hãy kiểm tra kết nối rồi mở lại sau\./);
    expect(message).toHaveAttribute('role', 'alert');
    expect(document.querySelector('[data-village]')).toBeNull();
    screen.getByRole('button', { name: 'Về trang chủ' }).click();
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/hv'));
  });
});

describe('021 route: S28 "Cửa hàng số may mắn"', () => {
  const path = '/giai-tri/so-may-man';
  const byId = (id: string) => SCREENS.find((s) => s.id === id);

  it('[021:AC-1.1] SCREENS declares S28 in area selfStudy', () => {
    expect(byId('S28')).toMatchObject({
      id: 'S28',
      name: 'Cửa hàng số may mắn',
      path,
      area: 'selfStudy',
    });
  });

  it('[021:AC-1.4] sends a GV opening S28 to A05', async () => {
    open(path, gv);
    expect(
      await screen.findByRole('heading', { name: 'Không tìm thấy nội dung bạn yêu cầu.' }),
    ).toBeInTheDocument();
  });

  it('[021:AC-1.3] sends a signed-out visitor on S28 to A01 with returnTo', async () => {
    stubFetch({ 'GET /api/session': unauthenticated });
    const { router } = open(path);
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/dang-nhap'));
    expect(router.state.location.search).toBe(`?returnTo=${encodeURIComponent(path)}`);
  });

  it('[021:AC-1.1] lets an HV open S28 — its own page, not the S27 lobby of a game', async () => {
    stubFetch({});
    const { router } = open(path, hv);
    expect(
      await screen.findByRole('heading', { level: 1, name: /^(?:S28 )?Cửa hàng số may mắn$/ }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(path);
  });
});

describe('022 routes: S29 topic, S30 scene', () => {
  const byId = (id: string) => SCREENS.find((s) => s.id === id);
  // every topic is a 3D story since 2026-11-30: its S29 address shows S31, its S30 links forward there (V26-61 REQ-27)
  const topic = '/giai-tri/giao-tiep/ngan-hang-buu-dien';
  const scene = '/giai-tri/giao-tiep/ngan-hang-buu-dien/1';

  it('[022:AC-1.1] SCREENS declares S29 and S30 in area selfStudy', () => {
    expect(byId('S29')).toMatchObject({
      id: 'S29',
      name: 'Chủ đề giao tiếp',
      path: '/giai-tri/giao-tiep/:topic',
      area: 'selfStudy',
    });
    expect(byId('S30')).toMatchObject({
      id: 'S30',
      name: 'Tình huống giao tiếp',
      path: '/giai-tri/giao-tiep/:topic/:situation',
      area: 'selfStudy',
    });
  });

  for (const path of [topic, scene]) {
    it(`[022:AC-1.4] sends a GV opening ${path} to A05`, async () => {
      open(path, gv);
      expect(
        await screen.findByRole('heading', { name: 'Không tìm thấy nội dung bạn yêu cầu.' }),
      ).toBeInTheDocument();
    });

    it(`[022:AC-1.3] sends a signed-out visitor on ${path} to A01 with returnTo`, async () => {
      stubFetch({ 'GET /api/session': unauthenticated });
      const { router } = open(path);
      await vi.waitFor(() => expect(router.state.location.pathname).toBe('/dang-nhap'));
      expect(router.state.location.search).toBe(`?returnTo=${encodeURIComponent(path)}`);
    });
  }

  it('[022:AC-27.2] lets an HV open a topic — its S31 story at the S29 address, not the S27 lobby', async () => {
    const { router } = open(topic, hv);
    await vi.waitFor(() => expect(document.querySelector('[data-screen="S31"]')).not.toBeNull());
    expect(router.state.location.pathname).toBe(topic);
  });

  it('[022:AC-27.2] a switched topic (Khách sạn) opens its S31 at the S29 address and from its S30 links', async () => {
    for (const path of ['/giai-tri/giao-tiep/khach-san', '/giai-tri/giao-tiep/khach-san/2']) {
      const { router, unmount } = open(path, hv);
      await vi.waitFor(() => expect(document.querySelector('[data-screen="S31"]')).not.toBeNull());
      expect(router.state.location.pathname).toBe('/giai-tri/giao-tiep/khach-san');
      unmount();
    }
  });
});

describe('022 V26-55 routes: S31 restaurant story', () => {
  const byId = (id: string) => SCREENS.find((s) => s.id === id);
  const story = '/giai-tri/nha-hang';
  const progress = {
    'GET /api/conversation/story': { body: { completed: false, today: 0, best: null, run: null } },
  };

  it('[022:AC-1.1] SCREENS declares S31 in area selfStudy, outside the S30 pattern', () => {
    expect(byId('S31')).toMatchObject({
      id: 'S31',
      name: 'Nhà hàng 3D',
      path: story,
      area: 'selfStudy',
    });
  });

  it('[022:AC-1.4] sends a GV opening S31 to A05', async () => {
    open(story, gv);
    expect(
      await screen.findByRole('heading', { name: 'Không tìm thấy nội dung bạn yêu cầu.' }),
    ).toBeInTheDocument();
  });

  it('[022:AC-1.3] sends a signed-out visitor on S31 to A01 with returnTo', async () => {
    stubFetch({ 'GET /api/session': unauthenticated });
    const { router } = open(story);
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/dang-nhap'));
    expect(router.state.location.search).toBe(`?returnTo=${encodeURIComponent(story)}`);
  });

  it('[022:AC-15.1] lets an HV open S31 with its title', async () => {
    stubFetch(progress);
    const { router } = open(story, hv);
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /^(?:S31 )?(?:Nhà hàng · 餐厅 cāntīng|Nhà hàng 3D)$/,
      }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(story);
  });

  for (const old of [
    '/giai-tri/giao-tiep/nha-hang',
    '/giai-tri/giao-tiep/nha-hang/1',
    '/giai-tri/giao-tiep/nha-hang/3',
  ]) {
    it(`[022:AC-14.2] opens S31 instead of the restaurant's old ${old}`, async () => {
      stubFetch(progress);
      const { router } = open(old, hv);
      await vi.waitFor(() => expect(router.state.location.pathname).toBe(story));
    });
  }
});

describe('024 routes: S32 "Chùa", T29 "Lời cầu nguyện"', () => {
  const s32 = '/giai-tri/chua';
  const t29 = '/gv/kho-tu-hoc/loi-cau-nguyen';
  const byId = (id: string) => SCREENS.find((s) => s.id === id);

  it('[024:AC-1.1] [024:AC-12.1] SCREENS declares S32 in area selfStudy and T29 in area gv', () => {
    expect(byId('S32')).toMatchObject({ id: 'S32', name: 'Chùa', path: s32, area: 'selfStudy' });
    expect(byId('T29')).toMatchObject({
      id: 'T29',
      name: 'Lời cầu nguyện',
      path: t29,
      area: 'gv',
    });
  });

  it('[024:AC-1.4] sends a GV opening S32 to A05', async () => {
    open(s32, gv);
    expect(
      await screen.findByRole('heading', { name: 'Không tìm thấy nội dung bạn yêu cầu.' }),
    ).toBeInTheDocument();
  });

  it('[024:AC-1.3] sends a signed-out visitor on S32 to A01 with returnTo', async () => {
    stubFetch({ 'GET /api/session': unauthenticated });
    const { router } = open(s32);
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/dang-nhap'));
    expect(router.state.location.search).toBe(`?returnTo=${encodeURIComponent(s32)}`);
  });

  it('[024:AC-1.1] lets an HV open S32 — its own page, not the S27 lobby of a game', async () => {
    stubFetch({});
    const { router } = open(s32, hv);
    expect(
      await screen.findByRole('heading', { level: 1, name: /^(?:S32 )?Chùa/ }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(s32);
  });

  it('[024:AC-14.4] sends an HV opening T29 to S01', async () => {
    stubFetch({});
    const { router } = open(t29, hv);
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/hv'));
  });

  it('[024:AC-12.1] lets a GV open T29 inside Kho tự học', async () => {
    stubFetch({});
    open(t29, gv);
    expect(
      await screen.findByRole('heading', { level: 1, name: /^(?:T29 )?Lời cầu nguyện$/ }),
    ).toBeInTheDocument();
  });
});

describe('release 2026-12: modules 009, 010, 012 – 016 are not released (decision D-REL-1)', () => {
  const byId = (id: string) => SCREENS.find((s) => s.id === id);
  const unreleased = ['T01', 'T15', 'T20', 'T23', 'T24', 'T25', 'T26', 'T27'].concat([
    'S13',
    'S14',
    'S15',
    'S16',
    'S17',
    'S18',
    'S19',
    'S20',
  ]);

  it('lists exactly the screens of 009, 010 and 012 – 016, each sent to a released screen of its area', () => {
    expect([...UNRELEASED_SCREENS].sort()).toEqual([...unreleased].sort());
    for (const id of unreleased) {
      const to = byId(RELEASE_FALLBACK[id] ?? '');
      expect(to, id).toBeDefined();
      expect(UNRELEASED_SCREENS.has(to!.id), id).toBe(false);
      expect(to!.area === 'gv', id).toBe(byId(id)!.area === 'gv');
    }
  });

  for (const [from, to] of [
    ['/gv', '/gv/lop-hoc'],
    ['/gv/hoc-vien/6ae48f299628dbb1ab749655', '/gv/hoc-vien'],
    ['/gv/giao-trinh/c1/bai/b1/review-ai', '/gv/giao-trinh/c1/bai/b1'],
    ['/gv/kho-tu-hoc', '/gv/kho-tu-hoc/gia-cua-hang'],
    ['/gv/kho-tu-hoc/tu-vung', '/gv/kho-tu-hoc/gia-cua-hang'],
  ] as const) {
    it(`sends a GV opening ${from} to ${to}`, async () => {
      stubFetch({});
      const { router } = open(from, gv);
      await vi.waitFor(() => expect(router.state.location.pathname).toBe(to));
    });
  }

  for (const from of ['/tu-hoc', '/tu-hoc/tu-vung', '/tu-hoc/thi-thu/ket-qua']) {
    it(`sends an HV opening ${from} to S01`, async () => {
      stubFetch({});
      const { router } = open(from, hv);
      await vi.waitFor(() => expect(router.state.location.pathname).toBe('/hv'));
    });
  }

  it('the GV sidebar has no "Dashboard"; "Kho tự học" opens T28 and lists only T28 and T29', async () => {
    stubFetch({});
    open('/gv/kho-tu-hoc/gia-cua-hang', gv);
    const nav = await screen.findByRole('navigation', { name: 'Điều hướng chính' });
    expect(within(nav).queryByRole('link', { name: 'Dashboard' })).toBeNull();
    const library = within(nav).getByRole('link', { name: 'Kho tự học' });
    expect(library).toHaveAttribute('href', '/gv/kho-tu-hoc/gia-cua-hang');
    expect(library).toHaveAttribute('aria-current', 'page');
    const sections = await screen.findByRole('navigation', { name: 'Kho tự học' });
    expect(
      within(sections)
        .getAllByRole('link')
        .map((a) => a.textContent),
    ).toEqual(['Giá Cửa hàng', 'Lời cầu nguyện']);
  });
});
