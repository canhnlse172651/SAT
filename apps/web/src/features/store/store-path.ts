import { SCREENS } from '../../app/screens';

/**
 * The S24 address (017 AC-10.3), without `@sat/shared`: the shell's cart icon needs it on every HV page, and the shared
 * barrel would bring the store / game / chibi Zod schemas into the start-up (V26-99). Equal to `STORE_PATH` of
 * `@sat/shared` — `app/routes.test.tsx` checks the S24 route against it.
 */
export const STORE_PATH = SCREENS.find((s) => s.id === 'S24')?.path ?? '/tu-hoc/cua-hang';
