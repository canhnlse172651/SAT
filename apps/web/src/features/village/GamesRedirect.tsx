import { Navigate } from 'react-router';
import { VILLAGE_PATH } from './village-items';

/** 019 AC-3.2: every way into S22 "Trò chơi" (old links, "Về Trò chơi", "Thoát") opens S26 "Giải trí" instead. */
export function GamesRedirect() {
  return <Navigate to={VILLAGE_PATH} replace />;
}
