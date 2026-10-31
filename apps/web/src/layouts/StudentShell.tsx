import { useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import { Avatar, Icon, type IconName } from '../components';
import { useSessionStore } from '../features/session/session-store';
import { useCurrentScreen } from './current-screen';
import { ShellHeaderSlot } from './shell-header-slot';
import './layouts.css';

const STUDENT_NAV: { label: string; to: string; end: boolean; icon: IconName }[] = [
  { label: 'Lớp của tôi', to: '/hv', end: true, icon: 'home' },
  { label: 'Bài thi', to: '/hv/bai-thi', end: false, icon: 'grade' },
  { label: 'Tự học', to: '/tu-hoc', end: false, icon: 'thOpen' },
  { label: 'Xếp hạng', to: '/hv/xep-hang', end: false, icon: 'trophy' },
  { label: 'Tài khoản', to: '/hv/ho-so', end: false, icon: 'acct' },
];

/**
 * HV shell. Phones (prototype `.hv-shell`): dark app bar with the screen name, content, tab bar.
 * From 1024 px (V26-1): the same parts laid out like the GV shell — sidebar with brand, the tab bar as its menu and
 * the HV's name; top bar with the screen name; wide content. The brand and name are hidden on phones.
 * Pages may add to the header after the screen name through `ShellHeaderExtra` (V26-3).
 */
export function StudentShell() {
  const workspace = useSessionStore((s) => s.workspace);
  const name = useSessionStore((s) => s.user?.displayName ?? '');
  const screen = useCurrentScreen();
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  return (
    <div className="hv-shell">
      <div className="hv-brand gv-logo">
        <span className="logo-mark" lang="zh-Hans" aria-hidden="true">
          汉
        </span>
        <div>
          <span>SAT</span>
          <small>{workspace?.name ?? ''}</small>
        </div>
      </div>
      <header className="hv-head">
        <span className="pad" />
        <h1 className="hv-head__title">
          {screen?.id === 'A05' ? 'Không tìm thấy' : (screen?.name ?? '')}
        </h1>
        <div className="hv-head__extra" ref={setSlot} />
      </header>
      <nav aria-label="Thanh tab" className="hv-tabbar">
        {STUDENT_NAV.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end}>
            <Icon name={item.icon} size={22} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="hv-me side-foot">
        {name && <Avatar name={name} size="sm" />}
        <div className="side-foot__who">
          <div className="side-foot__name">{name}</div>
        </div>
      </div>
      <main className="hv-body">
        <ShellHeaderSlot.Provider value={slot}>
          <Outlet />
        </ShellHeaderSlot.Provider>
      </main>
    </div>
  );
}
