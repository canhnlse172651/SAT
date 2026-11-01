import { Fragment, useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import { Avatar, Icon, type IconName } from '../components';
import { useSessionStore } from '../features/session/session-store';
import { useCurrentScreen } from './current-screen';
import { ShellFocus } from './shell-focus';
import { ShellHeaderSlot } from './shell-header-slot';
import './layouts.css';

interface NavItem {
  label: string;
  to: string;
  end: boolean;
  icon: IconName;
}
/** The five tab-bar items, in order; the groups only name sections of the sidebar menu (V26-6). */
const STUDENT_NAV: { group: string; items: NavItem[] }[] = [
  {
    group: 'Học tập',
    items: [
      { label: 'Lớp của tôi', to: '/hv', end: true, icon: 'home' },
      { label: 'Bài thi', to: '/hv/bai-thi', end: false, icon: 'grade' },
      { label: 'Tự học', to: '/tu-hoc', end: false, icon: 'thOpen' },
      { label: 'Xếp hạng', to: '/hv/xep-hang', end: false, icon: 'trophy' },
    ],
  },
  { group: 'Cá nhân', items: [{ label: 'Tài khoản', to: '/hv/ho-so', end: false, icon: 'acct' }] },
];

/**
 * HV shell. Phones (prototype `.hv-shell`): dark app bar with the screen name, content, tab bar.
 * From 1024 px (V26-1): the same parts laid out like the GV shell — sidebar with brand, the tab bar as its menu and
 * the HV's name; top bar with the screen name; wide content. The brand and name are hidden on phones.
 * Pages may add to the header after the screen name through `ShellHeaderExtra` (V26-3), or ask for focus mode through
 * `useShellFocus` (V26-4): then only the page is shown. The parts keep their positions, so the page is never remounted.
 * While mounted it marks the document `data-area="hv"`: the black-and-white HV theme (V26-5, styles/tokens.css) then also
 * reaches dialogs and toasts, which are portalled outside the shell.
 */
export function StudentShell() {
  const workspace = useSessionStore((s) => s.workspace);
  const name = useSessionStore((s) => s.user?.displayName ?? '');
  const screen = useCurrentScreen();
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [focus, setFocus] = useState(false);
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
          <h1 className="hv-head__title">
            {screen?.id === 'A05' ? 'Không tìm thấy' : (screen?.name ?? '')}
          </h1>
          <div className="hv-head__extra" ref={setSlot} />
        </header>
      )}
      {!focus && (
        <nav aria-label="Thanh tab" className="hv-tabbar">
          {STUDENT_NAV.map((g) => (
            <Fragment key={g.group}>
              <span className="hv-tabbar__group">{g.group}</span>
              {g.items.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end}>
                  <Icon name={item.icon} size={22} />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </Fragment>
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
