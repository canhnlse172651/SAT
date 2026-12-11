import { matchPath, useLocation, useNavigate } from 'react-router';
import { Icon } from '../../components';
import { SCREENS } from '../../app/screens';
import { useCurrentScreen } from '../../layouts/current-screen';
import { homePath } from '../../lib/home-path';
import { useSessionStore } from '../session/session-store';
import { useStandalone } from './standalone';
import './pwa.css';

/** Main items of the GV sidebar and the HV tab bar: always reachable from there, so no "Quay lại". */
const NAV_ROOTS = new Set([
  'T01',
  'T02',
  'T05',
  'T10',
  'T11',
  'T17',
  'T23',
  // D-REL-1: "Kho tự học" opens T28 while T23 is not released
  'T28',
  'S01',
  'S07',
  'S09',
  'S10',
  'S13',
  'S26',
]);
/** Screens that already have their own way back ("Về trang lớp", "Quay lại", A05 "Về Dashboard"…). */
const OWN_BACK = new Set(['S03', 'S05', 'S06', 'S11', 'S12', 'A05']);

/** The nearest screen above this address (T04 → T02, S02 → S01); the role's home when there is none. */
function parentPath(pathname: string, currentId: string | undefined, fallback: string): string {
  const parts = pathname.split('/').filter(Boolean);
  while (parts.length > 1) {
    parts.pop();
    const candidate = `/${parts.join('/')}`;
    const hit = SCREENS.find(
      (s) => s.id !== currentId && matchPath({ path: s.path, end: true }, candidate),
    );
    if (hit) return candidate;
  }
  return fallback;
}

/**
 * 025 AC-8.4: an installed app has no browser back button (and iPhone has no system one), so the shell header gets
 * "Quay lại" on screens that are neither a main tab / sidebar item nor have their own way back: the previous screen in
 * the app, or the parent screen when this one was opened directly from a link. Never in a browser tab (AC-8.7).
 */
export function ShellBackButton({ className }: { className?: string }) {
  const standalone = useStandalone();
  const screen = useCurrentScreen();
  const location = useLocation();
  const navigate = useNavigate();
  const role = useSessionStore((s) => s.user?.role);
  if (!standalone || !screen || NAV_ROOTS.has(screen.id) || OWN_BACK.has(screen.id)) return null;

  const back = () => {
    // The first entry of this app session has the key "default": nothing in the app to go back to.
    if (location.key !== 'default') void navigate(-1);
    else void navigate(parentPath(location.pathname, screen.id, homePath(role)));
  };

  return (
    <button
      type="button"
      className={className ? `pwa-back ${className}` : 'pwa-back'}
      onClick={back}
      aria-label="Quay lại"
      title="Quay lại"
    >
      <Icon name="back" size={22} />
    </button>
  );
}
