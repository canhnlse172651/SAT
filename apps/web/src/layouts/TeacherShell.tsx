import { Link, matchPath, Outlet, useLocation } from 'react-router';
import { isReleased, releasedPath } from '../app/screens';
import { Avatar, Icon, IconButton, type IconName } from '../components';
import { InstallButton } from '../features/pwa/InstallButton';
import { ShellBackButton } from '../features/pwa/ShellBackButton';
import { useSessionStore } from '../features/session/session-store';
import { useCurrentScreen } from './current-screen';
import './layouts.css';

/**
 * `section`: the addresses the item stands for (it is the current page anywhere below them); `screen`: the screen it
 * opens — through releasedPath, so "Kho tự học" opens T28 while T23 is not released, and an item whose section is
 * wholly unreleased ("Dashboard", D-REL-1) is not shown.
 */
interface NavItem {
  label: string;
  screen: string;
  section: string;
  end: boolean;
  icon: IconName;
}

const ALL_NAV: NavItem[] = [
  { label: 'Dashboard', screen: 'T01', section: '/gv', end: true, icon: 'dash' },
  { label: 'Lớp học', screen: 'T02', section: '/gv/lop-hoc', end: false, icon: 'users' },
  { label: 'Giáo trình', screen: 'T05', section: '/gv/giao-trinh', end: false, icon: 'book' },
  { label: 'Bài thi', screen: 'T10', section: '/gv/bai-thi', end: false, icon: 'grade' },
  { label: 'Học viên', screen: 'T11', section: '/gv/hoc-vien', end: false, icon: 'user' },
  { label: 'Kho tự học', screen: 'T23', section: '/gv/kho-tu-hoc', end: false, icon: 'layers' },
  { label: 'Tài khoản', screen: 'T17', section: '/gv/tai-khoan', end: false, icon: 'acct' },
];
const TEACHER_NAV = ALL_NAV.filter(
  (item) =>
    isReleased(item.screen) ||
    !!matchPath({ path: item.section, end: item.end }, releasedPath(item.screen)),
);

/** Not specified by any module yet: shown as in the prototype but disabled (no behaviour without an AC). */
const SOON = 'Sắp có';

/** GV desktop shell (prototype `.gv-shell`): sidebar, top bar with the screen name, content. */
export function TeacherShell() {
  const workspace = useSessionStore((s) => s.workspace);
  const user = useSessionStore((s) => s.user);
  const screen = useCurrentScreen();
  // Prototype crumbs: a top-level screen is named like its sidebar item ("Học viên", not "Danh sách học viên").
  const crumb =
    TEACHER_NAV.find((item) => item.section === screen?.path)?.label ?? screen?.name ?? '';
  const { pathname } = useLocation();
  const name = user?.displayName ?? '';
  return (
    <div className="gv-shell">
      <aside className="gv-side">
        <div className="gv-logo">
          <span className="logo-mark" lang="zh-Hans" aria-hidden="true">
            汉
          </span>
          <div>
            SAT
            <small>{workspace?.name ?? ''}</small>
          </div>
        </div>
        <nav aria-label="Điều hướng chính" className="gv-nav">
          {TEACHER_NAV.map((item) => (
            <Link
              key={item.section}
              to={releasedPath(item.screen)}
              aria-current={
                matchPath({ path: item.section, end: item.end }, pathname) ? 'page' : undefined
              }
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        {/* 025 AC-2.1: right above the GV name */}
        <InstallButton variant="side" />
        <div className="side-foot">
          {name && <Avatar name={name} size="sm" />}
          <div className="side-foot__who">
            <div className="side-foot__name">{name}</div>
            {user?.email && <div className="side-foot__mail">{user.email}</div>}
          </div>
        </div>
      </aside>
      <div className="gv-main">
        <header className="gv-top">
          {/* 025 AC-8.4: only in the installed app */}
          <ShellBackButton />
          <nav className="crumbs" aria-label="Vị trí">
            <span className="cur">{crumb}</span>
          </nav>
          <div className="top-search" title={SOON}>
            <Icon name="search" size={18} />
            <input
              className="input"
              placeholder="Tìm lớp, học viên, giáo trình…"
              aria-label="Tìm kiếm"
              disabled
            />
          </div>
          <div className="gv-top__me">
            <IconButton aria-label="Thông báo" title={SOON} icon={<Icon name="bell" />} disabled />
            {name && <Avatar name={name} size="sm" />}
            <span className="gv-top__name">{name}</span>
          </div>
        </header>
        {/* Focusable so keyboard users can scroll read-only pages such as T14 (axe scrollable-region-focusable). */}
        <main className="gv-content" tabIndex={0}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
