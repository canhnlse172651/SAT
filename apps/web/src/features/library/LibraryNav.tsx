import { NavLink } from 'react-router';
import { isReleased, SCREENS } from '../../app/screens';
import './library.css';

/** 016 AC-1.1 / 017 AC-14.1 / 024 AC-12.1: the Kho tự học sections, T23 – T29, in this order — the released ones (D-REL-1). */
const ENTRIES = ['T23', 'T24', 'T25', 'T26', 'T27', 'T28', 'T29']
  .filter(isReleased)
  .flatMap((id) => {
    const screen = SCREENS.find((s) => s.id === id);
    return screen
      ? [
          {
            id,
            label: screen.name === 'Tổng quan kho tự học' ? 'Tổng quan' : screen.name,
            to: screen.path,
          },
        ]
      : [];
  });

/** The navigation of Kho tự học, shown on each of its screens (T28 now; 016 reuses it on T23 – T27). */
export function LibraryNav() {
  return (
    <nav className="library-nav" aria-label="Kho tự học">
      {ENTRIES.map((e) => (
        <NavLink
          key={e.id}
          to={e.to}
          end
          className={({ isActive }) =>
            isActive ? 'library-nav__link library-nav__link--on' : 'library-nav__link'
          }
        >
          {e.label}
        </NavLink>
      ))}
    </nav>
  );
}
