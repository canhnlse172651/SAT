import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router';
import { prefetchGiaiTri } from '../app/screen-pages';
import { Avatar, Icon, type IconName } from '../components';
import { useNoticeStore } from '../features/profile/notice-store';
import { InstallButton } from '../features/pwa/InstallButton';
import { ShellBackButton } from '../features/pwa/ShellBackButton';
import { useSessionStore } from '../features/session/session-store';
import { useCurrentScreen } from './current-screen';
import { ShellFocus } from './shell-focus';
import { ShellHeaderSlot } from './shell-header-slot';
import { rememberStoreOpener } from '../features/store/store-opener';
import { STORE_PATH } from '../features/store/store-path';
import './layouts.css';

const STUDENT_NAV: { label: string; to: string; end: boolean; icon: IconName }[] = [
  { label: 'Lớp của tôi', to: '/hv', end: true, icon: 'home' },
  { label: 'Bài thi', to: '/hv/bai-thi', end: false, icon: 'grade' },
  { label: 'Tự học', to: '/tu-hoc', end: false, icon: 'thOpen' },
  // 019 AC-1.1: right after "Tự học"; opens the full-window S26 map
  { label: 'Giải trí', to: '/giai-tri', end: false, icon: 'map' },
  { label: 'Xếp hạng', to: '/hv/xep-hang', end: false, icon: 'trophy' },
  { label: 'Tài khoản', to: '/hv/ho-so', end: false, icon: 'acct' },
];

/** V26-99 P1-6: about to open Giải trí — start its chunks now. */
const fetchGiaiTriNow = () => prefetchGiaiTri({ now: true });
const GIAI_TRI_INTENT = {
  onPointerEnter: fetchGiaiTriNow,
  onTouchStart: fetchGiaiTriNow,
  onFocus: fetchGiaiTriNow,
};

/**
 * HV shell. Phones (prototype `.hv-shell`): dark app bar with the screen name, content, tab bar.
 * From 1024 px (V26-1): the same parts laid out like the GV shell — sidebar with brand, the tab bar as its menu and
 * the HV's name; top bar with the screen name; wide content. The brand and name are hidden on phones.
 * Pages may add to the header after the screen name through `ShellHeaderExtra` (V26-3), or ask for focus mode through
 * `useShellFocus` (V26-4): then only the page is shown. The parts keep their positions, so the page is never remounted.
 * While mounted it marks the document `data-area="hv"`, which scopes the few HV-only page rules (e.g. S05 facts as tiles);
 * the colours and kit are the GV ones (V26-9).
 */
export function StudentShell() {
  const workspace = useSessionStore((s) => s.workspace);
  const name = useSessionStore((s) => s.user?.displayName ?? '');
  const screen = useCurrentScreen();
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [focus, setFocus] = useState(false);
  // 011 AC-13.2: a dot on "Tài khoản" while a photo removal by the GV is unread.
  const notice = useNoticeStore((s) => s.removed);
  const loadNotice = useNoticeStore((s) => s.load);
  useEffect(() => {
    void loadNotice();
  }, [loadNotice]);
  // 017 AC-7.7: game results waiting on this device are resent while the HV app is open (loaded lazily)
  const userId = useSessionStore((s) => (s.user?.role === 'HV' ? s.user.id : null));
  useEffect(() => {
    if (!userId) return;
    let stop: (() => void) | null = null;
    let gone = false;
    void import('../features/game/outbox').then((m) => {
      if (!gone) stop = m.startOutbox(userId);
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, [userId]);
  // V26-99 P1-6: the Giải trí map is fetched while the HV is idle on Tự học (S13) — not on S01 (025 AC-6.6)
  const onSelfStudyHub = screen?.id === 'S13';
  useEffect(() => {
    if (onSelfStudyHub) prefetchGiaiTri();
  }, [onSelfStudyHub]);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset['area'] = 'hv';
    return () => {
      delete root.dataset['area'];
    };
  }, []);
  return (
    <div className={focus ? 'hv-shell hv-shell--focus' : 'hv-shell'}>
      {!focus && (
        <div className="hv-brand gv-logo">
          <span className="logo-mark" lang="zh-Hans" aria-hidden="true">
            汉
          </span>
          <div>
            <span>SAT</span>
            <small>{workspace?.name ?? ''}</small>
          </div>
        </div>
      )}
      {!focus && (
        <header className="hv-head">
          <span className="pad" />
          {/* 025 AC-8.4: only in the installed app */}
          <ShellBackButton />
          <h1 className="hv-head__title">
            {screen?.id === 'A05' ? 'Không tìm thấy' : (screen?.name ?? '')}
          </h1>
          <div className="hv-head__extra" ref={setSlot} />
          {/* 025 AC-2.2: left of the cart */}
          <InstallButton variant="head" />
          {/* 017 AC-17.1, AC-17.5: the Store from every HV screen with this header (not A05, not in focus mode) */}
          {screen?.id !== 'A05' && (
            <Link
              to={STORE_PATH}
              className="hv-head__cart"
              aria-label="Cửa hàng"
              title="Cửa hàng"
              data-store-opener="cart"
              onClick={() => rememberStoreOpener('cart')}
            >
              <Icon name="cart" size={24} />
            </Link>
          )}
        </header>
      )}
      {!focus && (
        <nav aria-label="Thanh tab" className="hv-tabbar">
          {STUDENT_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              {...(item.to === '/giai-tri' ? GIAI_TRI_INTENT : {})}
              aria-label={
                item.to === '/hv/ho-so' && notice ? `${item.label} (có thông báo mới)` : undefined
              }
            >
              <Icon name={item.icon} size={22} />
              <span>{item.label}</span>
              {item.to === '/hv/ho-so' && notice && <span className="hv-dot" aria-hidden="true" />}
            </NavLink>
          ))}
        </nav>
      )}
      {!focus && (
        <div className="hv-me side-foot">
          {name && <Avatar name={name} size="sm" />}
          <div className="side-foot__who">
            <div className="side-foot__name">{name}</div>
            <div className="side-foot__mail">Học viên</div>
          </div>
        </div>
      )}
      <main className="hv-body">
        <ShellFocus.Provider value={setFocus}>
          <ShellHeaderSlot.Provider value={slot}>
            <Outlet />
          </ShellHeaderSlot.Provider>
        </ShellFocus.Provider>
      </main>
    </div>
  );
}
